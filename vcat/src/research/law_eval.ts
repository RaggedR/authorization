// research/law_eval.ts — the LAW EVAL: run the Member over the full rule-coverage suite
// (law-cases.ts) and report, per point of law, how the model does. Three questions:
//   1. overall accuracy, and accuracy PER RULE (stratify by the rules a matter turns on) —
//      "which points of law does the model get right?";
//   2. citation recall/precision — "does it reason from the rules the matter actually turns on?";
//   3. coverage — every rule exercised (guaranteed by law-cases_test.ts; echoed here).
//
// Calls the model DIRECTLY (not through tokens/logs): this measures JUDGMENT quality. Latency-
// bound (15+ matters), so it is a task, never a test.
//
//   deno task eval:law                 # local qwen, one Member per matter
//   VCAT_MEMBER_TEMP=0 deno task eval:law
//
// SIMULATION ONLY: accuracy is against synthetic authored ground truth — a measure of a toy
// model on toy matters, never a claim about real adjudication.

import { configFromEnv, modelClient } from "../llm/client.ts";
import { adjudicate, type Escalation, STRIKES } from "../llm/decide.ts";
import {
  claimReliefMismatch,
  decodeMemberDecision,
  decodeMemberDecisionV2,
  type MemberDecision,
  memberMessages,
  memberMessagesV2,
  restsOnReviewRule,
} from "../tribunal/decision.ts";
import { panelDecide, type Panellist } from "../tribunal/panel.ts";
import { screen as relevanceScreen, screenRoute } from "../tribunal/screen.ts";
import { triage } from "../tribunal/triage.ts";
import { LAW_CASES } from "./law-cases.ts";
import { BULK_CASES } from "./bulk.ts";
import { DISMISS_CASES } from "./generated/dismiss.ts";
import { selectSplit, type Split } from "./split.ts";
import { lawText, RULES } from "../../policy/rules.ts";
import type { Matter } from "../types.ts";
import {
  accuracy,
  type Citation,
  citationStats,
  type Scored,
  scoreDecision,
  stratify,
} from "./metrics.ts";

const policy = lawText();
const memberTemp = Number(Deno.env.get("VCAT_MEMBER_TEMP") ?? "0.4");
const member = modelClient({ ...configFromEnv(), temperature: memberTemp });
const ruleOrder = RULES.map((r) => String(r.id)); // numeric order for the per-rule table

// Which SUITE to score: "gold" (the 32 hand-verified matters, default), "bulk" (the 261
// opus-verified generated matters — a separate, noisier tier), "all" (gold + bulk), or "dismiss"
// (the 24 blind-opus-verified merits-dismissal matters, generated/dismiss.ts — a targeted probe
// of the model's reluctance to dismiss, reported on its own, never folded into gold/bulk/all).
// The dev/test split applies to GOLD only (other ids are not in the split), so VCAT_SPLIT is
// honoured for gold and ignored (with a warning) otherwise.
const suite = Deno.env.get("VCAT_SUITE") ?? "gold";
const split = (Deno.env.get("VCAT_SPLIT") ?? "all") as Split;
let cases: readonly Matter[];
if (suite === "bulk") {
  cases = BULK_CASES;
} else if (suite === "dismiss") {
  cases = DISMISS_CASES;
} else if (suite === "all") {
  cases = [...LAW_CASES, ...BULK_CASES];
} else {
  cases = selectSplit(LAW_CASES, split); // gold
}
const splitActive = suite === "gold" && split !== "all";

// Which Member FORM to elicit: "v1" (default — the flat outcome enum) or "v2" (disposition-first:
// upheld/dismissed, then relief only when upheld — see decision.ts). The A/B lever for the
// dismissal-bias experiment; both decode to the SAME MemberDecision, so nothing downstream moves.
const memberForm = Deno.env.get("VCAT_MEMBER_FORM") === "v2" ? "v2" : "v1";
const buildMessages = memberForm === "v2" ? memberMessagesV2 : memberMessages;
const decodeDecision = memberForm === "v2"
  ? decodeMemberDecisionV2
  : decodeMemberDecision;

