// revoke_test.ts — the kill switch (PLAN.md milestone 7). A token that worked a moment
// ago stops working the instant its jti is on the published revocation list — no change
// to the token itself, no expiry, no callback. The service simply reloads revoked.json.

import { assert, assertEquals } from "jsr:@std/assert@1";
import { mkRig } from "./rig.ts";
import { lyra } from "./lyra.ts";
import { decodeUnsafe } from "../token/jwt.ts";

Deno.test("revoked jti → 403 on the next service call", async () => {
  const rig = await mkRig(Deno.makeTempDirSync());
  const l = lyra(rig);

  const grant = await l.getToken({ aud: "mail", scope: "mail.read mail.send", reason: "work the inbox" });
  assert(grant.ok);
  const jti = grant.value.claims.jti;

  // It works before revocation.
  const before = await l.call("mail", "read", grant.value.token);
  assert(before.ok);

  // The operator pulls the kill switch straight at the mint (an operator action).
  const killed = await rig.mint(["revoke", "--jti", jti, "--reason", "key suspected leaked"]);
  assertEquals((killed.value as { revoked: string }).revoked, jti);

  // The very same token now fails — the service reloads the revocation list per call.
  const after = await l.call("mail", "read", grant.value.token);
  assert(!after.ok);
  assert(after.reason.includes("revoked"));
});

Deno.test("revoke --client kills that client's most recent live token", async () => {
  const rig = await mkRig(Deno.makeTempDirSync());
  const l = lyra(rig);
  const grant = await l.getToken({ aud: "mail", scope: "mail.read", reason: "read" });
  assert(grant.ok);

  const killed = await rig.mint(["revoke", "--client", "agent:lyra", "--reason", "offboarding"]);
  assertEquals((killed.value as { revoked: string }).revoked, grant.value.claims.jti);

  const after = await l.call("mail", "read", grant.value.token);
  assert(!after.ok);
  assert(after.reason.includes("revoked"));
});

Deno.test("a revoked token cannot be attenuated (dead tokens delegate nothing)", async () => {
  const rig = await mkRig(Deno.makeTempDirSync());
  const l = lyra(rig);
  const grant = await l.getToken({ aud: "mail", scope: "mail.read mail.send", reason: "work" });
  assert(grant.ok);
  await rig.mint(["revoke", "--jti", grant.value.claims.jti, "--reason", "compromised"]);

  const ex = await l.exchange({
    subjectToken: grant.value.token,
    sub: "agent:scribe",
    scope: "mail.read",
    reason: "delegate read",
  });
  assert(!ex.ok);
  assert(ex.reason.includes("revoked"));
  // sanity: the token's jti really is the revoked one
  assertEquals(decodeUnsafe(grant.value.token)!.jti, grant.value.claims.jti);
});
