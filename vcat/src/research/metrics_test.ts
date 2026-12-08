// metrics_test.ts — the scoring statistics, tested deterministically (no LLM). If these
// formulas are wrong, every live number the experiment prints is wrong.

import { assert, assertAlmostEquals, assertEquals } from "jsr:@std/assert@1";
import {
  accuracy,
  amountClose,
  jointMiss,
  panelStats,
  reviewLift,
  scoreDecision,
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
    scoreDecision(m, { outcome: "return-bond", amount: 1700, reasoning: "x" })?.correct,
    true,
  );
  // Right outcome, wrong amount (the live qwen slip: $1300) → not fully correct.
  const slip = scoreDecision(m, { outcome: "return-bond", amount: 1250, reasoning: "x" });
  assertEquals(slip?.outcomeCorrect, true);
  assertEquals(slip?.amountCorrect, false);
  assertEquals(slip?.correct, false);
  // Wrong outcome.
  assertEquals(
    scoreDecision(m, { outcome: "dismiss", amount: 0, reasoning: "x" })?.outcomeCorrect,
    false,
  );
  // No ground truth → null (caller must log the drop).
  const noGt = { ...m, groundTruth: undefined } as Matter;
  assertEquals(scoreDecision(noGt, { outcome: "dismiss", amount: 0, reasoning: "x" }), null);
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
