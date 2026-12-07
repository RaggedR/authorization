// gates_test.ts — the mint decision: granted = requested ∩ registry ∩ policy, and the
// clipping is attributed to the right ceiling. PLAN.md milestone 2 tests.

import { assert, assertEquals } from "jsr:@std/assert@1";
import { fromClaim, scopeSet } from "../token/scope.ts";
import { REGISTRY } from "./registry.ts";
import { policy } from "./policy.ts";
import { mintGate } from "./gates.ts";
import type { PolicyContext } from "./types.ts";

const lyra = REGISTRY["agent:lyra"];
const teller = REGISTRY["agent:teller"];
const ctx: PolicyContext = { nowSeconds: 1_760_000_000 };
const TTL = 900;

function grant(client: typeof lyra, requested: string, aud: string, c: PolicyContext = ctx) {
  return mintGate(client, policy, fromClaim(requested), aud, c, "JTI-TEST", TTL);
}

Deno.test("granted = intersection: lyra gets exactly her registered mail scopes", () => {
  const r = grant(lyra, "mail.read mail.send", "mail");
  assert(r.ok);
  assertEquals(r.effect.claims.scope, "mail.read mail.send");
  assertEquals(r.effect.claims.sub, "agent:lyra");
  assertEquals(r.effect.claims.aud, "mail");
  assertEquals(r.effect.claims.exp, ctx.nowSeconds + TTL);
});

Deno.test("over-request is clamped: lyra asking for ledger gets only mail, ledger clipped", () => {
  const r = grant(lyra, "mail.send ledger.transfer", "mail");
  assert(r.ok);
  assertEquals(r.effect.claims.scope, "mail.send"); // ledger.transfer dropped
  assertEquals(r.effect.clipping.byRegistry, ["ledger.transfer"]); // and attributed
});

Deno.test("unregistered-only request is REFUSED (scenario 2: the ceiling holds)", () => {
  const r = grant(lyra, "ledger.transfer", "mail");
  assert(!r.ok);
  assert(r.reason.includes("not provisioned"));
  assert(r.reason.includes("ledger.transfer"));
});

Deno.test("audience ceiling: lyra may not target ledger at all", () => {
  const r = grant(lyra, "mail.read", "ledger");
  assert(!r.ok);
  assert(r.reason.includes("may not target"));
});

Deno.test("policy clips dynamically: teller's transfer over the limit is dropped", () => {
  const over = grant(teller, "ledger.read ledger.transfer", "ledger", {
    nowSeconds: ctx.nowSeconds,
    amount: 5000, // above LEDGER_TRANSFER_LIMIT
  });
  assert(over.ok);
  assertEquals(over.effect.claims.scope, "ledger.read"); // transfer clipped by policy
  assertEquals(over.effect.clipping.byPolicy, ["ledger.transfer"]);
  assertEquals(over.effect.clipping.byRegistry, []); // teller IS provisioned for it

  const within = grant(teller, "ledger.read ledger.transfer", "ledger", {
    nowSeconds: ctx.nowSeconds,
    amount: 500, // within the limit
  });
  assert(within.ok);
  assertEquals(within.effect.claims.scope, "ledger.read ledger.transfer");
});

Deno.test("grant never exceeds request: asking narrow gets narrow (least privilege)", () => {
  // lyra is provisioned for four scopes but asks for one — she gets exactly one.
  const r = grant(lyra, "mail.send", "mail");
  assert(r.ok);
  assertEquals(r.effect.claims.scope, "mail.send");
  assertEquals(fromClaim(r.effect.claims.scope).length, 1);
  // sanity: the full ceiling is wider than what she asked for
  assert(lyra.allowedScopes.length > 1);
  assert(!scopeSet(["calendar.read"]).every((s) => r.effect.claims.scope.includes(s)));
});
