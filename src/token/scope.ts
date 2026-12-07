// scope.ts — the algebra of permission. This is the demo's amalgamation pole.
//
// A scope is a capability string like "mail.send". A SET of scopes is a point in the
// powerset lattice ordered by ⊆. The mint's whole decision is a MEET in that lattice:
//
//     granted = requested  ∩  registry_ceiling  ∩  policy_ceiling
//
// and every attenuation down a delegation chain is another meet (token-exchange can
// only narrow). So authority has a direction: it starts at a ceiling and only ever
// DESCENDS. That is the structure this file makes precise and scope_test.ts law-tests:
// ∩ is idempotent, commutative, associative (a meet-semilattice), and a delegation
// chain is monotone-decreasing — each child's authority ⊑ its parent's. It is the dual
// of org-chart's knowledge join (there ⊔, unknown ⊑ known; here ⊓, authority descends).
//
// CANONICAL FORM is load-bearing for determinism: a ScopeSet is always sorted and
// deduplicated, so the `scope` JWT claim is byte-identical run to run (§6), and set
// equality is just string equality on the joined form.

/** A canonical scope set: sorted, no duplicates, no empty strings. Construct ONLY
 *  via `scopeSet` so the invariant holds — then ∩, ⊆ and the claim form are stable. */
export type ScopeSet = readonly string[];

/** Canonicalise any list of scopes into a ScopeSet (sort + dedupe + drop blanks). */
export function scopeSet(scopes: Iterable<string>): ScopeSet {
  const clean = [...new Set([...scopes].map((s) => s.trim()).filter((s) => s.length > 0))];
  clean.sort();
  return clean;
}

/** The meet (∩): the scopes present in BOTH. The mint's grant is a chain of these. */
export function intersect(a: ScopeSet, b: ScopeSet): ScopeSet {
  const inB = new Set(b);
  return scopeSet(a.filter((s) => inB.has(s)));
}

/** The meet of many ceilings at once, left to right. `intersectAll([])` is the empty
 *  grant, not a universe — an unprovisioned client gets nothing, never everything. */
export function intersectAll(sets: readonly ScopeSet[]): ScopeSet {
  if (sets.length === 0) return [];
  return sets.reduce((acc, s) => intersect(acc, s));
}

/** The order (⊆): is every scope of `a` also in `b`? The attenuation invariant —
 *  token-exchange requires requested ⊆ subject.scope, so authority only shrinks. */
export function subset(a: ScopeSet, b: ScopeSet): boolean {
  const inB = new Set(b);
  return a.every((s) => inB.has(s));
}

/** The scopes in `a` that are NOT in `b` — "what `b` clipped away from `a`". The mint
 *  uses this to report WHICH ceiling narrowed a request, per PLAN.md's grant-log. */
export function clippedBy(a: ScopeSet, b: ScopeSet): ScopeSet {
  const inB = new Set(b);
  return scopeSet(a.filter((s) => !inB.has(s)));
}

/** Set equality — on canonical sets, this is equality of the claim strings. */
export function equal(a: ScopeSet, b: ScopeSet): boolean {
  return toClaim(a) === toClaim(b);
}

// ── the JWT `scope` claim form: space-delimited, canonical ────────────
/** Render a scope set as the space-delimited `scope` claim (OAuth convention). */
export function toClaim(s: ScopeSet): string {
  return s.join(" ");
}

/** Parse a space-delimited `scope` claim back into a canonical set. */
export function fromClaim(claim: string): ScopeSet {
  return scopeSet(claim.split(/\s+/));
}
