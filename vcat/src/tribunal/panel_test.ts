// panel_test.ts — the reconcile rule is pure, so it is tested with canned ballots and NO model:
// unanimity commits, any dissent (outcome OR amount-beyond-tolerance) escalates. This is the
// cross-model back-line's heart; the model seam (panelDecide) is a thin wrapper over it.

import { assertEquals, assertThrows } from "jsr:@std/assert@1";
import {
  type Ballot,
  decisionsAgree,
  panelDecide,
  type Panellist,
  reconcilePanel,
} from "./panel.ts";
import { decodeMemberDecision, type MemberDecision } from "./decision.ts";
import type { ChatMessage } from "../llm/client.ts";
import type { Matter } from "../types.ts";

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

// ── panelDecide: abstention vs dissent (the "screen when a panellist is incompetent" logic) ──
// A stub client replays one canned reply, so the whole panel path is hermetic (no network).

function stub(name: string, raw: string): Panellist {
  return {
    name,
    client: { name, complete: (_m: readonly ChatMessage[]) => Promise.resolve(raw) },
  };
}
const build = (_m: Matter, _p: string): ChatMessage[] => [{ role: "user", content: "x" }];
const MATTER = { claimType: "repairs" } as unknown as Matter; // only build/screen touch it
const DISMISS =
  `{"outcome":"dismiss","amount":0,"argument":[{"rule":7,"basis":"claim-unproven"}],"reasoning":"x"}`;
const COMPLY =
  `{"outcome":"comply-repairs","amount":0,"argument":[{"rule":6,"basis":"claim-proven"}],"reasoning":"x"}`;
const PAYMONEY =
  `{"outcome":"pay-money","amount":100,"lineItems":[{"label":"x","delta":100}],"argument":[{"rule":9,"basis":"claim-proven"}],"reasoning":"x"}`;
// Screen used in the ballot-screen tests: a repairs claim resolved as pay-money is incoherent.
const repairsScreen = (d: MemberDecision) =>
  d.outcome === "pay-money" ? "pay-money on a repairs claim" : null;

Deno.test("panelDecide: two valid agreeing ballots → consensus, no abstentions", async () => {
  const r = await panelDecide(
    [stub("a", DISMISS), stub("b", DISMISS)],
    build,
    decodeMemberDecision,
    MATTER,
    "",
  );
  assertEquals(r.ok, true);
  assertEquals(r.abstentions.length, 0);
  if (r.ok) assertEquals(r.decision.outcome, "dismiss");
});

Deno.test("panelDecide: a decode-failure ABSTAINS → escalate, NOT commit the lone vote (F23)", async () => {
  const r = await panelDecide(
    [stub("a", DISMISS), stub("llama", "not json at all")],
    build,
    decodeMemberDecision,
    MATTER,
    "",
  );
  assertEquals(r.ok, false); // no full competent panel → escalate; a lone vote is never committed
  assertEquals(r.abstentions.length, 1);
  assertEquals(r.abstentions[0].panellist, "llama");
  assertEquals(r.ballots.length, 1); // qwen was competent, but a lone ballot does not commit
  if (!r.ok) assertEquals(r.reason.includes("panel incomplete"), true);
});

Deno.test("panelDecide: a screened incoherent ballot ABSTAINS → escalate, never a dissent or a fall-back", async () => {
  const r = await panelDecide(
    [stub("a", COMPLY), stub("llama", PAYMONEY)],
    build,
    decodeMemberDecision,
    MATTER,
    "",
    {
      ballotScreen: repairsScreen,
    },
  );
  assertEquals(r.ok, false); // pay-money-on-repairs screened → abstention → escalate (F23)
  assertEquals(r.abstentions.length, 1);
  assertEquals(r.ballots.length, 1); // comply-repairs was competent, but a lone ballot does not commit
});

Deno.test("panelDecide: when BOTH ballots are screened, zero competent → escalate (the shared-g catch)", async () => {
  const r = await panelDecide(
    [stub("a", PAYMONEY), stub("b", PAYMONEY)],
    build,
    decodeMemberDecision,
    MATTER,
    "",
    {
      ballotScreen: repairsScreen,
    },
  );
  assertEquals(r.ok, false);
  assertEquals(r.ballots.length, 0);
  assertEquals(r.abstentions.length, 2);
  if (!r.ok) {
    assertEquals(r.reason.includes("panel incomplete"), true);
  }
});

Deno.test("panelDecide: two competent ballots that genuinely disagree → escalate", async () => {
  const r = await panelDecide(
    [stub("a", DISMISS), stub("b", COMPLY)],
    build,
    decodeMemberDecision,
    MATTER,
    "",
  );
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.reason.includes("panel split"), true);
});
