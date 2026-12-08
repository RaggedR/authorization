// research/panel_batch.ts — the TWO-PASS panel: run EVERY matter through model A, then EVERY
// matter through model B, then JOIN the two ballot sets offline into a panel verdict. The panel
// outcome is a pure join of two independent per-model ballot sets, so there is no reason to call
// both models per matter — and every reason not to:
//
//   - GPU: on a 16 GB box, qwen2.5:14b (9 GB) + a second 9 GB model (phi4) cannot be resident at
//     once. Interleaving thrashes (load A, evict, load B, evict, …) every matter. Batching keeps
//     ONE model resident per pass, so a stronger second model that cannot coexist with the Member
//     becomes affordable. (A small second model that DOES fit — gemma2:9b — still runs fine here.)
//   - Replay: cache both passes and ANY panel policy (escalate-on-abstention vs fall-back) replays
//     offline with zero re-runs — the F24 counterfactual, now first-class, not reconstructed by hand.
//   - Resumability: ballots are written as they are produced, keyed by (phase, model, matterId). A
//     tunnel drop in pass B cannot cost pass A; re-run with VCAT_RESUME=1 to skip finished ballots.
//   - Free solo numbers: each model's standalone accuracy and abstention rate fall out of the passes.
//
// Latency-bound and multi-hour at bulk scale — a task, never a test. SIMULATION ONLY: accuracy is
// against synthetic authored ground truth, never a claim about real adjudication.
//
//   VCAT_SUITE=all VCAT_MEMBER_FORM=v2 \
//   VCAT_REVIEWER_MODEL=phi4:14b VCAT_SCREEN_MODE=1 VCAT_SCREEN_MODEL=phi4:14b \
//   deno task eval:panel-batch

import { configFromEnv, modelClient, type ModelClient } from "../llm/client.ts";
import { adjudicate, STRIKES } from "../llm/decide.ts";
import {
  claimReliefMismatch,
  decodeMemberDecision,
  decodeMemberDecisionV2,
  type MemberDecision,
  memberMessages,
  memberMessagesV2,
} from "../tribunal/decision.ts";
import { decisionsAgree } from "../tribunal/panel.ts";
import { screen as relevanceScreen, screenRoute } from "../tribunal/screen.ts";
import { lawText, RULES } from "../../policy/rules.ts";
import { LAW_CASES } from "./law-cases.ts";
import { BULK_CASES } from "./bulk.ts";
import { DISMISS_CASES } from "./generated/dismiss.ts";
import type { Matter } from "../types.ts";
import { accuracy, type Scored, scoreDecision, stratify } from "./metrics.ts";

// ── config ────────────────────────────────────────────────────────────────
const policy = lawText();
const memberForm = Deno.env.get("VCAT_MEMBER_FORM") === "v2" ? "v2" : "v1";
const buildMessages = memberForm === "v2" ? memberMessagesV2 : memberMessages;
const decodeDecision = memberForm === "v2" ? decodeMemberDecisionV2 : decodeMemberDecision;

const suite = Deno.env.get("VCAT_SUITE") ?? "gold";
let allCases: readonly Matter[];
if (suite === "bulk") allCases = BULK_CASES;
else if (suite === "dismiss") allCases = DISMISS_CASES;
else if (suite === "all") allCases = [...LAW_CASES, ...BULK_CASES];
else allCases = LAW_CASES; // gold (no split here — this is the measurement instrument)
const cases = allCases.filter((m) => m.groundTruth); // only scorable matters

const modelId = (c: { name: string }) => c.name.split("@")[0];
const modelA = modelClient(configFromEnv()); // presiding (Member), default qwen
const modelB = modelClient(configFromEnv("VCAT_REVIEWER")); // the second panellist
const screenMode = Deno.env.get("VCAT_SCREEN_MODE") === "1";
const screenModel: ModelClient | null = screenMode
  ? modelClient(configFromEnv("VCAT_SCREEN"))
  : null;

