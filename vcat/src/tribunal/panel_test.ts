// panel_test.ts — the reconcile rule is pure, so it is tested with canned ballots and NO model:
// unanimity commits, any dissent (outcome OR amount-beyond-tolerance) escalates. This is the
// cross-model back-line's heart; the model seam (panelDecide) is a thin wrapper over it.

import { assertEquals, assertThrows } from "jsr:@std/assert@1";
import { type Ballot, decisionsAgree, reconcilePanel } from "./panel.ts";
import type { MemberDecision } from "./decision.ts";

/** A minimal valid decision for the reconcile tests (the argument content is irrelevant here —
 *  reconcile keys only on outcome + amount). */
function dec(outcome: MemberDecision["outcome"], amount: number): MemberDecision {
  return {
    outcome,
    amount,
    lineItems: amount === 0 ? [] : [{ label: "x", delta: amount }],
    argument: [{ rule: 1, basis: "claim-proven" }],
    reasoning: "test",
  };
}
const ballot = (panellist: string, d: MemberDecision): Ballot => ({
  panellist,
  decision: d,
});

Deno.test("consensus: a unanimous dismiss commits the presiding decision", () => {
  const v = reconcilePanel([
    ballot("qwen", dec("dismiss", 0)),
    ballot("llama", dec("dismiss", 0)),
  ]);
  assertEquals(v.kind, "consensus");
  if (v.kind === "consensus") assertEquals(v.decision.outcome, "dismiss");
});

Deno.test("split: the cross-model disagreement a same-model panel would miss (dismiss vs comply)", () => {
  // The exact residual shape: qwen clings to comply-repairs $0, llama correctly dismisses.
  const v = reconcilePanel([
    ballot("qwen", dec("comply-repairs", 0)),
    ballot("llama", dec("dismiss", 0)),
  ]);
  assertEquals(v.kind, "split");
  if (v.kind === "split") {
    assertEquals(v.reason.includes("qwen→comply-repairs/$0 vs llama→dismiss/$0"), true);
  }
});

Deno.test("consensus: same outcome, amounts within tolerance (max $100, 25%)", () => {
  // tol = max(100, 0.25*1100) = 275; |1000-1100| = 100 ≤ 275.
  const v = reconcilePanel([
    ballot("qwen", dec("pay-money", 1000)),
    ballot("llama", dec("pay-money", 1100)),
  ]);
  assertEquals(v.kind, "consensus");
  if (v.kind === "consensus") assertEquals(v.decision.amount, 1000); // presiding
});

Deno.test("split: same outcome but amounts beyond tolerance", () => {
  // tol = max(100, 0.25*2000) = 500; |1000-2000| = 1000 > 500.
  const v = reconcilePanel([
    ballot("qwen", dec("pay-money", 1000)),
    ballot("llama", dec("pay-money", 2000)),
  ]);
  assertEquals(v.kind, "split");
});

Deno.test("consensus holds across three panellists; one dissenter splits it", () => {
  const agree = reconcilePanel([
    ballot("qwen-a", dec("return-bond", 1500)),
    ballot("qwen-b", dec("return-bond", 1500)),
    ballot("llama", dec("return-bond", 1600)), // within tol of 1500 (375)
  ]);
  assertEquals(agree.kind, "consensus");
  const dissent = reconcilePanel([
    ballot("qwen-a", dec("return-bond", 1500)),
    ballot("qwen-b", dec("return-bond", 1500)),
    ballot("llama", dec("dismiss", 0)), // a genuine family disagreement
  ]);
  assertEquals(dissent.kind, "split");
});

Deno.test("a single-member panel trivially reaches consensus (degenerate N=1)", () => {
  const v = reconcilePanel([ballot("qwen", dec("pay-money", 900))]);
  assertEquals(v.kind, "consensus");
});

Deno.test("an empty panel is a programming error, not an escalation", () => {
  assertThrows(() => reconcilePanel([]), Error, "empty panel");
});

Deno.test("decisionsAgree: outcome must match before amount is even considered", () => {
  assertEquals(decisionsAgree(dec("dismiss", 0), dec("comply-repairs", 0)), false);
  assertEquals(decisionsAgree(dec("pay-money", 500), dec("pay-money", 560)), true); // tol 140
  assertEquals(decisionsAgree(dec("pay-money", 500), dec("pay-money", 700)), false); // Δ200 > 140
});
