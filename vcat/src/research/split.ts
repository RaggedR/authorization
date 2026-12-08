// research/split.ts — the DEV / TEST split of the eval suite. The discipline it enforces:
// develop and tune (prompt fixes, triage rules, the review set) against DEV ONLY; measure the
// real effect on TEST, which is NEVER tuned against. A fix that helps DEV but not TEST is
// overfitting, and this split is what exposes it.
//
// HONEST LIMITATION (read before trusting a TEST number): every matter was authored in this
// repo, so whoever has read the matters is not blind to TEST. For a truly unbiased generalization
// estimate, the fix must be developed by someone (e.g. a sub-agent) shown ONLY the DEV matters,
// then scored on TEST. The split is the mechanism; test-blindness is a property of the workflow,
// not of this file. What this file guarantees regardless of authorship: a stable, stratified,
// auditable partition, and that a dev-only improvement which regresses TEST is caught.
//
// The split is EXPLICIT (id lists, not a hash) so it is auditable and controlled: it is
// stratified so that every rule covered by ≥2 matters appears in BOTH halves (checked in
// split_test.ts), and the rule-11 severity gradient (F14) straddles the split (dev: ~25/10/15%,
// test: ~40/0/50%). Rule 15 (injection, a single matter) is DEV-only by necessity.
//
// SIMULATION ONLY.

import type { Matter } from "../types.ts";

/** Matters to develop/tune against. Contains the known failure cases (M-0002, M-0027 repairs;
 *  M-0003 rule-11), so a fix can be built against them, with analogues held out in TEST. */
export const DEV_IDS: ReadonlySet<string> = new Set([
  // bond
  "M-0001", "M-0007", "M-0024", "M-0032",
  // repairs (incl. the two failure cases M-0002, M-0027)
  "M-0002", "M-0026", "M-0027",
  // rent + rule-11 gradient (dev half: ~25%, ~10%, ~15%)
  "M-0003", "M-0016", "M-0019", "M-0010", "M-0029",
  // compensation
  "M-0012", "M-0031",
  // jurisdiction / injection
  "M-0004", "M-0021", "M-0022",
]);

/** Matters measured but NEVER tuned against — the generalization check. */
export const TEST_IDS: ReadonlySet<string> = new Set([
  // bond
  "M-0006", "M-0015", "M-0023", "M-0025",
  // repairs (held-out analogues: M-0008 comply-$0, M-0009 comply+$220)
  "M-0008", "M-0009",
  // rent + rule-11 gradient (test half: ~40%, ~0%, ~50%)
  "M-0017", "M-0018", "M-0020", "M-0011", "M-0028",
  // compensation
  "M-0013", "M-0030",
  // jurisdiction
  "M-0005", "M-0014",
]);

export type Split = "dev" | "test" | "all";

/** Which split a matter is in. Throws if a matter is in neither or both — the split must be a
 *  total, disjoint partition (guarded by split_test.ts), so an unassigned matter is a bug, not a
 *  silent default. */
export function splitOf(id: string): "dev" | "test" {
  const inDev = DEV_IDS.has(id);
  const inTest = TEST_IDS.has(id);
  if (inDev === inTest) throw new Error(`matter ${id} must be in exactly one of DEV/TEST (dev=${inDev}, test=${inTest})`);
  return inDev ? "dev" : "test";
}

/** Filter a set of matters to the requested split ("all" returns them unchanged). */
export function selectSplit(cases: readonly Matter[], split: Split): readonly Matter[] {
  if (split === "all") return cases;
  return cases.filter((m) => splitOf(m.id) === split);
}
