// keypair.ts — the mint's Ed25519 signing key, as an INJECTABLE seam (like ids.ts).
//
// The whole toy turns on an asymmetry: the MINT holds the private key and is the only
// thing that can sign a token; every SERVICE holds only the public key (published as
// jwks.json) and can only verify. The private key never crosses the seam — only signed
// tokens do. That is what lets a service validate a token it did not issue, offline,
// with no callback to the mint (PLAN.md §Why).
//
// Two sources, branched on the demo/live flag exactly as ids.ts branches its clock:
//
//   demoKeypair()  — a FIXED, committed keypair. Not secret, and marked so. Because
//                    Ed25519 signing is deterministic (no random nonce — unlike ECDSA),
//                    a fixed key over byte-identical claims yields a byte-identical
//                    signature, so the whole JWT replays identically and verify.sh can
//                    diff even the tokens. This is the determinism contract (§6).
//   realKeypair()  — a freshly generated keypair for real use. Never reproducible,
//                    which is correct: a real signing key must not be a constant in a
//                    repo. A --live run would use this and stamp real ids/clock too.
//
// NEVER sign a real run with the demo key, and never stamp a demo run with realClock:
// a seeded seam on a live run writes a false audit, the exact dishonesty reconciliation
// exists to catch (starship PR #1, ids.ts). Branch all three seams together.

/** A key pair ready to sign (private) and verify (public). */
export interface KeyPair {
  readonly kid: string;
  readonly privateKey: CryptoKey;
  readonly publicKey: CryptoKey;
}

/** A JWK Set — the public half the mint publishes and every service loads. */
export interface Jwks {
  readonly keys: ReadonlyArray<JsonWebKey & { kid: string }>;
}

const ALG = { name: "Ed25519" } as const;

// ── the fixed demo key (NOT SECRET — committed on purpose) ────────────
// Generated once with crypto.subtle.generateKey + exportKey("jwk"). The private
// scalar `d` is in the repo deliberately: this key signs only the toy's demo tokens,
// and determinism needs it constant. A production mint would never do this.
const DEMO_KID = "demo-ed25519-1";
const DEMO_PRIVATE_JWK: JsonWebKey = {
  kty: "OKP",
  crv: "Ed25519",
  x: "aj1c9G-d59KB9BZ_ZCe8vFGwquIrVCOhcPC9BqXkFBQ",
  d: "4qwVPHmXQgyffEXrx8x1AlgUDTtrha3n67jQF77Xw6s",
  key_ops: ["sign"],
  ext: true,
};
const DEMO_PUBLIC_JWK: JsonWebKey & { kid: string } = {
  kty: "OKP",
  crv: "Ed25519",
  x: "aj1c9G-d59KB9BZ_ZCe8vFGwquIrVCOhcPC9BqXkFBQ",
  key_ops: ["verify"],
  ext: true,
  kid: DEMO_KID,
};

async function importPrivate(jwk: JsonWebKey): Promise<CryptoKey> {
  return await crypto.subtle.importKey("jwk", jwk, ALG, false, ["sign"]);
}

async function importPublic(jwk: JsonWebKey): Promise<CryptoKey> {
  return await crypto.subtle.importKey("jwk", jwk, ALG, false, ["verify"]);
}

/** The fixed demo keypair. Deterministic; signs the showpiece's tokens. */
export async function demoKeypair(): Promise<KeyPair> {
  return {
    kid: DEMO_KID,
    privateKey: await importPrivate(DEMO_PRIVATE_JWK),
    publicKey: await importPublic(DEMO_PUBLIC_JWK),
  };
}

/** A freshly generated keypair for real use. Not reproducible, by design. */
export async function realKeypair(kid: string): Promise<KeyPair> {
  const pair = await crypto.subtle.generateKey(ALG, true, ["sign", "verify"]) as CryptoKeyPair;
  return { kid, privateKey: pair.privateKey, publicKey: pair.publicKey };
}

/** The JWKS a mint publishes — the public key only, tagged with its kid. For the
 *  demo key this is a constant; for a real key it is exported from the public half. */
export async function publishJwks(pair: KeyPair): Promise<Jwks> {
  if (pair.kid === DEMO_KID) return { keys: [DEMO_PUBLIC_JWK] };
  const jwk = await crypto.subtle.exportKey("jwk", pair.publicKey) as JsonWebKey;
  return { keys: [{ ...jwk, kid: pair.kid }] };
}

/** Load a verify-only public key from a JWKS by kid (what a service does at startup).
 *  Returns null if the kid is absent — the service then cannot trust any token. */
export async function verifierFromJwks(jwks: Jwks, kid: string): Promise<CryptoKey | null> {
  const jwk = jwks.keys.find((k) => k.kid === kid);
  if (!jwk) return null;
  // Strip key_ops so an exported ("verify") or hand-written jwk both import cleanly.
  const { key_ops: _ops, ...rest } = jwk;
  return await importPublic(rest);
}