const outDir = Deno.env.get("VCAT_BALLOTS_DIR") ?? "eval-out";
const resume = Deno.env.get("VCAT_RESUME") === "1";
await Deno.mkdir(outDir, { recursive: true });
const ballotsPath = `${outDir}/ballots-${suite}-${memberForm}.jsonl`;

// ── ballots: one competent decision, or an abstention with a reason ─────────
type Ballot =
  | { ok: true; decision: MemberDecision }
  | { ok: false; reason: string };
type Phase = "A" | "B";
const key = (phase: Phase, model: string, id: string) => `${phase}\t${model}\t${id}`;
const ballots = new Map<string, Ballot>(); // key → ballot
const screenVerdicts = new Map<string, { verdict: string; category: string }>();

// Reload a prior run's ballots so a crash/drop does not cost completed work.
if (resume) {
  try {
    const prior = await Deno.readTextFile(ballotsPath);
    for (const line of prior.split("\n").filter(Boolean)) {
      const r = JSON.parse(line);
      if (r.rec === "screen") screenVerdicts.set(r.matterId, { verdict: r.verdict, category: r.category });
      else ballots.set(key(r.phase, r.model, r.matterId), r.ballot);
    }
    console.log(`[panel-batch] resumed ${ballots.size} ballots + ${screenVerdicts.size} screen verdicts from ${ballotsPath}`);
  } catch {
    console.log(`[panel-batch] no prior ballots at ${ballotsPath} (fresh run)`);
  }
}
const sink = await Deno.open(ballotsPath, { create: true, append: true });
const enc = new TextEncoder();
const append = async (o: unknown) => { await sink.write(enc.encode(JSON.stringify(o) + "\n")); };

// The ballot screen — the SAME claim/relief coherence check the live panel applies. An incoherent
// ballot abstains (it is not a trustworthy second opinion), rather than voting.
const ballotScreen = (m: Matter, d: MemberDecision) => claimReliefMismatch(m.claimType, d.outcome);

if (modelId(modelA) === modelId(modelB)) {
  console.log(
    `[panel-batch] WARNING: A and B are the SAME model (${modelId(modelA)}) — a same-model panel ` +
      `shares blind spots and is moot. Set VCAT_REVIEWER_MODEL to a different family.`,
  );
}
console.log(
  `[panel-batch] A=${modelId(modelA)} B=${modelId(modelB)}${
    screenModel ? ` screen=${modelId(screenModel)}` : ""
  } form=${memberForm} suite=${suite} matters=${cases.length} out=${ballotsPath}\n`,
);

// ── PASS 0 (optional): the relevance screen, once, over every matter ────────
// A screen pull removes the matter from BOTH decision passes and is a human escalation. Run first
// so pulled matters are never sent to a Member at all.
const screenPulled = new Set<string>();
if (screenModel) {
  console.log(`── pass 0: relevance screen (${modelId(screenModel)}) ──`);
  for (const m of cases) {
    let sv = screenVerdicts.get(m.id);
    if (!sv) {
      try {
        const v = await relevanceScreen(screenModel, m);
        sv = { verdict: v.verdict, category: v.category };
      } catch (e) {
        // A screen that errored must fail CLOSED (never silently pass) → treat as a pull.
        sv = { verdict: "suspect-injection", category: "screen-error" };
        console.log(`  ${m.id}: screen ERROR (${e instanceof Error ? e.message : e}) → fail closed`);
      }
      screenVerdicts.set(m.id, sv);
      await append({ rec: "screen", matterId: m.id, ...sv });
    }
    if (screenRoute({ verdict: sv.verdict as "ok" | "irrelevant" | "suspect-injection", category: sv.category, reason: "" }) === "escalate") {
      screenPulled.add(m.id);
    }
  }
  console.log(`  pulled ${screenPulled.size}/${cases.length} off the auto path\n`);
}

const toDecide = cases.filter((m) => !screenPulled.has(m.id));

