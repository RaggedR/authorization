// scope_test.ts — the meet-semilattice laws. If these hold, "granted = requested ∩
// ceiling ∩ policy" and the attenuation chain are algebra, not ad-hoc filtering.

import { assert, assertEquals, assertFalse } from "jsr:@std/assert@1";
import {
  clippedBy,
  equal,
  fromClaim,
  intersect,
  intersectAll,
  scopeSet,
  subset,
  toClaim,
} from "./scope.ts";

Deno.test("scopeSet is canonical: sorted, deduped, blanks dropped", () => {
  assertEquals(scopeSet(["mail.send", "mail.read", "mail.send", "", "  "]), [
    "mail.read",
    "mail.send",
  ]);
  // Canonical form makes the claim string stable regardless of input order.
  assertEquals(toClaim(scopeSet(["b", "a"])), toClaim(scopeSet(["a", "b"])));
});

const a = scopeSet(["mail.read", "mail.send", "calendar.read"]);
const b = scopeSet(["mail.read", "ledger.read"]);
const c = scopeSet(["mail.read", "mail.send"]);

Deno.test("∩ is idempotent: a ∩ a = a", () => {
  assert(equal(intersect(a, a), a));
});

Deno.test("∩ is commutative: a ∩ b = b ∩ a", () => {
  assert(equal(intersect(a, b), intersect(b, a)));
});

Deno.test("∩ is associative: (a ∩ b) ∩ c = a ∩ (b ∩ c)", () => {
  assert(equal(intersect(intersect(a, b), c), intersect(a, intersect(b, c))));
});

Deno.test("∩ is a lower bound: a ∩ b ⊆ a and a ∩ b ⊆ b", () => {
  const m = intersect(a, b);
  assert(subset(m, a));
  assert(subset(m, b));
});

Deno.test("intersectAll folds the ceilings; empty list grants nothing", () => {
  assert(equal(intersectAll([a, b, c]), intersect(intersect(a, b), c)));
  assertEquals(intersectAll([]), []); // unprovisioned ⇒ nothing, never everything
});

Deno.test("⊆ is the order: reflexive, and grant ⊆ request always", () => {
  assert(subset(a, a));
  assert(subset(intersect(a, b), a)); // the grant never exceeds the request
  assertFalse(subset(a, b)); // a has calendar.read, b does not
});

Deno.test("delegation is monotone-decreasing: each attenuation ⊆ its parent", () => {
  // lyra holds c; narrows to {mail.read}; that narrows to {} — authority only descends.
  const lyra = c;
  const scribe = intersect(lyra, scopeSet(["mail.read"]));
  const grandchild = intersect(scribe, scopeSet(["calendar.read"]));
  assert(subset(scribe, lyra));
  assert(subset(grandchild, scribe));
  assertEquals(grandchild, []); // asked for a scope the parent never had ⇒ empty
});

Deno.test("clippedBy names what a ceiling removed (PLAN grant-log 'why narrowed')", () => {
  // requesting a..., the ceiling b clips calendar.read and mail.send.
  assertEquals(clippedBy(a, b), ["calendar.read", "mail.send"]);
});

Deno.test("claim round-trips: fromClaim ∘ toClaim = id on canonical sets", () => {
  assert(equal(fromClaim(toClaim(a)), a));
});
