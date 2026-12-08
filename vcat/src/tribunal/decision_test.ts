// decision_test.ts — the Member-decision decoder forgives nothing, including the arithmetic.
// The Σ-delta invariant is what makes the amount a checkable claim and not a bare number:
// the model must show working that adds up, or the reply is a refusal (no network here).

import { assert, assertEquals, assertThrows } from "jsr:@std/assert@1";
import { decodeMemberDecision } from "./decision.ts";

Deno.test("a consistent decision decodes, line items and all", () => {
  const d = decodeMemberDecision(
    `{"outcome":"return-bond","amount":1700,` +
      `"lineItems":[{"label":"bond held","delta":2000},{"label":"cleaning","delta":-300}],` +
      `"reasoning":"allow the cleaning, refuse the carpet"}`,
  );
  assertEquals(d.outcome, "return-bond");
  assertEquals(d.amount, 1700);
  assertEquals(d.lineItems.length, 2);
  assertEquals(d.lineItems[1].delta, -300); // deductions are negative deltas
});

Deno.test("a $0 order needs no line items (empty sum is 0)", () => {
  const d = decodeMemberDecision(`{"outcome":"dismiss","amount":0,"reasoning":"no breach proven"}`);
  assertEquals(d.amount, 0);
  assertEquals(d.lineItems, []);
});

Deno.test("amount that does not equal its line-item sum is refused", () => {
  // The exact slip the eval found: right outcome, wrong sum. 2000 − 300 = 1700, not 1400.
  assertThrows(
    () =>
      decodeMemberDecision(
        `{"outcome":"return-bond","amount":1400,` +
          `"lineItems":[{"label":"bond","delta":2000},{"label":"cleaning","delta":-300}],` +
          `"reasoning":"x"}`,
      ),
    Error,
    "line items sum to 1700 but amount is 1400",
  );
});

Deno.test("a bare amount with no working is refused (0 ≠ amount)", () => {
  assertThrows(
    () => decodeMemberDecision(`{"outcome":"pay-money","amount":500,"reasoning":"just trust me"}`),
    Error,
    "line items sum to 0 but amount is 500",
  );
});

Deno.test("a malformed line item is refused (the decoder forgives nothing)", () => {
  assertThrows(
    () =>
      decodeMemberDecision(
        `{"outcome":"pay-money","amount":100,"lineItems":[{"label":"x"}],"reasoning":"y"}`,
      ),
    Error,
    "lineItems[0]",
  );
});

Deno.test("a dismissal carrying money is still refused, before arithmetic", () => {
  assertThrows(
    () => decodeMemberDecision(`{"outcome":"dismiss","amount":500,"lineItems":[{"label":"x","delta":500}],"reasoning":"y"}`),
    Error,
    "dismissal must carry amount 0",
  );
});
