// split_test.ts — the DEV/TEST split must be a total, disjoint partition of the suite, and
// stratified so every rule with ≥2 matters appears in BOTH halves (or a dev-only fix could not
// be measured on a held-out case of that rule). Rule 15 (one matter) is the documented exception.

import { assert, assertEquals, assertThrows } from "jsr:@std/assert@1";
import { DEV_IDS, selectSplit, splitOf, TEST_IDS } from "./split.ts";
import { LAW_CASES } from "./law-cases.ts";
import { RULES } from "../../policy/rules.ts";

Deno.test("DEV and TEST are a total, disjoint partition of the suite", () => {
  const all = new Set(LAW_CASES.map((m) => m.id));
  // disjoint
  for (const id of DEV_IDS) assert(!TEST_IDS.has(id), `${id} is in both DEV and TEST`);
  // total: every matter assigned, and no phantom ids in the split
  for (const id of all) assert(DEV_IDS.has(id) || TEST_IDS.has(id), `${id} is in neither DEV nor TEST`);
  for (const id of [...DEV_IDS, ...TEST_IDS]) assert(all.has(id), `split names ${id}, not a real matter`);
  assertEquals(DEV_IDS.size + TEST_IDS.size, all.size);
});

Deno.test("the split is roughly balanced", () => {
  const diff = Math.abs(DEV_IDS.size - TEST_IDS.size);
  assert(diff <= 4, `split too lopsided: dev=${DEV_IDS.size} test=${TEST_IDS.size}`);
});

Deno.test("every rule with ≥2 matters appears in BOTH halves (stratified)", () => {
  const devRules = new Map<number, number>();
  const testRules = new Map<number, number>();
  const bump = (m: Map<number, number>, r: number) => m.set(r, (m.get(r) ?? 0) + 1);
  for (const matter of LAW_CASES) {
    const tgt = splitOf(matter.id) === "dev" ? devRules : testRules;
    for (const r of matter.groundTruth?.expectedRules ?? []) bump(tgt, r);
  }
  for (const rule of RULES) {
    const total = (devRules.get(rule.id) ?? 0) + (testRules.get(rule.id) ?? 0);
    if (total < 2) continue; // n=1 rules (e.g. rule 15 injection) cannot be in both — documented
    assert(devRules.get(rule.id), `rule ${rule.id} has no DEV matter (can't develop a fix for it)`);
    assert(testRules.get(rule.id), `rule ${rule.id} has no TEST matter (can't measure a fix for it)`);
  }
});

Deno.test("selectSplit filters; splitOf rejects a phantom id", () => {
  const dev = selectSplit(LAW_CASES, "dev");
  const test = selectSplit(LAW_CASES, "test");
  assertEquals(dev.length, DEV_IDS.size);
  assertEquals(test.length, TEST_IDS.size);
  assertEquals(selectSplit(LAW_CASES, "all").length, LAW_CASES.length);
  assertThrows(() => splitOf("M-9999"), Error, "exactly one");
});