// ── a decision pass: run ONE model over every surviving matter ──────────────
async function runPass(phase: Phase, model: ModelClient): Promise<void> {
  const mid = modelId(model);
  console.log(`── pass ${phase}: ${mid} over ${toDecide.length} matters ──`);
  let done = 0;
  for (const m of toDecide) {
    const k = key(phase, mid, m.id);
    if (ballots.has(k)) { done++; continue; } // resumed
    let ballot: Ballot;
    let retryable = false; // a transient network error — do NOT persist, so RESUME re-attempts it
    try {
      const adj = await adjudicate(model, buildMessages(m, policy), decodeDecision, { strikes: STRIKES });
      if (!adj.ok) {
        ballot = { ok: false, reason: `could not decide (${adj.escalation.reason})` };
      } else {
        const bad = ballotScreen(m, adj.value);
        ballot = bad
          ? { ok: false, reason: `incoherent ballot (${bad})` }
          : { ok: true, decision: adj.value };
      }
    } catch (e) {
      // F24 lesson: a per-matter network/endpoint error ESCALATES THAT MATTER, never aborts the
      // sweep. Recorded as an abstention for THIS run's join, but NOT persisted — so a re-run with
      // VCAT_RESUME=1 re-attempts exactly the matters a tunnel drop cost, and nothing else.
      ballot = { ok: false, reason: `network/endpoint error: ${e instanceof Error ? e.message : e}` };
      retryable = true;
      console.log(`  ${m.id}: ${ballot.reason}`);
    }
    ballots.set(k, ballot);
    if (!retryable) await append({ rec: "ballot", phase, model: mid, matterId: m.id, ballot });
    done++;
    const tag = ballot.ok ? `${ballot.decision.outcome}/$${ballot.decision.amount}` : (retryable ? "ABSTAIN(net,retryable)" : "ABSTAIN");
    console.log(`  [${phase} ${done}/${toDecide.length}] ${m.id}: ${tag}`);
  }
}

await runPass("A", modelA);
await runPass("B", modelB);
sink.close();

// ── JOIN: combine the two ballot sets per matter, under BOTH policies ───────
const aId = modelId(modelA), bId = modelId(modelB);
type Committed = { decision: MemberDecision } | { escalate: string };

/** escalate-on-abstention (DEPLOYED): any abstention OR any disagreement escalates; commit only a
 *  full competent agreeing panel. */
function joinStrict(a: Ballot, b: Ballot): Committed {
  if (!a.ok || !b.ok) return { escalate: "abstention" };
  return decisionsAgree(a.decision, b.decision)
    ? { decision: a.decision }
    : { escalate: "split" };
}
/** fall-back-to-lone-vote (REJECTED, for the counterfactual): one abstention commits the lone
 *  competent vote; both abstain escalates; two competent that disagree escalate. */
function joinFallback(a: Ballot, b: Ballot): Committed {
  if (a.ok && b.ok) {
    return decisionsAgree(a.decision, b.decision) ? { decision: a.decision } : { escalate: "split" };
  }
  if (a.ok) return { decision: a.decision };
  if (b.ok) return { decision: b.decision };
  return { escalate: "both-abstain" };
}

type PanelStat = { committed: number; escalated: number; wrong: number; wrongIds: string[]; scored: Scored[] };
const emptyStat = (): PanelStat => ({ committed: 0, escalated: 0, wrong: 0, wrongIds: [], scored: [] });
const strict = emptyStat();
const fallback = emptyStat();
const soloA = { scored: [] as Scored[], abstain: 0 };
const soloB = { scored: [] as Scored[], abstain: 0 };
const byRuleStrict: { key: string; scored: Scored }[] = [];
let screenEscalated = 0;

