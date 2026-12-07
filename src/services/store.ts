// store.ts — the service's view of the filesystem: its own mutable world, and the two
// READ-ONLY artifacts the mint published (jwks.json, revoked.json). A service can read
// the mint's public key and revocation list; it can never read the mint's private
// state, and the mint never reads the service's. That one-way visibility is the trust
// boundary made concrete.

import { seedServices, type ServiceWorld } from "./world.ts";
import type { Jwks } from "../token/keypair.ts";

export function loadWorld(path: string): ServiceWorld {
  try {
    return JSON.parse(Deno.readTextFileSync(path)) as ServiceWorld;
  } catch {
    return seedServices();
  }
}

export function saveWorld(path: string, world: ServiceWorld): void {
  Deno.writeTextFileSync(path, JSON.stringify(world, null, 2) + "\n");
}

/** Load the mint's published public keys. Without this a service can verify nothing,
 *  so an absent jwks.json is fatal — fail closed, never fall back to "trust anything". */
export function loadJwks(path: string): Jwks {
  const text = Deno.readTextFileSync(path); // throws if missing — correct: fail closed
  return JSON.parse(text) as Jwks;
}

/** Load the published revocation list; an absent file means "nothing revoked yet". */
export function loadRevoked(path: string): Set<string> {
  try {
    const parsed = JSON.parse(Deno.readTextFileSync(path)) as { revoked: string[] };
    return new Set(parsed.revoked ?? []);
  } catch {
    return new Set();
  }
}
