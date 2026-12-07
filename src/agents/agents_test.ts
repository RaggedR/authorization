// agents_test.ts — the agents end to end over the three services, through the real
// mint→service path (in process, seeded). PLAN.md milestone 4.

import { assert, assertEquals } from "jsr:@std/assert@1";
import { mkRig } from "./rig.ts";
import { auditor, lyra, teller } from "./lyra.ts";

async function rig() {
  return await mkRig(Deno.makeTempDirSync());
}

Deno.test("lyra: least privilege — asks only mail.send, sends mail, gets 200", async () => {
  const l = lyra(await rig());
  const grant = await l.getToken({ aud: "mail", scope: "mail.send", reason: "reply to Robin" });
  assert(grant.ok);
  assertEquals(grant.value.claims.scope, "mail.send"); // exactly what she asked, no more

  const sent = await l.call("mail", "send", grant.value.token, { to: "robin", subject: "re", body: "yes" }, "replying");
  assert(sent.ok);
  assertEquals((sent.value as { status: number }).status, 200);
});

Deno.test("lyra: the ledger is unreachable — the mint refuses the scope", async () => {
  const l = lyra(await rig());
  const grant = await l.getToken({ aud: "ledger", scope: "ledger.transfer", reason: "grab cash" });
  assert(!grant.ok); // lyra may not even target the ledger audience
  assert(grant.reason.includes("may not target"));
});

Deno.test("teller: a within-limit transfer is granted and moves money", async () => {
  const t = teller(await rig());
  const grant = await t.getToken({
    aud: "ledger",
    scope: "ledger.transfer",
    reason: "payroll",
    amount: 500, // within LEDGER_TRANSFER_LIMIT
  });
  assert(grant.ok);
  assertEquals(grant.value.claims.scope, "ledger.transfer");

  const moved = await t.call("ledger", "transfer", grant.value.token, { from: "treasury", to: "bob", amount: "500" }, "payroll run");
  assert(moved.ok);
  assertEquals((moved.value as { transferred: { amount: number } }).transferred.amount, 500);
});

Deno.test("teller: an over-limit transfer is clipped by policy — no transfer scope", async () => {
  const t = teller(await rig());
  const grant = await t.getToken({
    aud: "ledger",
    scope: "ledger.read ledger.transfer",
    reason: "big payout",
    amount: 5000, // above the limit
  });
  assert(grant.ok);
  assertEquals(grant.value.claims.scope, "ledger.read"); // transfer clipped
  assertEquals(grant.value.clipping.byPolicy, "ledger.transfer");

  // And so the service refuses the transfer: the token simply lacks the scope.
  const blocked = await t.call("ledger", "transfer", grant.value.token, { from: "treasury", to: "bob", amount: "5000" }, "big payout");
  assert(!blocked.ok);
  assert(blocked.reason.includes("missing scope"));
});

Deno.test("auditor: read-only everywhere, cannot write", async () => {
  const r = await rig();
  const a = auditor(r);
  const read = await a.getToken({ aud: "calendar", scope: "calendar.read", reason: "audit" });
  assert(read.ok);
  const events = await a.call("calendar", "read", read.value.token);
  assert(events.ok);

  // The auditor is not provisioned to write — the mint refuses the scope entirely.
  const write = await a.getToken({ aud: "calendar", scope: "calendar.write", reason: "sneak an event" });
  assert(!write.ok);
  assert(write.reason.includes("not provisioned") || write.reason.includes("no requested scope"));
});
