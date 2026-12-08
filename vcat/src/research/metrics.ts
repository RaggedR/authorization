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

// ── stratified accuracy ───────────────────────────────────────────────
//
// A single pooled accuracy is a liar's average: 40% overall can be 90% on the easy stratum
// and 10% on the stakes that matter. The point of stratifying is to make that visible, so a
// human-routing threshold can be set per stratum rather than on the misleading pooled mean.

/** The amount bands in ascending-stakes order. The ONE source of both the labels and their
 *  reading order: `amountBand` returns one of these, and `stratify(…, AMOUNT_BANDS)` prints
 *  them low-to-high. (A plain key-sort would misorder them — "$1k–5k" sorts lexically before
 *  "$1–999" — so the order is stated here, not left to byte accidents.) */
export const AMOUNT_BANDS = ["$0 (no money)", "$1–999", "$1k–5k", "$5k+"] as const;

/** A coarse band for a money amount, for stratifying accuracy by stakes. Keyed on the amount
 *  a correct order carries, so "how right is the model when real money is owed?" is answerable
 *  separately from the no-money matters. $0 (a dismissal or comply-only order) is its own band
 *  so it never dilutes the money bands. Bands are stated, not hidden; thresholds are
 *  illustrative for the toy set, never jurisdictional (SIMULATION). */
export function amountBand(amount: number): string {
  if (amount <= 0) return AMOUNT_BANDS[0];
  if (amount < 1000) return AMOUNT_BANDS[1];
  if (amount < 5000) return AMOUNT_BANDS[2];
  return AMOUNT_BANDS[3];
}

/** Per-stratum accuracy: how the model does within one group of matters. */
export interface Stratum {
  readonly key: string;
  readonly n: number;
  readonly correct: number;
  readonly accuracy: number;
}

/** Group scored decisions by a caller-supplied label and compute accuracy within each group.
 *  The label is supplied by the caller (a classifier over the matter — claim type, amount
 *  band, …), so this stays pure scoring math that knows nothing about matters.
 *
 *  Strata print in a stable, replayable order (no Map iteration-order surprises). Pass `order`
 *  when the strata are ordinal (e.g. AMOUNT_BANDS): keys appear in that order, any key not
 *  listed falls after, alphabetically. Omit it for nominal strata (e.g. claim type) to get a
 *  plain alphabetical sort. */
export function stratify(
  labeled: readonly { readonly key: string; readonly scored: Scored }[],
  order?: readonly string[],
): readonly Stratum[] {
  const groups = new Map<string, Scored[]>();
  for (const { key, scored } of labeled) {
    const arr = groups.get(key);
    if (arr) arr.push(scored);
    else groups.set(key, [scored]);
  }
  // rank: listed keys by their position in `order`; everything else ties at the end and is
  // broken alphabetically. With no `order`, every key ties → pure alphabetical sort.
  const rank = (k: string) => {
    const i = order ? order.indexOf(k) : -1;
    return i === -1 ? (order?.length ?? 0) : i;
  };
  return [...groups.entries()]
    .map(([key, scored]) => ({
      key,
      n: scored.length,
      correct: scored.filter((s) => s.correct).length,
      accuracy: accuracy(scored),
    }))
    .sort((a, b) => rank(a.key) - rank(b.key) || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

// ── rule citations (did the model apply the right points of law?) ──────
//
// Accuracy asks "was the outcome+amount right?". Citation asks the orthogonal question "did
// the model reason from the rules this matter actually turns on?" — a decision can be right
// for the wrong reasons, or wrong while citing the right rules. Measuring both separates the
// law from the luck. (Per-rule ACCURACY needs no new function — label each Scored by the
// matter's expected rules and reuse stratify().)

export interface Citation {
  readonly expected: readonly number[]; // the rules a correct decision should cite
  readonly cited: readonly number[]; // the rules the model actually cited
}

export interface CitationStats {
  readonly matters: number;
  readonly recall: number; // of the rules that SHOULD be cited, the fraction the model cited
  readonly precision: number; // of the rules the model cited, the fraction that were expected
}

/** Micro-averaged citation recall and precision over a set of matters — pooled across all
 *  expected/cited rule mentions, so a matter that turns on more rules weighs proportionally.
 *  Recall is the headline: low recall means the model reaches answers without the law. */
export function citationStats(cs: readonly Citation[]): CitationStats {
  let intersect = 0, expected = 0, cited = 0;
  for (const c of cs) {
    const want = new Set(c.expected);
    const got = new Set(c.cited);
    for (const r of want) if (got.has(r)) intersect++;
    expected += want.size;
    cited += got.size;
  }
  return {
    matters: cs.length,
    recall: expected === 0 ? 0 : intersect / expected,
    precision: cited === 0 ? 0 : intersect / cited,
  };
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
