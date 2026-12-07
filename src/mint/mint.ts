// mint.ts — the mint's reducers: pure functions from (state, effect) to new state.
// The writeback half of the worker (gold-demo §1, applyEffect = bwdS). A gate has
// already vouched the effect is legal, so these never re-check — they just record.

import type { IssueEffect } from "./gates.ts";
import type { MintState, RevokedEntry } from "./types.ts";

/** Revoking a jti (M7). Kept here so the effect union and reducer are in one place. */
export interface RevokeEffect {
  readonly tag: "revoke";
  readonly jti: string;
  readonly reason: string;
}

export type MintEffect = IssueEffect | RevokeEffect;

/** Apply a minted or revoked effect. Issuing records the jti so the mint remembers
 *  what it signed (and can later find a client's live token to kill); revoking adds
 *  the jti to the revocation set, idempotently. */
export function applyEffect(state: MintState, effect: MintEffect): MintState {
  switch (effect.tag) {
    case "issue": {
      const c = effect.claims;
      return {
        ...state,
        issued: [
          ...state.issued,
          { jti: c.jti, sub: c.sub, aud: c.aud, scope: c.scope, iat: c.iat, exp: c.exp },
        ],
      };
    }
    case "revoke": {
      if (state.revoked.some((r) => r.jti === effect.jti)) return state; // idempotent
      const entry: RevokedEntry = { jti: effect.jti, reason: effect.reason };
      return { ...state, revoked: [...state.revoked, entry] };
    }
  }
}

/** The published revocation list — the subset of state a service is allowed to see
 *  (just the dead jtis), written out like jwks.json. Services read THIS, never the
 *  mint's full state. A real mint would push a short-lived CRL; short exp keeps it tiny. */
export function revocationList(state: MintState): { readonly revoked: readonly string[] } {
  return { revoked: state.revoked.map((r) => r.jti) };
}

/** Find a client's most recently issued, still-live jti — what `mint revoke --client`
 *  needs to kill a token the operator does not have in hand (M7). */
export function latestJtiFor(state: MintState, sub: string, nowSeconds: number): string | null {
  const live = state.issued.filter((r) => r.sub === sub && r.exp > nowSeconds);
  return live.length ? live[live.length - 1].jti : null;
}
