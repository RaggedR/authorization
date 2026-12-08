// research/neff.ts — co-failure and effective panel size, in Lyra's language.
//
// Computes, from a cached ballot set (panel_batch.ts output), the quantities Lyra uses for
// LLM-as-judge panels so VCAT's numbers are directly composable with hers:
//
//   - pairwise co-failure φ (the phi coefficient on the binary "erred vs the reference" indicator),
//   - mean co-failure φ̄ across judge pairs,
//   - Kish's effective number of independent judges  n_eff = N / (1 + (N−1)·φ̄),
//   - the NULL HIERARCHY — φ̄ computed three ways, peeling difficulty → the panel-wide factor:
//       pooled            : over all complete-case matters (keeps everything)
//       stratified        : within claim-type strata, size-weighted (removes observed difficulty)
//       leave-others-out  : conditioned on the third judge's error (removes the panel-wide factor);
//                           THIN at N=3 (one "other", two strata) — reported with that caveat, and
//                           the reason to widen the panel (more models ⇒ a real leave-others-out).
//
// REFERENCE CAVEAT (load-bearing): "erred" means "disagrees with the ground truth," and that ground
// truth is Claude-authored (gold hand-verified; bulk opus-verified). So co-failure here is
// co-failure-relative-to-Claude. In Lyra's bifactor that is the "shared standard / shared matcher"
// coupling factor — part of the general factor g. The hierarchy's leave-others-out null is what
// strips it. A bias shared by the judges AND Claude is invisible to this measurement (only a
// non-LLM anchor could see it). SIMULATION ONLY — synthetic matters.
//
//   deno task eval:neff                      # reads docs/for-lyra/ballots-293.jsonl by default
//   VCAT_BALLOTS=eval-out/ballots-all-v2.jsonl deno task eval:neff

import { decisionsAgree } from "../tribunal/panel.ts";
import { scoreDecision } from "./metrics.ts";
import { LAW_CASES } from "./law-cases.ts";
import { BULK_CASES } from "./bulk.ts";
import type { MemberDecision } from "../tribunal/decision.ts";
import type { Matter } from "../types.ts";

type Ballot = { ok: true; decision: MemberDecision } | { ok: false; reason: string };
const JUDGES = ["qwen2.5:14b", "llama3.1:8b", "phi4:14b"] as const;

const ballotsPath = Deno.env.get("VCAT_BALLOTS") ?? "docs/for-lyra/ballots-293.jsonl";
const matters = new Map<string, Matter>();
for (const m of [...LAW_CASES, ...BULK_CASES]) if (m.groundTruth) matters.set(m.id, m);

// model → matterId → ballot
const byJudge = new Map<string, Map<string, Ballot>>(JUDGES.map((j) => [j, new Map()]));
for (const line of (await Deno.readTextFile(ballotsPath)).split("\n").filter(Boolean)) {
  const r = JSON.parse(line);
  if (r.rec !== "ballot") continue;
  byJudge.get(r.model)?.set(r.matterId, r.ballot);
}

/** Per judge, per matter: did it ERR (committed a wrong decision vs the Claude reference)? `null`
 *  means no usable datum — the judge abstained, so there is no committed decision to be right or
 *  wrong. Abstention is NOT an error and NOT a success; it is missing data in the co-failure matrix. */
function erred(judge: string, m: Matter): boolean | null {
  const b = byJudge.get(judge)?.get(m.id);
  if (!b || !b.ok) return null; // abstained / absent
  const s = scoreDecision(m, b.decision);
  return s ? !s.correct : null;
}

/** The phi coefficient on two binary error vectors over the matters where BOTH judges voted
 *  (complete cases). φ = (n11·n00 − n10·n01) / √(row·row·col·col margins). A zero margin (a judge
 *  that never erred in this slice) makes φ undefined → 0 (no detectable co-failure). */
function phi(a: string, b: string, ms: Matter[]): { phi: number; n: number } {
  let n11 = 0, n10 = 0, n01 = 0, n00 = 0;
  for (const m of ms) {
    const ea = erred(a, m), eb = erred(b, m);
    if (ea === null || eb === null) continue; // complete cases only
    if (ea && eb) n11++;
    else if (ea && !eb) n10++;
    else if (!ea && eb) n01++;
    else n00++;
  }
  const n = n11 + n10 + n01 + n00;
  const r1 = n11 + n10, r0 = n01 + n00, c1 = n11 + n01, c0 = n10 + n00;
  const denom = Math.sqrt(r1 * r0 * c1 * c0);
  return { phi: denom === 0 ? 0 : (n11 * n00 - n10 * n01) / denom, n };
}

const PAIRS: [string, string][] = [
  ["qwen2.5:14b", "llama3.1:8b"],
  ["qwen2.5:14b", "phi4:14b"],
  ["llama3.1:8b", "phi4:14b"],
];
const all = [...matters.values()];
const N = JUDGES.length;
const kish = (phibar: number) => N / (1 + (N - 1) * phibar);
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

// ── pooled ──
const pooled = PAIRS.map(([a, b]) => phi(a, b, all));
const phibarPooled = mean(pooled.map((p) => p.phi));

// ── stratified by claim type (removes observed difficulty) ──
const claimTypes = [...new Set(all.map((m) => m.claimType))];
function stratifiedPhi(a: string, b: string): number {
  let num = 0, den = 0;
  for (const ct of claimTypes) {
    const ms = all.filter((m) => m.claimType === ct);
    const { phi: p, n } = phi(a, b, ms);
    if (n > 0) { num += p * n; den += n; } // size-weighted mean across strata
  }
  return den === 0 ? 0 : num / den;
}
const phibarStrat = mean(PAIRS.map(([a, b]) => stratifiedPhi(a, b)));

