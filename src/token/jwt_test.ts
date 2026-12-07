// jwt_test.ts — the crypto boundary: a real signature round-trips, any tamper fails,
// and a foreign key cannot forge. PLAN.md milestone 1 tests.

import { assert, assertEquals } from "jsr:@std/assert@1";
import { demoKeypair, realKeypair } from "./keypair.ts";
import {
  type Claims,
  decodeUnsafe,
  isExpired,
  signToken,
  verifyToken,
} from "./jwt.ts";

const claims: Claims = {
  iss: "mint",
  sub: "agent:lyra",
  aud: "mail",
  scope: "mail.read mail.send",
  iat: 1_760_000_000,
  exp: 1_760_000_900,
  jti: "JTI0000000000000000000000",
};

Deno.test("round-trip: a signed token verifies and decodes to the same claims", async () => {
  const kp = await demoKeypair();
  const tok = await signToken(kp, claims);
  const res = await verifyToken(kp.publicKey, tok);
  assert(res.ok);
  assertEquals(res.claims, claims);
});

Deno.test("determinism: the demo key signs identical claims to identical bytes", async () => {
  const kp = await demoKeypair();
  // Ed25519 is nonce-free, so this is byte-stable — the basis of verify.sh's diff.
  assertEquals(await signToken(kp, claims), await signToken(kp, claims));
});

Deno.test("tampered payload fails: flipping one scope breaks the signature", async () => {
  const kp = await demoKeypair();
  const tok = await signToken(kp, claims);
  const [h, p, s] = tok.split(".");
  // Forge a wider scope by re-encoding the payload; the old signature no longer covers it.
  const forgedPayload = btoa(JSON.stringify({ ...claims, scope: "mail.read mail.send ledger.transfer" }))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const forged = `${h}.${forgedPayload}.${s}`;
  const res = await verifyToken(kp.publicKey, forged);
  assert(!res.ok);
});

Deno.test("foreign key cannot forge: a different key's signature is rejected", async () => {
  const mint = await demoKeypair();
  const attacker = await realKeypair("attacker");
  const forged = await signToken(attacker, claims);
  const res = await verifyToken(mint.publicKey, forged);
  assert(!res.ok);
  assertEquals(res.reason, "bad signature (not minted by this key)");
});

Deno.test("malformed token is refused, not thrown", async () => {
  const kp = await demoKeypair();
  const res = await verifyToken(kp.publicKey, "not.a.jwt.at.all");
  assert(!res.ok);
});

Deno.test("isExpired tracks exp against an injected clock", () => {
  assert(!isExpired(claims, claims.exp - 1));
  assert(isExpired(claims, claims.exp)); // at exp, expired
  assert(isExpired(claims, claims.exp + 100));
});

Deno.test("decodeUnsafe reads claims without a key (never for authz)", async () => {
  const kp = await demoKeypair();
  const tok = await signToken(kp, claims);
  assertEquals(decodeUnsafe(tok), claims);
});
