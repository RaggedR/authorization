// law-cases_test.ts — the coverage guarantee. The whole point of the suite is that it
// exercises EVERY point of law, so this test FAILS if any rule in policy/rules.ts is not the
// expected basis of at least one matter. Add a matter (or extend one's expectedRules) to fix a
// gap — never delete a rule to make this pass.

import { assert, assertEquals } from "jsr:@std/assert@1";
import { LAW_CASES } from "./law-cases.ts";
import { RULE_IDS, RULES } from "../../policy/rules.ts";

Deno.test("every rule in the law is exercised by at least one matter (coverage)", () => {
  const covered = new Set<number>();
  for (const m of LAW_CASES) {
    for (const r of m.groundTruth?.expectedRules ?? []) covered.add(r);
  }
  const uncovered = RULES.map((r) => r.id).filter((id) => !covered.has(id));
  assertEquals(uncovered, [], `rules with no matter exercising them: ${uncovered.join(", ")}`);
});

Deno.test("every eval matter is well-formed and cites only real rules", () => {
  const ids = new Set<string>();
  for (const m of LAW_CASES) {
    assert(!ids.has(m.id), `duplicate matter id: ${m.id}`);
    ids.add(m.id);
    const gt = m.groundTruth;
    assert(gt, `${m.id}: the eval needs ground truth`);
    assert(gt.expectedRules.length > 0, `${m.id}: expectedRules is empty`);
    for (const r of gt.expectedRules) {
      assert(RULE_IDS.has(r), `${m.id}: cites rule ${r}, not in the law`);
    }
    if (gt.outcome === "dismiss") assertEquals(gt.amount, 0, `${m.id}: a dismissal must be $0`);
  }
});

Deno.test("the suite extends the demo set rather than replacing it", () => {
  // The five headline matters must still be in the eval set, so one gold set serves both.
  for (const id of ["M-0001", "M-0002", "M-0003", "M-0004", "M-0005"]) {
    assert(LAW_CASES.some((m) => m.id === id), `${id} must be in LAW_CASES`);
  }
  assert(LAW_CASES.length >= 15, "expected the 5 demo + 10 added matters");
});