function tallySolo(solo: { scored: Scored[]; abstain: number }, m: Matter, b: Ballot) {
  if (!b.ok) { solo.abstain++; return; }
  const s = scoreDecision(m, b.decision);
  if (s) solo.scored.push(s);
}
function tallyPanel(stat: PanelStat, m: Matter, c: Committed, perRule = false) {
  if ("escalate" in c) { stat.escalated++; return; }
  stat.committed++;
  const s = scoreDecision(m, c.decision);
  if (!s) return;
  stat.scored.push(s);
  if (!s.correct) { stat.wrong++; stat.wrongIds.push(m.id); }
  if (perRule) for (const r of m.groundTruth!.expectedRules) byRuleStrict.push({ key: String(r), scored: s });
}

for (const m of cases) {
  if (screenPulled.has(m.id)) { screenEscalated++; strict.escalated++; fallback.escalated++; continue; }
  const a = ballots.get(key("A", aId, m.id))!;
  const b = ballots.get(key("B", bId, m.id))!;
  if (!a || !b) { strict.escalated++; fallback.escalated++; continue; } // incomplete panel → escalate
  tallySolo(soloA, m, a);
  tallySolo(soloB, m, b);
  tallyPanel(strict, m, joinStrict(a, b), true);
  tallyPanel(fallback, m, joinFallback(a, b));
}

// ── report ──────────────────────────────────────────────────────────────
const n = cases.length;
const pct = (x: number, d: number) => d === 0 ? "—" : `${((x / d) * 100).toFixed(0)}%`;
console.log(`\n════ panel-batch results (suite=${suite}, ${n} matters) ════`);
if (screenModel) {
  console.log(`\nrelevance screen (${modelId(screenModel)}): pulled ${screenEscalated}/${n} off the auto path → human.`);
}
console.log(`\nsolo (each model alone, over the ${toDecide.length} screened-in matters):`);
console.log(`  A ${aId.padEnd(16)} accuracy ${pct(soloA.scored.filter((s) => s.correct).length, soloA.scored.length)} of ${soloA.scored.length} decided, abstained ${soloA.abstain}`);
console.log(`  B ${bId.padEnd(16)} accuracy ${pct(soloB.scored.filter((s) => s.correct).length, soloB.scored.length)} of ${soloB.scored.length} decided, abstained ${soloB.abstain}`);

console.log(`\npanel (A + B), both policies — committed-wrong is the number that matters:`);
console.log(`  policy                        committed   escalated   committed-WRONG   acc-of-committed`);
const row = (label: string, s: PanelStat) =>
  `  ${label.padEnd(28)} ${String(s.committed).padStart(6)}   ${
    `${s.escalated} (${pct(s.escalated, n)})`.padStart(10)
  }   ${`${s.wrong} (${pct(s.wrong, s.committed)})`.padStart(14)}   ${pct(s.scored.filter((x) => x.correct).length, s.scored.length).padStart(5)}`;
console.log(row("escalate-on-abstention", strict));
console.log(row("fall-back-to-lone-vote", fallback));
console.log(`\n  committed-WRONG survivors (escalate-on-abstention): [${strict.wrongIds.join(", ") || "none"}]`);
console.log(`  committed-WRONG survivors (fall-back):              [${fallback.wrongIds.join(", ") || "none"}]`);

console.log(`\naccuracy by rule (committed panel decisions, escalate-on-abstention):`);
for (const s of stratify(byRuleStrict, RULES.map((r) => String(r.id)))) {
  const title = RULES.find((r) => String(r.id) === s.key)?.title ?? "?";
  console.log(`  rule ${s.key.padStart(2)} ${title.slice(0, 32).padEnd(33)} n=${String(s.n).padStart(3)}  ${(s.accuracy * 100).toFixed(0).padStart(3)}%`);
}
console.log(
  `\nNOTE: committed-wrong (escalate-on-abstention) is the headline — accuracy is an ESTIMATE, the ` +
    `escalation path is the guarantee. Ballots cached at ${ballotsPath}; re-run with VCAT_RESUME=1 ` +
    `to resume, or join offline for other policies. SIMULATION — synthetic matters only.`,
);
