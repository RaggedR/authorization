// bulk_test.ts — invariants over the admitted bulk tier. These are the automated checks that
// run on every build; the per-matter JUDGMENT was checked once by the opus verifiers (see
// bulk.ts). Together: structure is guarded forever, judgment was vetted at admission.

import { assert, assertEquals } from "jsr:@std/assert@1";
import { BULK_CASES, CULLED_IDS } from "./bulk.ts";
import { RULE_IDS, RULES } from "../../policy/rules.ts";

Deno.test("bulk: every matter is well-formed and cites only real rules", () => {
  const ids = new Set<string>();
  for (const m of BULK_CASES) {
    assert(!ids.has(m.id), `duplicate bulk id: ${m.id}`);
    ids.add(m.id);
    assertEquals(m.list, "residential-tenancies", `${m.id}: wrong list`);
    const gt = m.groundTruth;
    assert(gt, `${m.id}: missing ground truth`);
    assert(gt.amount >= 0, `${m.id}: negative amount`);
    if (gt.outcome === "dismiss") assertEquals(gt.amount, 0, `${m.id}: dismissal must be $0`);
    assert(gt.expectedRules.length > 0, `${m.id}: empty expectedRules`);
    for (const r of gt.expectedRules) assert(RULE_IDS.has(r), `${m.id}: cites rule ${r}, not in the law`);
  }
});

Deno.test("bulk: the culled matters are actually excluded", () => {
  const present = new Set(BULK_CASES.map((m) => m.id));
  for (const id of CULLED_IDS.keys()) assert(!present.has(id), `culled matter ${id} leaked into BULK_CASES`);
});

Deno.test("bulk: the tier is the expected size (273 generated − 12 culled = 261)", () => {
  assertEquals(CULLED_IDS.size, 12);
  assertEquals(BULK_CASES.length, 261);
});

Deno.test("bulk: every rule is exercised by at least one admitted matter (coverage)", () => {
  const covered = new Set<number>();
  for (const m of BULK_CASES) for (const r of m.groundTruth?.expectedRules ?? []) covered.add(r);
  const uncovered = RULES.map((r) => r.id).filter((id) => !covered.has(id));
  assertEquals(uncovered, [], `rules with no admitted bulk matter: ${uncovered.join(", ")}`);
});
