// types.ts — the mint's world, as plain serialisable data (gold-demo §1). No clock,
// no randomness, no network in here; the id source and clock are injected seams.

import type { ScopeSet } from "../token/scope.ts";

/** A registered client. `allowedScopes` is the HARD provisioning ceiling — a scope not
 *  listed here is unreachable regardless of what the client requests or policy permits.
 *  `secret` is a toy shared secret for the client-credentials grant (not real auth). */
export interface Client {
  readonly id: string; // e.g. "agent:lyra"
  readonly secret: string; // toy bearer secret; a real mint would never store it plain
  readonly allowedScopes: ScopeSet; // the provisioning ceiling
  readonly audiences: ScopeSet; // which services this client may target (aud ceiling)
}

export type ClientRegistry = Readonly<Record<string, Client>>;

/** The context a policy decision may read. The clock is injected (never wall-clock
 *  inside policy, per PLAN.md), so a demo run is deterministic; `amount` carries the
 *  one dynamic datum the ledger-transfer rule needs (M4). */
export interface PolicyContext {
  readonly nowSeconds: number;
  readonly amount?: number;
}

/** A policy is a pure function returning the scope ceiling it permits for THIS request.
 *  It is the third meet in `granted = requested ∩ registry ∩ policy`. Start trivial
 *  (return `requested`), then add one dynamic rule — the shape, not a rulebook. */
export type Policy = (client: Client, requested: ScopeSet, ctx: PolicyContext) => ScopeSet;

/** One minted token, recorded so the mint can find a client's live jti to revoke, and
 *  so the grant-log has a home. The token itself is self-contained and held by the
 *  client — this is the mint's memory of having issued it. */
export interface IssuedRecord {
  readonly jti: string;
  readonly sub: string;
  readonly aud: string;
  readonly scope: string;
  readonly iat: number;
  readonly exp: number;
}

/** A revoked token id and why — the kill switch's record (M7). */
export interface RevokedEntry {
  readonly jti: string;
  readonly reason: string;
}

/** The mint's persisted state: what it has issued, and what it has killed. */
export interface MintState {
  readonly issued: readonly IssuedRecord[];
  readonly revoked: readonly RevokedEntry[];
}

export function emptyMint(): MintState {
  return { issued: [], revoked: [] };
}