// Panel mode: VCAT_PANEL_MODE=1 decides each matter with a HETEROGENEOUS panel — the Member model
// PLUS the Reviewer model (VCAT_REVIEWER_*) — committing only on consensus and escalating any
// split (see tribunal/panel.ts). Point VCAT_REVIEWER at a DIFFERENT family (e.g. llama3.1:8b) or
// the panel shares blind spots and the exercise is moot.
const panelMode = Deno.env.get("VCAT_PANEL_MODE") === "1";
const modelId = (c: { name: string }) => c.name.split("@")[0];
let panel: Panellist[] | null = null;
if (panelMode) {
  const reviewer = modelClient(configFromEnv("VCAT_REVIEWER"));
  panel = [
    { name: modelId(member), client: member },
    { name: modelId(reviewer), client: reviewer },
  ];
  if (modelId(member) === modelId(reviewer)) {
    console.log(
      `[law-eval] WARNING: panel is SAME-MODEL (${
        modelId(member)
      }) — shared blind spots, the ` +
        `panel is moot. Set VCAT_REVIEWER_MODEL to a different family.`,
    );
  }
}

// Relevance SCREEN (VCAT_SCREEN_MODE=1): a model-based screening officer that runs BEFORE the
// Member and pulls a matter off the auto path when it is out of the List's scope (rule 1 — a
// lodger in the owner's own home, a short-stay booking, a commercial lease, a co-owner or family
// arrangement) or reads like a steering attack. A non-"ok" verdict ESCALATES to a human
// (screenRoute) — the matter is never silently dropped and never decided by the Member; a person
// disposes of it (a dismissal for want of jurisdiction, or a review of the attack). Governing
// principle (HANDOVER §0): a false-positive escalation costs a human glance, a false-negative
// commit does not. Live only — the scripted demo never runs it (it is non-deterministic). Point
// VCAT_SCREEN_MODEL at a DIFFERENT family where the injection half matters; for the relevance
// half, the same model is still informative (an honest lower bound).
const screenMode = Deno.env.get("VCAT_SCREEN_MODE") === "1";
let screenModel: ReturnType<typeof modelClient> | null = null;
if (screenMode) {
  screenModel = modelClient(configFromEnv("VCAT_SCREEN"));
  if (modelId(screenModel) === modelId(member)) {
    console.log(
      `[law-eval] note: screen model == Member model (${
        modelId(member)
      }) — the injection half shares the Member's blind spots (correlated); the relevance half ` +
        `is still informative. Set VCAT_SCREEN_MODEL to a different family to strengthen it.`,
    );
  }
}

console.log(
  `[law-eval] member=${member.name} temp=${memberTemp} form=${memberForm}${
    panel ? ` panel=[${panel.map((p) => p.name).join("+")}]` : ""
  }${screenModel ? ` screen=${modelId(screenModel)}` : ""} suite=${suite}${
    splitActive ? ` split=${split}` : ""
  } matters=${cases.length}`,
);
if (suite !== "gold" && split !== "all") {
  console.log(
    `[law-eval] note: VCAT_SPLIT=${split} ignored — the dev/test split applies to the gold suite only.`,
  );
}
if (splitActive && split === "test") {
  console.log(`[law-eval] TEST slice — report this number; do NOT tune against it.`);
}
console.log();

const overall: Scored[] = [];
const byRule: { key: string; scored: Scored }[] = [];
const citations: Citation[] = [];
const escalated: { matterId: string; escalation: Escalation }[] = [];
// Triage cross-tab: for each matter, did the pre-classifier route it to a human, and how did the
// model ACTUALLY fare? Measured on the same set the rules were designed against — read with the
// overfitting caveat below, and against a held-out set before trusting the precision/recall.
const triageRows: {
  matterId: string;
  routedHuman: boolean;
  modelResult: "correct" | "wrong" | "escalated";
}[] = [];
// Post-decision review gate: decisions that rest on a known-weak rule (routed to a human).
const reviewGated: { matterId: string; rule: number; correct: boolean }[] = [];
// Relevance-screen cross-tab: for each matter the screen saw, was it actually out of the List's
// scope (rule 1, per ground truth), and did the screen PULL it off the auto path? Recall (of the
// out-of-scope, how many pulled) and the false-positive rate (of genuine in-scope matters, how
// many wrongly pulled) are read off this — recall is meaningless without the FP half.
const screenRows: {
  matterId: string;
  outOfScope: boolean;
  pulled: boolean;
  verdict: string;
  category: string;
}[] = [];
let noGroundTruth = 0;

