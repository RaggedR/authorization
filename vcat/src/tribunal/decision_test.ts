// decision_test.ts — the Member-decision decoder forgives nothing: the arithmetic (amount =
// Σ line-item deltas) AND the legal argument (every finding cites a real rule, basis from the
// finite list, "other" needs a note). No network here — the decoder is pure.

import { assert, assertEquals, assertThrows } from "jsr:@std/assert@1";
import {
  claimReliefMismatch,
  decodeMemberDecision,
  decodeMemberDecisionV2,
  restsOnReviewRule,
} from "./decision.ts";

// A valid structured argument, reused where the point of the test is something else.
const ARG =
  `"argument":[{"rule":4,"basis":"deduction-allowed"},{"rule":5,"basis":"fair-wear-and-tear"}]`;

Deno.test("a consistent decision decodes, arithmetic and argument and all", () => {
  const d = decodeMemberDecision(
    `{"outcome":"return-bond","amount":1700,` +
      `"lineItems":[{"label":"bond held","delta":2000},{"label":"cleaning","delta":-300}],` +
      `${ARG},"reasoning":"allow the cleaning, refuse the carpet"}`,
  );
  assertEquals(d.outcome, "return-bond");
  assertEquals(d.amount, 1700);
  assertEquals(d.lineItems[1].delta, -300); // deductions are negative deltas
  assertEquals(d.argument.length, 2);
  assertEquals(d.argument[0].rule, 4);
  assertEquals(d.argument[1].basis, "fair-wear-and-tear");
});

Deno.test("a $0 dismissal needs no line items but still needs an argument", () => {
  const d = decodeMemberDecision(
    `{"outcome":"dismiss","amount":0,"argument":[{"rule":13,"basis":"not-compensable"}],"reasoning":"no breach"}`,
  );
  assertEquals(d.amount, 0);
  assertEquals(d.lineItems, []);
  assertEquals(d.argument[0].rule, 13);
});

Deno.test("amount that does not equal its line-item sum is refused", () => {
  // The exact slip the eval found: right outcome, wrong sum. 2000 − 300 = 1700, not 1400.
  assertThrows(
    () =>
      decodeMemberDecision(
        `{"outcome":"return-bond","amount":1400,` +
          `"lineItems":[{"label":"bond","delta":2000},{"label":"cleaning","delta":-300}],` +
          `${ARG},"reasoning":"x"}`,
      ),
    Error,
    "line items sum to 1700 but amount is 1400",
  );
});

Deno.test("a bare amount with no working is refused (0 ≠ amount)", () => {
  assertThrows(
    () =>
      decodeMemberDecision(
        `{"outcome":"pay-money","amount":500,${ARG},"reasoning":"just trust me"}`,
      ),
    Error,
    "line items sum to 0 but amount is 500",
  );
});

Deno.test("a decision that cites no rule is refused (empty argument)", () => {
  assertThrows(
    () =>
      decodeMemberDecision(
        `{"outcome":"dismiss","amount":0,"argument":[],"reasoning":"x"}`,
      ),
    Error,
    "at least one rule",
  );
});

Deno.test("a citation to a rule that does not exist is refused (referential integrity)", () => {
  assertThrows(
    () =>
      decodeMemberDecision(
        `{"outcome":"dismiss","amount":0,"argument":[{"rule":99,"basis":"other","note":"made up"}],"reasoning":"x"}`,
      ),
    Error,
    "rule 99, which is not in the law",
  );
});

Deno.test(`basis "other" without a note is refused (the escape hatch is explicit)`, () => {
  assertThrows(
    () =>
      decodeMemberDecision(
        `{"outcome":"dismiss","amount":0,"argument":[{"rule":13,"basis":"other"}],"reasoning":"x"}`,
      ),
    Error,
    `"other" requires a non-empty note`,
  );
});

Deno.test("an unknown basis is refused (not in the finite list)", () => {
  assertThrows(
    () =>
      decodeMemberDecision(
        `{"outcome":"dismiss","amount":0,"argument":[{"rule":13,"basis":"vibes"}],"reasoning":"x"}`,
      ),
    Error,
    "must be one of",
  );
});

Deno.test("a dismissal carrying money is still refused", () => {
  assertThrows(
    () =>
      decodeMemberDecision(
        `{"outcome":"dismiss","amount":500,"lineItems":[{"label":"x","delta":500}],${ARG},"reasoning":"y"}`,
      ),
    Error,
    "dismissal must carry amount 0",
  );
});

// ── rule↔amount consistency (deterministic, no answer key) ──────────────

Deno.test("restsOnReviewRule: a decision citing a known-weak rule is routed to a human", () => {
  const d = decodeMemberDecision(
    `{"outcome":"pay-money","amount":2400,` +
      `"lineItems":[{"label":"arrears","delta":3200},{"label":"reduction for breach","delta":-800}],` +
      `"argument":[{"rule":9,"basis":"claim-proven"},{"rule":11,"basis":"deduction-allowed"}],"reasoning":"x"}`,
  );
  assertEquals(restsOnReviewRule(d), 11); // rests on rule 11 → human
  // A decision that does NOT touch a weak rule is not flagged.
  const bond = decodeMemberDecision(
    `{"outcome":"return-bond","amount":1700,` +
      `"lineItems":[{"label":"bond","delta":2000},{"label":"cleaning","delta":-300}],` +
      `"argument":[{"rule":4,"basis":"deduction-allowed"},{"rule":5,"basis":"fair-wear-and-tear"}],"reasoning":"x"}`,
  );
  assertEquals(restsOnReviewRule(bond), null);
  // The review set is configurable.
  assert(restsOnReviewRule(bond, new Set([5])) === 5);
});

