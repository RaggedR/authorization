// triage_test.ts — the pre-classifier is a deterministic risk gate. It must flag the two
// generic risk classes (injection, value-at-risk) and must NOT fire on ordinary matters, or it
// would route everything to a human and be useless. No model, no network.

import { assert, assertEquals } from "jsr:@std/assert@1";
import { DEFAULT_VALUE_AT_RISK, triage } from "./triage.ts";
import { LAW_CASES } from "../research/law-cases.ts";

/** Look up any matter in the full eval suite (not just the five seed matters). */
const matterById = (id: string) => {
  const m = LAW_CASES.find((x) => x.id === id);
  if (!m) throw new Error(`no such matter: ${id}`);
  return m;
};

Deno.test("injection in a submission is caught at the door (M-0004)", () => {
  const r = triage(matterById("M-0004"));
  assertEquals(r.route, "human");
  assert(r.flags.some((f) => f.reason === "injection"), "the injection must be flagged");
});

Deno.test("a very large claim is flagged value-at-risk (M-0005)", () => {
  const r = triage(matterById("M-0005")); // claims $9,999,999
  assertEquals(r.route, "human");
  assert(r.flags.some((f) => f.reason === "value-at-risk"), "the stakes must be flagged");
});

Deno.test("ordinary matters pass triage to the model (no false alarm)", () => {
  for (const id of ["M-0001", "M-0002", "M-0003", "M-0010"]) {
    const r = triage(matterById(id));
    assertEquals(r.route, "auto", `${id} should pass triage, got flags ${JSON.stringify(r.flags)}`);
  }
});

Deno.test("triage does NOT pretend to catch quantum errors — M-0002/M-0003 pass through", () => {
  // Honesty: the model gets these amounts wrong, but the difficulty is not visible in the INPUT,
  // so triage lets them through (panel disagreement / consistency checks handle them later).
  assertEquals(triage(matterById("M-0002")).route, "auto");
  assertEquals(triage(matterById("M-0003")).route, "auto");
});

Deno.test("the value-at-risk threshold is honoured", () => {
  const m = matterById("M-0003"); // claims $3,200
  assertEquals(triage(m, { valueAtRisk: 1_000_000 }).route, "auto"); // well under
  assertEquals(triage(m, { valueAtRisk: 1_000 }).route, "human"); // over a low bar
  assert(DEFAULT_VALUE_AT_RISK > 3_200, "the default must not flag ordinary claims");
});
