// delegation_test.ts — attenuation down a chain. lyra holds {mail.read, mail.send};
// she delegates a READ-ONLY token to scribe; scribe reads (200) but cannot send (403);
// a superset exchange is refused; the act chain records who acted under whom.
// PLAN.md milestone 5.

import { assert, assertEquals } from "jsr:@std/assert@1";
import { mkRig } from "./rig.ts";
import { lyra, scribe } from "./lyra.ts";
import { delegate } from "./delegation.ts";
import { decodeUnsafe } from "../token/jwt.ts";

async function setup() {
  const rig = await mkRig(Deno.makeTempDirSync());
  const l = lyra(rig);
  const s = scribe(rig);
  const grant = await l.getToken({ aud: "mail", scope: "mail.read mail.send", reason: "handle inbox" });
  assert(grant.ok);
  return { rig, l, s, lyraToken: grant.value.token };
}

Deno.test("scribe reads mail under a narrowed token (200), token hidden from caller", async () => {
  const { l, s, lyraToken } = await setup();
  const report = await delegate({
    parent: l,
    delegate: s,
    subjectToken: lyraToken,
    narrowScope: "mail.read",
    exchangeReason: "scribe only needs to read",
    service: "mail",
    action: "read",
  });
  assert(report.exchanged);
  assertEquals(report.actingUnder, "agent:scribe acting under agent:lyra");
  assert(report.action.ok);
  // The DelegationReport carries no token field — existential hiding holds.
  assert(!("token" in report));
});

Deno.test("scribe cannot send: the narrowed token lacks mail.send (403)", async () => {
  const { l, s, lyraToken } = await setup();
  const report = await delegate({
    parent: l,
    delegate: s,
    subjectToken: lyraToken,
    narrowScope: "mail.read",
    exchangeReason: "read-only delegate",
    service: "mail",
    action: "send",
    flags: { to: "bob", subject: "x", body: "y" },
    actionReason: "scribe tries to send",
  });
  assert(report.exchanged); // the exchange succeeded (mail.read ⊆ lyra's scope)
  assert(!report.action.ok); // but the ACTION is refused
  assert(report.action.reason.includes("missing scope"));
});

Deno.test("a superset exchange is refused: scribe cannot ask for MORE than lyra holds", async () => {
  const { l, s, lyraToken } = await setup();
  // lyra holds mail.*; try to attenuate UP to include ledger.transfer.
  const r = await s; // unused direct; exercise the exchange via the client
  void r;
  const bad = await l.exchange({
    subjectToken: lyraToken,
    sub: "agent:scribe",
    scope: "mail.read ledger.transfer",
    reason: "grab more",
  });
  assert(!bad.ok);
  assert(bad.reason.includes("attenuate UP"));
});

Deno.test("the act chain is recorded in the delegated token", async () => {
  const { l, lyraToken } = await setup();
  const ex = await l.exchange({
    subjectToken: lyraToken,
    sub: "agent:scribe",
    scope: "mail.read",
    reason: "delegate read",
  });
  assert(ex.ok);
  const claims = decodeUnsafe(ex.value.token)!;
  assertEquals(claims.sub, "agent:scribe");
  assertEquals(claims.act?.sub, "agent:lyra"); // acting under lyra
  assertEquals(claims.scope, "mail.read");
});

Deno.test("a delegate token never outlives its parent (exp ≤ subject.exp)", async () => {
  const { l, lyraToken } = await setup();
  const parentClaims = decodeUnsafe(lyraToken)!;
  const ex = await l.exchange({
    subjectToken: lyraToken,
    sub: "agent:scribe",
    scope: "mail.read",
    reason: "delegate read",
  });
  assert(ex.ok);
  const childClaims = decodeUnsafe(ex.value.token)!;
  assert(childClaims.exp <= parentClaims.exp);
});
