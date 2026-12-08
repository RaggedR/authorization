// tribunal/store.ts — the tribunal service's view of the filesystem: its own mutable
// world. The mint's published artifacts (jwks.json, revoked.json) are loaded with the
// authorization toy's own `loadJwks`/`loadRevoked`, which are generic — only the world
// loader is state-shaped, so only it lives here. Mirrors @auth/services/store.ts.

import { seedTribunal, type TribunalState } from "./world.ts";

export function loadTribunal(path: string): TribunalState {
  try {
    return JSON.parse(Deno.readTextFileSync(path)) as TribunalState;
  } catch {
    return seedTribunal();
  }
}

export function saveTribunal(path: string, state: TribunalState): void {
  Deno.writeTextFileSync(path, JSON.stringify(state, null, 2) + "\n");
}
