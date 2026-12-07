// reconcile_test.ts — the two logs audit each other (PLAN.md milestone 6). The audit
// log (Layer 1, WHAT committed) and the intent-log (Layer 2, WHY) join by correlation
// id into three findings: matched, blocked (refused — visible only in Layer 2), and
// alarm (a committed effect with no logged reason — must never exist).

import { assert, assertEquals } from "jsr:@std/assert@1";
import { mkRig } from "./rig.ts";
import { lyra } from "./lyra.ts";
import { fileShipLog } from "../log/shiplog.ts";
import { reconcile } from "../log/reconcile.ts";

Deno.test("reasoned actions reconcile: every committed effect has a logged reason", async () => {
  const rig = await mkRig(Deno.makeTempDirSync());
  const l = lyra(rig);

  const grant = await l.getToken({ aud: "mail", scope: "mail.send", reason: "reply to Robin" });
  assert(grant.ok);
  const sent = await l.call("mail", "send", grant.value.token, { to: "robin", subject: "re", body: "ok" }, "sending the reply");
  assert(sent.ok);

  const rec = reconcile(fileShipLog(rig.shiplogPath), rig.intentLog);
  assert(rec.ok); // no alarms
  assertEquals(rec.alarms.length, 0);
  // Two committed mutations (the mint issuance and the mail send), both matched.
  assertEquals(rec.matched.length, 2);
  assert(rec.matched.some((m) => m.command === "token"));
  assert(rec.matched.some((m) => m.command === "mail send"));
});

Deno.test("a refused mutation is BLOCKED — visible only in the intent-log", async () => {
  const rig = await mkRig(Deno.makeTempDirSync());
  const l = lyra(rig);

  // lyra asks the mint for a ledger token; the mint refuses (she may not target it).
  // The attempt reaches the mint, is refused, and leaves NO audit-log entry.
  const denied = await l.getToken({ aud: "ledger", scope: "ledger.transfer", reason: "grab cash" });
  assert(!denied.ok);

  const rec = reconcile(fileShipLog(rig.shiplogPath), rig.intentLog);
  assert(rec.ok); // a refusal is not an alarm
  assert(rec.blocked.length >= 1);
  assert(rec.blocked.some((b) => b.tool === "token"));
});

Deno.test("a mutation made OUTSIDE the harness raises an ALARM", async () => {
  const rig = await mkRig(Deno.makeTempDirSync());
  const l = lyra(rig);
  // One proper, harnessed grant so jwks.json exists and a matched row is present.
  await l.getToken({ aud: "mail", scope: "mail.read", reason: "legit" });

  // A rogue grant straight at the mint runner, bypassing the harness — no intent record.
  await rig.mint([
    "token",
    "--client", "agent:lyra",
    "--secret", "lyra-secret",
    "--aud", "mail",
    "--scope", "mail.read",
    "--reason", "(bypassed the harness)",
    "--corr", "ROGUE0000000000000000000000",
  ]);

  const rec = reconcile(fileShipLog(rig.shiplogPath), rig.intentLog);
  assert(!rec.ok); // the rogue write is an alarm
  assert(rec.alarms.some((a) => a.kind === "write-without-reason"));
});