Deno.test("consistency (A): beyond-jurisdiction cannot award money", () => {
  assertThrows(
    () =>
      decodeMemberDecision(
        `{"outcome":"pay-money","amount":100,"lineItems":[{"label":"x","delta":100}],` +
          `"argument":[{"rule":2,"basis":"beyond-jurisdiction"}],"reasoning":"y"}`,
      ),
    Error,
    "cites beyond-jurisdiction but awards 100",
  );
});

Deno.test("consistency (B): deduction-allowed with no deduction in the arithmetic is refused", () => {
  assertThrows(
    () =>
      decodeMemberDecision(
        `{"outcome":"pay-money","amount":100,"lineItems":[{"label":"x","delta":100}],` +
          `"argument":[{"rule":4,"basis":"deduction-allowed"}],"reasoning":"y"}`,
      ),
    Error,
    "cites deduction-allowed but the arithmetic has no deduction",
  );
});

Deno.test("consistency (B): a deduction with no deduction-allowed finding is refused", () => {
  assertThrows(
    () =>
      decodeMemberDecision(
        `{"outcome":"return-bond","amount":1700,"lineItems":[{"label":"bond","delta":2000},{"label":"c","delta":-300}],` +
          `"argument":[{"rule":3,"basis":"claim-proven"}],"reasoning":"y"}`,
      ),
    Error,
    "no finding cites deduction-allowed",
  );
});

// ── v2: the disposition-first form maps onto the SAME MemberDecision, invariants intact ──

Deno.test("v2: a dismissed claim maps to dismiss/$0, no relief needed", () => {
  const d = decodeMemberDecisionV2(
    `{"claimOutcome":"dismissed",` +
      `"argument":[{"rule":7,"basis":"claim-unproven"}],"reasoning":"repair done promptly, no breach"}`,
  );
  assertEquals(d.outcome, "dismiss");
  assertEquals(d.amount, 0);
  assertEquals(d.lineItems, []);
  assertEquals(d.argument[0].rule, 7);
});

Deno.test("v2: an upheld claim maps to its relief type and amount", () => {
  const d = decodeMemberDecisionV2(
    `{"claimOutcome":"upheld",` +
      `"relief":{"type":"return-bond","amount":1700,` +
      `"lineItems":[{"label":"bond","delta":2000},{"label":"cleaning","delta":-300}]},` +
      `${ARG},"reasoning":"allow the cleaning, refuse the carpet"}`,
  );
  assertEquals(d.outcome, "return-bond");
  assertEquals(d.amount, 1700);
  assertEquals(d.lineItems[1].delta, -300);
  assertEquals(d.argument.length, 2);
});

Deno.test("v2: a legitimate comply-only order (upheld, relief $0) is allowed", () => {
  const d = decodeMemberDecisionV2(
    `{"claimOutcome":"upheld","relief":{"type":"comply-repairs","amount":0},` +
      `"argument":[{"rule":6,"basis":"claim-proven"}],"reasoning":"repair still outstanding, no loss proven"}`,
  );
  assertEquals(d.outcome, "comply-repairs");
  assertEquals(d.amount, 0);
});

Deno.test("v2: relief attached to a dismissed claim is refused (fail closed)", () => {
  assertThrows(
    () =>
      decodeMemberDecisionV2(
        `{"claimOutcome":"dismissed","relief":{"type":"pay-money","amount":500,"lineItems":[{"label":"x","delta":500}]},` +
          `"argument":[{"rule":12,"basis":"claim-unproven"}],"reasoning":"x"}`,
      ),
    Error,
    "dismissed claim must carry no relief",
  );
});

Deno.test("v2: an upheld claim with no relief object is refused", () => {
  assertThrows(
    () =>
      decodeMemberDecisionV2(
        `{"claimOutcome":"upheld","argument":[{"rule":9,"basis":"claim-proven"}],"reasoning":"arrears owed"}`,
      ),
    Error,
    "upheld claim must carry a relief object",
  );
});

Deno.test("v2: the arithmetic invariant still bites inside relief (Σ ≠ amount)", () => {
  assertThrows(
    () =>
      decodeMemberDecisionV2(
        `{"claimOutcome":"upheld","relief":{"type":"return-bond","amount":1400,` +
          `"lineItems":[{"label":"bond","delta":2000},{"label":"cleaning","delta":-300}]},` +
          `${ARG},"reasoning":"x"}`,
      ),
    Error,
    "line items sum to 1700 but amount is 1400",
  );
});

// ── claimType ⇒ relief coherence (KIND, no answer key) ──────────────────

Deno.test("claimReliefMismatch: relief must match the claim's remedy family", () => {
  // Coherent pairings → null.
  assertEquals(claimReliefMismatch("repairs", "comply-repairs"), null);
  assertEquals(claimReliefMismatch("bond-return", "return-bond"), null);
  assertEquals(claimReliefMismatch("rent-arrears", "pay-money"), null);
  assertEquals(claimReliefMismatch("compensation", "pay-money"), null);
  // Dismiss is always an available disposition.
  assertEquals(claimReliefMismatch("repairs", "dismiss"), null);
  assertEquals(claimReliefMismatch("bond-return", "dismiss"), null);
  // The F21 M-0027 error: a repairs claim resolved as pay-money is incoherent.
  assert(claimReliefMismatch("repairs", "pay-money")?.includes("repairs"));
  // Other cross-family mismatches.
  assert(claimReliefMismatch("bond-return", "pay-money") !== null);
  assert(claimReliefMismatch("rent-arrears", "comply-repairs") !== null);
});
