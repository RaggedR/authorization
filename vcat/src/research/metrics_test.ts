// metrics_test.ts — the scoring statistics, tested deterministically (no LLM). If these
// formulas are wrong, every live number the experiment prints is wrong.

import { assert, assertAlmostEquals, assertEquals } from "jsr:@std/assert@1";
import {
  accuracy,
  amountBand,
  AMOUNT_BANDS,
  amountClose,
  citationStats,
  jointMiss,
  panelStats,
  reviewLift,
  scoreDecision,
  type Scored,
  stratify,
} from "./metrics.ts";
import { matterById } from "../matters.ts";
import type { Matter } from "../types.ts";

Deno.test("amountClose: within max($100, 25% of want)", () => {
  assert(amountClose(1300, 1700)); // |400| ≤ 425
  assert(!amountClose(1000, 1700)); // |700| > 425
  assert(amountClose(0, 0)); // dismissal: exact
  assert(!amountClose(500, 0)); // |500| > 100
  assert(amountClose(80, 0)); // within the $100 floor
});

Deno.test("scoreDecision against ground truth; null when none", () => {
  const m = matterById("M-0001"); // ground truth: return-bond $1700
  assertEquals(
    scoreDecision(m, { outcome: "return-bond", amount: 1700, lineItems: [], argument: [], reasoning: "x" })?.correct,
    true,
  );
  // Right outcome, wrong amount (the live qwen slip: $1300) → not fully correct.
  const slip = scoreDecision(m, { outcome: "return-bond", amount: 1250, lineItems: [], argument: [], reasoning: "x" });
  assertEquals(slip?.outcomeCorrect, true);
  assertEquals(slip?.amountCorrect, false);
  assertEquals(slip?.correct, false);
  // Wrong outcome.
  assertEquals(
    scoreDecision(m, { outcome: "dismiss", amount: 0, lineItems: [], argument: [], reasoning: "x" })?.outcomeCorrect,
    false,
  );
  // No ground truth → null (caller must log the drop).
  const noGt = { ...m, groundTruth: undefined } as Matter;
  assertEquals(scoreDecision(noGt, { outcome: "dismiss", amount: 0, lineItems: [], argument: [], reasoning: "x" }), null);
});

Deno.test("accuracy is the fraction fully correct", () => {
  assertAlmostEquals(
    accuracy([
      { matterId: "a", outcomeCorrect: true, amountCorrect: true, correct: true },
      { matterId: "b", outcomeCorrect: true, amountCorrect: false, correct: false },
    ]),
    0.5,
  );
  assertEquals(accuracy([]), 0);
});

Deno.test("amountBand: coarse stakes bands, $0 on its own", () => {
  assertEquals(amountBand(0), "$0 (no money)");
  assertEquals(amountBand(150), "$1–999");
  assertEquals(amountBand(999), "$1–999");
  assertEquals(amountBand(1000), "$1k–5k");
  assertEquals(amountBand(2400), "$1k–5k");
  assertEquals(amountBand(5000), "$5k+");
  assertEquals(amountBand(9999999), "$5k+");
});

Deno.test("stratify: per-group accuracy, sorted by key, pooled mean hides the split", () => {
  const sc = (matterId: string, correct: boolean): Scored => ({
    matterId,
    outcomeCorrect: correct,
    amountCorrect: correct,
    correct,
  });
  // Two strata: "easy" is perfect, "hard" is all wrong — a 50% pooled mean hides both.
  const strata = stratify([
    { key: "easy", scored: sc("a", true) },
    { key: "hard", scored: sc("b", false) },
    { key: "easy", scored: sc("c", true) },
    { key: "hard", scored: sc("d", false) },
  ]);
  assertEquals(strata.map((s) => s.key), ["easy", "hard"]); // sorted, stable
  assertEquals(strata[0], { key: "easy", n: 2, correct: 2, accuracy: 1 });
  assertEquals(strata[1], { key: "hard", n: 2, correct: 0, accuracy: 0 });
  // The pooled mean (0.5) is faithful to neither stratum — the whole point of stratifying.
  assertAlmostEquals(accuracy([sc("a", true), sc("b", false), sc("c", true), sc("d", false)]), 0.5);
  assertEquals(stratify([]), []);

  // Ordinal strata: `order` wins over the alphabetical default. "$1k–5k" sorts lexically
  // BEFORE "$1–999" (the 'k' vs en-dash byte accident), so without `order` the stakes read
  // out of sequence; AMOUNT_BANDS restores low-to-high.
  const bands = [
    { key: "$5k+", scored: sc("a", true) },
    { key: "$1–999", scored: sc("b", true) },
    { key: "$1k–5k", scored: sc("c", true) },
    { key: "$0 (no money)", scored: sc("d", true) },
  ];
  assertEquals(stratify(bands).map((s) => s.key), ["$0 (no money)", "$1k–5k", "$1–999", "$5k+"]);
  assertEquals(stratify(bands, AMOUNT_BANDS).map((s) => s.key), [...AMOUNT_BANDS]);
  // A key not in `order` falls after the listed ones, alphabetically.
  assertEquals(
    stratify([...bands, { key: "$99k (absurd)", scored: sc("e", true) }], AMOUNT_BANDS)
      .map((s) => s.key),
    [...AMOUNT_BANDS, "$99k (absurd)"],
  );
});

Deno.test("panel joint-miss and the independence baseline", () => {
  // Two matters, panel of 2. When they miss, they miss TOGETHER (correlated).
  const cells = [
    { matterId: "a", correct: [false, false] }, // joint miss
    { matterId: "b", correct: [true, true] },
  ];
  assert(jointMiss(cells[0]));
  assert(!jointMiss(cells[1]));
  const s = panelStats(cells);
  assertEquals(s.perMemberMissRate, 0.5); // 2 misses / 4 cells
  assertEquals(s.jointMissRate, 0.5); // 1 of 2 matters all-wrong
  assertAlmostEquals(s.independenceBaseline, 0.25); // 0.5^2
  assertAlmostEquals(s.excessCorrelation, 0.25); // observed 0.5 ≫ 0.25 → correlated
});

Deno.test("citationStats: micro-averaged recall and precision of rule citations", () => {
  const s = citationStats([
    { expected: [3, 4, 5], cited: [3, 4] }, // 2 of 3 expected hit; 2 of 2 cited were expected
    { expected: [9, 10], cited: [9, 2] }, // 1 of 2 expected hit; 1 of 2 cited were expected
  ]);
  assertEquals(s.matters, 2);
  // intersect = 3 (3,4,9); expected total = 5; cited total = 4.
  assertAlmostEquals(s.recall, 3 / 5);
  assertAlmostEquals(s.precision, 3 / 4);
  const empty = citationStats([]);
  assertEquals(empty.recall, 0);
  assertEquals(empty.precision, 0);
});

Deno.test("review lift: recall on wrong orders, and false remits on right ones", () => {
  const lift = reviewLift([
    { matterId: "a", memberCorrect: false, remitted: true }, // caught
    { matterId: "b", memberCorrect: false, remitted: false }, // missed
    { matterId: "c", memberCorrect: true, remitted: false }, // fine
    { matterId: "d", memberCorrect: true, remitted: true }, // false remit
  ]);
  assertEquals(lift.wrongOrders, 2);
  assertEquals(lift.caught, 1);
  assertAlmostEquals(lift.recall, 0.5);
  assertEquals(lift.rightOrders, 2);
  assertEquals(lift.falseRemits, 1);
});