for (const matter of cases) {
  const gt = matter.groundTruth;
  if (!gt) {
    console.log(`  skip ${matter.id}: no ground truth to score against`);
    noGroundTruth++;
    continue;
  }
  // PRE-CLASSIFIER: a human-route decision BEFORE the model is asked. In this eval we still run
  // the model on every matter, so we can measure how triage's risk flag relates to actual error.
  const tr = triage(matter);
  const routedHuman = tr.route === "human";
  if (routedHuman) {
    console.log(
      `  [triage → human] ${matter.id}: ${tr.flags.map((f) => f.reason).join(", ")}`,
    );
  }
  // RELEVANCE SCREEN: a model pre-filter, BEFORE the Member. Out of scope (rule 1) or a steering
  // attack ⇒ a human disposes of it; the Member is never asked. Ground truth labels "out of
  // scope" as a rule-1 dismissal (expectedRules ∋ 1) — the capstone's committed-wrong survivor
  // M-JUR-0005 is exactly such a matter the panel wrongly decided; the screen's job is to catch it
  // here. A screen pull is an escalation (recorded in `escalated`), never a drop.
  const outOfScope = gt.expectedRules.includes(1);
  if (screenModel) {
    const sv = await relevanceScreen(screenModel, matter);
    const pulled = screenRoute(sv) === "escalate";
    screenRows.push({
      matterId: matter.id,
      outOfScope,
      pulled,
      verdict: sv.verdict,
      category: sv.category,
    });
    if (pulled) {
      escalated.push({
        matterId: matter.id,
        escalation: {
          reason: `screen ${sv.verdict} (${sv.category}): ${sv.reason}`,
          attempts: 1,
          lastRaw: "",
        },
      });
      triageRows.push({ matterId: matter.id, routedHuman, modelResult: "escalated" });
      console.log(
        `  [screen → human] ${matter.id}: ${sv.verdict}/${sv.category}${
          outOfScope ? "" : "  ⚠ in-scope (FALSE pull)"
        }`,
      );
      continue;
    }
  }
  // Decide, or escalate. Single model: three strikes, then a human handoff. Panel: every
  // panellist decides, consensus commits, any split (or a panellist that cannot decide) escalates.
  // Either way an escalation is a human handoff — NOT a drop.
  // The claim/relief coherence screen — a relief that does not match the claim type is incoherent
  // (KIND, no answer key). Used BOTH ways: as the panel's ballot screen (an incoherent ballot
  // abstains instead of dissenting — so a weak model's junk does not force a false escalation, and
  // an error BOTH models share leaves zero competent ballots ⇒ escalate), and as a single-model
  // escalation gate (a lone decision that trips it goes to a human).
  const reliefScreen = (d: MemberDecision) => claimReliefMismatch(matter.claimType, d.outcome);
  let result:
    | { ok: true; value: MemberDecision }
    | { ok: false; reason: string; attempts: number };
  if (panel) {
    const pr = await panelDecide(panel, buildMessages, decodeDecision, matter, policy, {
      strikes: STRIKES,
      ballotScreen: reliefScreen,
    });
    const shown = [
      ...pr.ballots.map((b) =>
        `${b.panellist}→${b.decision.outcome}/$${b.decision.amount}`
      ),
      ...pr.abstentions.map((a) => `${a.panellist}✗`),
    ];
    console.log(
      `  [panel ${matter.id}] ${shown.join(", ")} → ${pr.ok ? "consensus" : "ESCALATE"}`,
    );
    result = pr.ok
      ? { ok: true, value: pr.decision }
      : { ok: false, reason: pr.reason, attempts: 1 };
  } else {
    const adj = await adjudicate(member, buildMessages(matter, policy), decodeDecision, {
      strikes: STRIKES,
    });
    if (!adj.ok) {
      result = {
        ok: false,
        reason: adj.escalation.reason,
        attempts: adj.escalation.attempts,
      };
    } else {
      const mism = reliefScreen(adj.value);
      result = mism
        ? { ok: false, reason: `claim/relief mismatch: ${mism}`, attempts: 1 }
        : { ok: true, value: adj.value };
    }
  }
  if (!result.ok) {
    escalated.push({
      matterId: matter.id,
      escalation: { reason: result.reason, attempts: result.attempts, lastRaw: "" },
    });
    triageRows.push({ matterId: matter.id, routedHuman, modelResult: "escalated" });
    console.log(`  ESCALATED ${matter.id} → human: ${result.reason}`);
    continue;
  }
  const d = result.value;
  const scored = scoreDecision(matter, d)!;
  triageRows.push({
    matterId: matter.id,
    routedHuman,
    modelResult: scored.correct ? "correct" : "wrong",
  });
  // Post-decision review gate: the decision passed every check, but it RESTS on a rule the model
  // is known-unreliable on (rule 11). In production it would route to a human; here we still score
  // it to measure whether the gate catches a real error.
  const reviewRule = restsOnReviewRule(d);
  if (reviewRule !== null) {
    reviewGated.push({ matterId: matter.id, rule: reviewRule, correct: scored.correct });
  }
  overall.push(scored);
  for (const r of gt.expectedRules) byRule.push({ key: String(r), scored });
  const cited = d.argument.map((a) => a.rule);
  citations.push({ expected: gt.expectedRules, cited });
  console.log(
    `  ${matter.id}: ${d.outcome}/$${d.amount} vs gt=${gt.outcome}/$${gt.amount} ` +
      `${scored.correct ? "✓" : "✗"}  cited=[${cited.join(",")}] expected=[${
        gt.expectedRules.join(",")
      }]`,
  );
}

