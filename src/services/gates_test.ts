// gates_test.ts — offline verification at the service. Real tokens, signed by the demo
// key, checked against the published jwks with no mint in the loop. PLAN.md milestone 3.

import { assert, assertEquals } from "jsr:@std/assert@1";
import { demoKeypair, publishJwks, realKeypair } from "../token/keypair.ts";
import { type Claims, signToken } from "../token/jwt.ts";
import { authorize, type ServiceContext } from "./gates.ts";

const NOW = 1_760_000_000;

function claims(over: Partial<Claims> = {}): Claims {
  return {
    iss: "mint",
    sub: "agent:lyra",
    aud: "mail",
    scope: "mail.read mail.send",
    iat: NOW - 10,
    exp: NOW + 900,
    jti: "JTI-MAIL-1",
    ...over,
  };
}

async function ctx(revoked: string[] = []): Promise<ServiceContext> {
  const kp = await demoKeypair();
  return { jwks: await publishJwks(kp), nowSeconds: NOW, revoked: new Set(revoked) };
}

Deno.test("valid token with the scope → 200 (allowed)", async () => {
  const kp = await demoKeypair();
  const tok = await signToken(kp, claims());
  const d = await authorize("mail", "mail.send", tok, await ctx());
  assert(d.ok);
  assertEquals(d.claims.sub, "agent:lyra");
});

Deno.test("missing scope → 403", async () => {
  const kp = await demoKeypair();
  const tok = await signToken(kp, claims({ scope: "mail.read" })); // no mail.send
  const d = await authorize("mail", "mail.send", tok, await ctx());
  assert(!d.ok);
  assertEquals(d.status, 403);
  assert(d.reason.includes("missing scope"));
});

Deno.test("wrong audience → 403 (a mail token does not work on ledger)", async () => {
  const kp = await demoKeypair();
  const tok = await signToken(kp, claims({ aud: "mail" }));
  const d = await authorize("ledger", "ledger.read", tok, await ctx());
  assert(!d.ok);
  assert(d.reason.includes("wrong audience"));
});

Deno.test("expired token → 403 (no revocation needed)", async () => {
  const kp = await demoKeypair();
  const tok = await signToken(kp, claims({ exp: NOW - 1 }));
  const d = await authorize("mail", "mail.read", tok, await ctx());
  assert(!d.ok);
  assert(d.reason.includes("expired"));
});

Deno.test("bad signature → 403 (a foreign key cannot pass)", async () => {
  const attacker = await realKeypair("attacker");
  // Attacker signs with a key the service has never published; kid will be 'attacker'.
  const tok = await signToken(attacker, claims());
  const d = await authorize("mail", "mail.read", tok, await ctx());
  assert(!d.ok);
  // Fails at key selection: the attacker's kid is not in the jwks (fail closed).
  assert(d.reason.includes("unknown signing key"));
});

Deno.test("revoked jti → 403 (the kill switch)", async () => {
  const kp = await demoKeypair();
  const tok = await signToken(kp, claims({ jti: "JTI-DEAD" }));
  const d = await authorize("mail", "mail.read", tok, await ctx(["JTI-DEAD"]));
  assert(!d.ok);
  assert(d.reason.includes("revoked"));
});

Deno.test("tampered scope → 403 (signature covers the payload)", async () => {
  const kp = await demoKeypair();
  const tok = await signToken(kp, claims({ scope: "mail.read" }));
  // Forge a wider scope by rewriting the payload; the signature no longer matches.
  const [h, _p, s] = tok.split(".");
  const forged = btoa(JSON.stringify(claims({ scope: "mail.read mail.send" })))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const d = await authorize("mail", "mail.send", `${h}.${forged}.${s}`, await ctx());
  assert(!d.ok);
  assert(d.reason.includes("bad signature"));
});
