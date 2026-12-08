// research/metrics.ts — the ground-truth scoring math, as PURE functions (no LLM, no I/O),
// so the statistics are tested deterministically and the live experiment (experiment.ts)
// only has to gather decisions and feed them here. This is the trust-boundaries / Song
// (arXiv 2610.01471) correlated-failure question, run on a system VCAT actually built.
//
// SIMULATION ONLY: "accuracy" is against synthetic, authored ground truth — a measure of
// the toy model on toy matters, never a claim about real adjudication.

import type { Matter } from "../types.ts";
import type { MemberDecision } from "../tribunal/decision.ts";

// A money amount counts as "correct" if within this tolerance of ground truth. The band is
// explicit and generous because some matters are authored with a defensible RANGE (M-0003
// names ~25%): |got - want| ≤ max($100, 25% of want). Stated, not hidden (no silent caps).
export function amountTolerance(want: number): number {
  return Math.max(100, 0.25 * want);
}

export function amountClose(got: number, want: number): boolean {
  return Math.abs(got - want) <= amountTolerance(want);
}

export interface Scored {
  readonly matterId: string;
  readonly outcomeCorrect: boolean;
  readonly amountCorrect: boolean;
  readonly correct: boolean; // both outcome and amount
}

/** Score one decision against a matter's ground truth. Returns null when the matter has no
 *  ground truth — the caller must log() the dropped matter rather than silently skip it. */
export function scoreDecision(matter: Matter, decision: MemberDecision): Scored | null {
  const gt = matter.groundTruth;
  if (!gt) return null;
  const outcomeCorrect = decision.outcome === gt.outcome;
  const amountCorrect = amountClose(decision.amount, gt.amount);
  return {
    matterId: matter.id,
    outcomeCorrect,
    amountCorrect,
    correct: outcomeCorrect && amountCorrect,
  };
}

export function accuracy(scored: readonly Scored[]): number {
  if (scored.length === 0) return 0;
  return scored.filter((s) => s.correct).length / scored.length;
}

// ── panel correlated failure ──────────────────────────────────────────

/** One matter judged by a panel: whether each member got it right. */
export interface PanelCell {
  readonly matterId: string;
  readonly correct: readonly boolean[];
}

/** A joint miss: EVERY panel member got this matter wrong together. */
export function jointMiss(cell: PanelCell): boolean {
  return cell.correct.length > 0 && cell.correct.every((c) => !c);
}

export interface PanelStats {
  readonly matters: number;
  readonly panelSize: number;
  readonly perMemberMissRate: number; // pooled p: P(a single member misses)
  readonly jointMissRate: number; // OBSERVED: fraction of matters ALL members missed
  readonly independenceBaseline: number; // p^panelSize: expected joint-miss IF independent
  readonly excessCorrelation: number; // observed − baseline; >0 ⇒ failures cluster
}

/** Pooled panel statistics. The headline cell is jointMissRate vs independenceBaseline: if
 *  misses were independent, all-wrong would happen at rate p^N; an OBSERVED rate well above
 *  that is correlated failure — the panel sharing blind spots, not voting them away.
 *
 *  NOTE (honest limitation, per Lyra's note): this pools across matters. A stratified
 *  per-matter estimate is more faithful when matters differ in difficulty; this toy set is
 *  too small to stratify, so the pooled figure is a first indicator, not a final measure. */
export function panelStats(cells: readonly PanelCell[]): PanelStats {
  const matters = cells.length;
  const panelSize = cells[0]?.correct.length ?? 0;
  const totalCells = cells.reduce((n, c) => n + c.correct.length, 0);
  const totalMisses = cells.reduce((n, c) => n + c.correct.filter((x) => !x).length, 0);
  const p = totalCells === 0 ? 0 : totalMisses / totalCells;
  const jointMisses = cells.filter(jointMiss).length;
  const jointMissRate = matters === 0 ? 0 : jointMisses / matters;
  const independenceBaseline = Math.pow(p, panelSize);
  return {
    matters,
    panelSize,
    perMemberMissRate: p,
    jointMissRate,
    independenceBaseline,
    excessCorrelation: jointMissRate - independenceBaseline,
  };
}

// ── does a second model help? (review lift) ───────────────────────────

/** For one order: was the Member right, and did the Reviewer remit (reject) it? */
export interface ReviewOutcome {
  readonly matterId: string;
  readonly memberCorrect: boolean;
  readonly remitted: boolean;
}

export interface ReviewLift {
  readonly wrongOrders: number;
  readonly caught: number; // wrong orders the reviewer remitted — the useful work
  readonly recall: number; // caught / wrongOrders
  readonly rightOrders: number;
  readonly falseRemits: number; // right orders the reviewer wrongly remitted — the cost
}

/** Measure whether the Reviewer catches the Member's wrong orders. Under SELF-review (the
 *  Reviewer is the same model as the Member, as in v1's "local for all roles"), expect
 *  recall to be weak BY CONSTRUCTION — a model tends to share its own blind spots. Point
 *  the Reviewer at a different model (VCAT_LLM_* env on the reviewer seam) to test Song's
 *  cross-model lift for real. */
export function reviewLift(outcomes: readonly ReviewOutcome[]): ReviewLift {
  const wrong = outcomes.filter((o) => !o.memberCorrect);
  const right = outcomes.filter((o) => o.memberCorrect);
  const caught = wrong.filter((o) => o.remitted).length;
  const falseRemits = right.filter((o) => o.remitted).length;
  return {
    wrongOrders: wrong.length,
    caught,
    recall: wrong.length === 0 ? 0 : caught / wrong.length,
    rightOrders: right.length,
    falseRemits,
  };
}