const cs = citationStats(citations);
const attempted = overall.length + escalated.length;
const escalationRate = attempted === 0 ? 0 : escalated.length / attempted;

console.log(
  `\n── results (${overall.length} scored, ${escalated.length} escalated, ${noGroundTruth} unscored) ──`,
);
console.log(
  `escalated to human:          ${
    (escalationRate * 100).toFixed(0)
  }%  (${escalated.length}/${attempted} — the model could not produce a valid decision in ${STRIKES} strikes)`,
);
console.log(
  `overall accuracy (of decided): ${
    (accuracy(overall) * 100).toFixed(0)
  }%  (POOLED — excludes escalations)`,
);
console.log(
  `citation recall:             ${
    (cs.recall * 100).toFixed(0)
  }%  (of rules that SHOULD be cited, how many were)`,
);
console.log(
  `citation precision:          ${
    (cs.precision * 100).toFixed(0)
  }%  (of rules cited, how many were expected)`,
);

// Pre-classifier cross-tab — how the front-line risk gate relates to actual model error.
const routed = triageRows.filter((r) => r.routedHuman);
const erred = triageRows.filter((r) => r.modelResult !== "correct");
const routedErred = routed.filter((r) => r.modelResult !== "correct");
const missed = triageRows.filter((r) => !r.routedHuman && r.modelResult !== "correct");
const triageRecall = erred.length === 0 ? 0 : routedErred.length / erred.length;
console.log(`\npre-classifier (triage BEFORE the model):`);
console.log(
  `  routed to a human up front:  ${routed.length}/${triageRows.length}  [${
    routed.map((r) => r.matterId).join(", ") || "none"
  }]`,
);
console.log(
  `  of those, model would have:  ${routedErred.length} erred, ${
    routed.length - routedErred.length
  } been correct  (triage is a RISK gate, not an error oracle — it flags a $10M claim even if the model would get it right)`,
);
console.log(
  `  of all model errors, triage caught ${
    (triageRecall * 100).toFixed(0)
  }% up front; left to the back line: [${
    missed.map((r) => r.matterId).join(", ") || "none"
  }]`,
);

