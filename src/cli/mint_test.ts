// mint_test.ts — the mint CLI end to end, over a temp state dir: authentication, a
// real signed token that verifies against the published jwks, and the refusals.

import { assert, assertEquals, assertRejects } from "jsr:@std/assert@1";
import { run, type MintDeps } from "./mint.ts";
import { demoKeypair } from "../token/keypair.ts";
import { fixedClock, seededIds } from "../log/ids.ts";
import { REGISTRY } from "../mint/registry.ts";
import { verifyToken } from "../token/jwt.ts";

async function rig() {
  const dir = Deno.makeTempDirSync();
  const deps: MintDeps = {
    ids: seededIds("mint"),
    clock: fixedClock(),
    keypair: await demoKeypair(),
    registry: REGISTRY,
  };
  const call = (argv: string[]) =>
    run([...argv, "--state", `${dir}/mint-state.json`, "--jwks", `${dir}/jwks.json`], deps);
  return { call, deps };
}

Deno.test("happy path: lyra gets a real token that verifies against the mint's key", async () => {
  const { call, deps } = await rig();
  const { value } = await call([
    "token",
    "--client", "agent:lyra",
    "--secret", "lyra-secret",
    "--aud", "mail",
    "--scope", "mail.send",
    "--reason", "answering Robin's email",
  ]);
  const out = value as { token: string; claims: { scope: string; aud: string } };
  assertEquals(out.claims.scope, "mail.send");
  assertEquals(out.claims.aud, "mail");
  // The token really verifies with the published public key — offline, no callback.
  const res = await verifyToken(deps.keypair.publicKey, out.token);
  assert(res.ok);
  assertEquals(res.claims.sub, "agent:lyra");
});

Deno.test("unknown client is refused", async () => {
  const { call } = await rig();
  await assertRejects(
    () => call(["token", "--client", "agent:ghost", "--secret", "x", "--aud", "mail", "--scope", "mail.read", "--reason", "r"]),
    Error,
    "unknown client",
  );
});

Deno.test("bad secret is refused", async () => {
  const { call } = await rig();
  await assertRejects(
    () => call(["token", "--client", "agent:lyra", "--secret", "wrong", "--aud", "mail", "--scope", "mail.read", "--reason", "r"]),
    Error,
    "bad secret",
  );
});

Deno.test("a mutation with no reason is refused before anything is minted", async () => {
  const { call } = await rig();
  await assertRejects(
    () => call(["token", "--client", "agent:lyra", "--secret", "lyra-secret", "--aud", "mail", "--scope", "mail.read"]),
    Error,
    "requires a non-empty --reason",
  );
});

Deno.test("issued record is persisted and readable", async () => {
  const { call } = await rig();
  await call(["token", "--client", "agent:lyra", "--secret", "lyra-secret", "--aud", "mail", "--scope", "mail.send", "--reason", "r"]);
  const { value } = await call(["issued"]);
  const issued = value as Array<{ sub: string; scope: string }>;
  assertEquals(issued.length, 1);
  assertEquals(issued[0].sub, "agent:lyra");
  assertEquals(issued[0].scope, "mail.send");
});