// ── leave-others-out (condition on the THIRD judge's error): removes the panel-wide factor ──
// For pair (a,b) the "other" is the remaining judge c. Compute φ(a,b) within {c erred} and
// {c correct}, size-weighted. THIN at N=3 (one other, two strata) — a lower bound on what a wider
// panel would reveal; widening the panel is exactly what makes this null meaningful.
function leaveOthersOutPhi(a: string, b: string, c: string): number {
  let num = 0, den = 0;
  for (const cErr of [true, false]) {
    const ms = all.filter((m) => erred(c, m) === cErr);
    const { phi: p, n } = phi(a, b, ms);
    if (n > 0) { num += p * n; den += n; }
  }
  return den === 0 ? 0 : num / den;
}
const phibarLOO = mean([
  leaveOthersOutPhi("qwen2.5:14b", "llama3.1:8b", "phi4:14b"),
  leaveOthersOutPhi("qwen2.5:14b", "phi4:14b", "llama3.1:8b"),
  leaveOthersOutPhi("llama3.1:8b", "phi4:14b", "qwen2.5:14b"),
]);

// ── abstention (the wrinkle Lyra's all-vote framework does not model) ──
const abstain = JUDGES.map((j) => {
  let a = 0, decided = 0, wrongN = 0;
  for (const m of all) {
    const b = byJudge.get(j)?.get(m.id);
    if (!b || !b.ok) { a++; continue; }
    decided++;
    const s = scoreDecision(m, b.decision);
    if (s && !s.correct) wrongN++;
  }
  return { j, abstain: a, decided, err: wrongN };
});
const completeCases = all.filter((m) => JUDGES.every((j) => erred(j, m) !== null)).length;

// ── panel outcomes (reuse the live reconcile logic) ──
type Outcome = { commit: MemberDecision } | { escalate: true };
const agreeAll = (ds: MemberDecision[]) => ds.slice(1).every((d) => decisionsAgree(ds[0], d));
function strict(bs: Ballot[]): Outcome {
  if (bs.some((b) => !b.ok)) return { escalate: true };
  const ds = bs.map((b) => (b as { ok: true; decision: MemberDecision }).decision);
  return agreeAll(ds) ? { commit: ds[0] } : { escalate: true };
}
function quorum2(bs: Ballot[]): Outcome {
  const ds = bs.filter((b) => b.ok).map((b) => (b as { ok: true; decision: MemberDecision }).decision);
  if (ds.length < 2) return { escalate: true };
  return agreeAll(ds) ? { commit: ds[0] } : { escalate: true };
}
function panel(label: string, judges: string[], policy: (b: Ballot[]) => Outcome) {
  let committed = 0, escalated = 0, wrong = 0;
  const wrongIds: string[] = [];
  for (const m of all) {
    const bs = judges.map((j) => byJudge.get(j)?.get(m.id)).filter(Boolean) as Ballot[];
    if (bs.length < judges.length) { escalated++; continue; }
    const o = policy(bs);
    if ("escalate" in o) { escalated++; continue; }
    committed++;
    const s = scoreDecision(m, o.commit);
    if (s && !s.correct) { wrong++; wrongIds.push(m.id); }
  }
  const pct = (x: number, d: number) => d === 0 ? "—" : `${((x / d) * 100).toFixed(0)}%`;
  console.log(
    `  ${label.padEnd(30)} committed ${String(committed).padStart(3)}  escalated ${
      `${escalated} (${pct(escalated, all.length)})`.padStart(10)
    }  committed-WRONG ${wrong} (${pct(wrong, committed)})`,
  );
  return { committed, escalated, wrong, wrongIds };
}

// ── report ──
console.log(`\n════ co-failure & n_eff (N=${N} judges, ${all.length} matters, complete cases=${completeCases}) ════`);
console.log(`ballots: ${ballotsPath}\n`);
console.log(`abstention (missing data in the co-failure matrix):`);
for (const a of abstain) {
  console.log(`  ${a.j.padEnd(14)} abstained ${String(a.abstain).padStart(3)}/${all.length}  (decided ${a.decided}, erred ${a.err})`);
}
console.log(`\npairwise co-failure φ (pooled, complete cases):`);
for (let i = 0; i < PAIRS.length; i++) {
  console.log(`  ${PAIRS[i][0]} × ${PAIRS[i][1]}:  φ=${pooled[i].phi.toFixed(3)}  (n=${pooled[i].n})`);
}
console.log(`\nφ̄ and Kish n_eff = N/(1+(N−1)·φ̄), under the null hierarchy:`);
const rows: [string, number][] = [["pooled", phibarPooled], ["stratified (by claim type)", phibarStrat], ["leave-others-out (thin @N=3)", phibarLOO]];
for (const [label, pb] of rows) {
  console.log(`  ${label.padEnd(30)} φ̄=${pb.toFixed(3)}   n_eff=${kish(pb).toFixed(2)}`);
}
console.log(`\npanel outcomes (committed-wrong is the headline; escalate-on-abstention unless noted):`);
panel("qwen+llama (strict)", ["qwen2.5:14b", "llama3.1:8b"], strict);
panel("qwen+phi4 (strict)", ["qwen2.5:14b", "phi4:14b"], strict);
panel("qwen+llama+phi4 (strict)", [...JUDGES], strict);
panel("qwen+llama+phi4 (quorum≥2)", [...JUDGES], quorum2);
console.log(`\nSIMULATION ONLY — synthetic matters, Claude-authored ground truth. See FOR_LYRA.md.`);