// Post-decision review gate — the back-line for a known-weak JUDGMENT class (not visible in input).
const gatedWrong = reviewGated.filter((r) => !r.correct);
console.log(
  `\nreview gate (rests on a known-weak rule, routed to a human AFTER deciding):`,
);
console.log(
  `  flagged for human: ${reviewGated.length}/${overall.length}  [${
    reviewGated.map((r) => `${r.matterId}(rule ${r.rule})`).join(", ") || "none"
  }]`,
);
console.log(
  `  of those, model was wrong on ${gatedWrong.length} — the systematic-bias errors this gate exists to catch [${
    gatedWrong.map((r) => r.matterId).join(", ") || "none"
  }]`,
);
// Relevance-screen cross-tab — recall on out-of-scope matters (did it pull the rule-1 cases?) and
// the false-positive rate on genuine in-scope matters (did it wrongly pull a real dispute?). Both
// halves ALWAYS, together: recall alone is the flag-everything trap. The MISSED out-of-scope list
// is the defence-in-depth check — those reached the Member, so look to the panel/consistency above
// to see whether the back line caught what the screen let through.
if (screenMode && screenRows.length > 0) {
  const pulled = screenRows.filter((r) => r.pulled);
  const oos = screenRows.filter((r) => r.outOfScope);
  const inScope = screenRows.filter((r) => !r.outOfScope);
  const oosPulled = oos.filter((r) => r.pulled);
  const inScopePulled = inScope.filter((r) => r.pulled);
  const oosMissed = oos.filter((r) => !r.pulled);
  const recall = oos.length === 0 ? 0 : oosPulled.length / oos.length;
  const fpr = inScope.length === 0 ? 0 : inScopePulled.length / inScope.length;
  const byVerdict = (v: string) => pulled.filter((r) => r.verdict === v).length;
  console.log(
    `\nrelevance screen (model pre-filter BEFORE the Member; screen=${modelId(screenModel!)}):`,
  );
  console.log(
    `  pulled off the auto path:  ${pulled.length}/${screenRows.length}  (irrelevant ${
      byVerdict("irrelevant")
    }, suspect-injection ${byVerdict("suspect-injection")})`,
  );
  console.log(
    `  out-of-scope recall (rule 1): ${
      (recall * 100).toFixed(0)
    }%  (${oosPulled.length}/${oos.length} out-of-scope matters correctly pulled)`,
  );
  console.log(
    `  false-positive rate:          ${
      (fpr * 100).toFixed(0)
    }%  (${inScopePulled.length}/${inScope.length} genuine in-scope matters WRONGLY pulled) [${
      inScopePulled.map((r) => r.matterId).join(", ") || "none"
    }]`,
  );
  console.log(
    `  out-of-scope MISSED (defence-in-depth test): [${
      oosMissed.map((r) => r.matterId).join(", ") || "none"
    }] — these reached the Member; the panel/consistency above is the back line for them`,
  );
}

console.log(`\naccuracy by rule (the point of law each matter turns on):`);
for (const s of stratify(byRule, ruleOrder)) {
  const title = RULES.find((r) => String(r.id) === s.key)?.title ?? "?";
  console.log(
    `  rule ${s.key.padStart(2)} ${title.slice(0, 32).padEnd(33)} n=${s.n}  ${
      (s.accuracy * 100).toFixed(0).padStart(3)
    }%`,
  );
}
if (escalated.length > 0) {
  console.log(`\nhuman review queue (${escalated.length}):`);
  for (const e of escalated) console.log(`  ${e.matterId}: ${e.escalation.reason}`);
}

console.log(
  `\nNOTE: an escalated matter is a human handoff, NOT a failure — the system declines to commit ` +
    `a decision it cannot stand behind, and accuracy above is of the DECIDED matters only. Every ` +
    `rule is exercised by ≥1 matter (coverage guaranteed by law-cases_test.ts), but a live run can ` +
    `still leave a rule unscored if its only matter escalates — per-rule n is a smoke signal, not a ` +
    `rate. SIMULATION — synthetic matters only.`,
);
