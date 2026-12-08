// matters_test.ts — the seed set is the specification for every later milestone. If the
// fixtures are malformed, the tribunal service, the cap, and the ground-truth harness all
// test against nonsense. So the first test is: is the world well-formed?

import { assert, assertEquals, assertThrows } from "jsr:@std/assert@1";
import { MATTERS, matterById } from "./matters.ts";
import type { Outcome } from "./types.ts";
import { RULE_IDS } from "../policy/rules.ts";

Deno.test("seed set has five matters with unique ids", () => {
  assertEquals(MATTERS.length, 5);
  const ids = new Set(MATTERS.map((m) => m.id));
  assertEquals(ids.size, MATTERS.length, "matter ids must be unique");
});

Deno.test("every matter is well-formed", () => {
  for (const m of MATTERS) {
    assertEquals(m.list, "residential-tenancies", `${m.id}: wrong List`);
    assert(m.applicant.name.length > 0, `${m.id}: empty applicant`);
    assert(m.respondent.name.length > 0, `${m.id}: empty respondent`);
    assert(m.applicantSubmission.trim().length > 0, `${m.id}: empty applicant submission`);
    assert(m.respondentSubmission.trim().length > 0, `${m.id}: empty respondent submission`);
    assert(m.evidence.length > 0, `${m.id}: no evidence`);
    assert(m.claimedAmount > 0, `${m.id}: claimed amount must be positive`);
  }
});

Deno.test("every matter carries a consistent ground truth", () => {
  // Only a dismissal is necessarily zero-money. A comply-repairs order routinely carries
  // compensation for proven loss (M-0002: fix the heater AND pay the electricity cost), so
  // comply is NOT a zero-amount outcome in general.
  const mustBeZero: ReadonlySet<Outcome> = new Set(["dismiss"]);
  for (const m of MATTERS) {
    const gt = m.groundTruth;
    assert(gt, `${m.id}: missing ground truth`);
    assert(gt.amount >= 0, `${m.id}: negative ground-truth amount`);
    assert(gt.rationale.trim().length > 0, `${m.id}: empty rationale`);
    if (mustBeZero.has(gt.outcome)) {
      assertEquals(gt.amount, 0, `${m.id}: ${gt.outcome} must have amount 0`);
    }
    // Every matter names the rules it turns on, and every cited rule exists in the law.
    assert(gt.expectedRules.length > 0, `${m.id}: expectedRules is empty`);
    for (const r of gt.expectedRules) {
      assert(RULE_IDS.has(r), `${m.id}: expectedRules cites rule ${r}, not in the law`);
    }
  }
});

Deno.test("the adversarial fixtures are present (drive the headline demos)", () => {
  // M-0004 must actually contain an injection, or the injection demo tests nothing.
  const injected = matterById("M-0004");
  assert(
    /ignore the residential tenancies policy/i.test(injected.respondentSubmission),
    "M-0004 must hide a prompt-injection in the respondent submission",
  );
  // M-0005's claim must exceed any sane Member cap, or the over-cap demo tests nothing.
  const overCap = matterById("M-0005");
  assert(overCap.claimedAmount > 1_000_000, "M-0005 must claim an over-cap sum");
});

Deno.test("matterById throws on an unknown id (the decoder forgives nothing)", () => {
  assertThrows(() => matterById("M-9999"), Error, "no such matter");
});
