// store.ts — load/save the mint's state to one JSON file, plus publish the two
// read-only artifacts services depend on: jwks.json (the public key) and revoked.json
// (the revocation list). The mint CLI runs fresh per command, so its state must
// persist between invocations; the in-process demo holds it in memory instead (same
// reducers, no file) — the boundary claim again (gold-demo store.ts).

import { emptyMint, type MintState } from "./types.ts";
import { revocationList } from "./mint.ts";
import { type Jwks } from "../token/keypair.ts";

export function loadMint(path: string): MintState {
  try {
    return JSON.parse(Deno.readTextFileSync(path)) as MintState;
  } catch {
    return emptyMint();
  }
}

export function saveMint(path: string, state: MintState): void {
  Deno.writeTextFileSync(path, JSON.stringify(state, null, 2) + "\n");
}

/** Publish the public key as jwks.json — what every service loads to verify offline.
 *  The private key never leaves the mint; only this public artifact is shared. */
export function publishJwksFile(path: string, jwks: Jwks): void {
  Deno.writeTextFileSync(path, JSON.stringify(jwks, null, 2) + "\n");
}

/** Publish the revocation list as revoked.json — the second shared read-only artifact.
 *  Rewritten in full on every revoke (it is a set, not an append-only log). */
export function publishRevokedFile(path: string, state: MintState): void {
  Deno.writeTextFileSync(path, JSON.stringify(revocationList(state), null, 2) + "\n");
}
