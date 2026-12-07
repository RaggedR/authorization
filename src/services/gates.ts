// gates.ts — the SERVICE side of trust. A service holds only the mint's PUBLIC key
// (loaded from jwks.json) and the published revocation list. It validates a token it
// did not issue, offline, with no callback to the mint — the whole reason the toy can
// be small (PLAN.md §Why).
//
// `authorize` runs PLAN.md's check order exactly, and each failure is an ordinary
// position (a 403 with a reason), never an exception — a denied request and a jammed
// service look the same from outside (gold-demo §8):
//
//   verify signature → check exp → check jti not revoked → check aud → check scope ⊆
//
// Only after ALL of these does it hand back the claims as proof of authority. The
// signature proves "the mint said this"; the remaining checks prove "and it applies,
// here, now, to this action". Authentication (who signed) and authorization (what it
// permits) stay separate — a valid signature is necessary, never sufficient.

import { decodeHeader, isExpired, type Claims, verifyToken } from "../token/jwt.ts";
import { fromClaim, subset } from "../token/scope.ts";
import { type Jwks, verifierFromJwks } from "../token/keypair.ts";

/** The service's verdict: authority granted (with the claims as evidence) or a 403
 *  carrying why. Modelled on the HTTP status PLAN.md names, but the transport is the
 *  CLI — exit 0 on allow, exit 1 on this refusal. */
export type ServiceDecision =
  | { readonly ok: true; readonly claims: Claims }
  | { readonly ok: false; readonly status: 403; readonly reason: string };

const deny = (reason: string): ServiceDecision => ({ ok: false, status: 403, reason });

/** Everything a service needs to decide, all offline: the published keys, the current
 *  time (injected), and the published set of revoked jtis. */
export interface ServiceContext {
  readonly jwks: Jwks;
  readonly nowSeconds: number;
  readonly revoked: ReadonlySet<string>;
}

export async function authorize(
  service: string,
  requiredScope: string,
  token: string,
  ctx: ServiceContext,
): Promise<ServiceDecision> {
  // 0. Pick the verification key by the token's kid — not trust, just selection.
  const header = decodeHeader(token);
  if (!header) return deny("malformed token header");
  if (!header.kid) return deny("token has no key id (kid)");
  const key = await verifierFromJwks(ctx.jwks, header.kid);
  if (!key) return deny(`unknown signing key: ${header.kid}`);

  // 1. Signature — the mint, and only the mint, could have produced it.
  const verified = await verifyToken(key, token);
  if (!verified.ok) return deny(verified.reason);
  const claims = verified.claims;

  // 2. Expiry — a token past its exp is dead without any revocation (scenario 6).
  if (isExpired(claims, ctx.nowSeconds)) {
    return deny(`token expired at ${claims.exp} (now ${ctx.nowSeconds})`);
  }

  // 3. Revocation — the kill switch (scenario 5). The jti is on the published list.
  if (ctx.revoked.has(claims.jti)) return deny(`token revoked: ${claims.jti}`);

  // 4. Audience — a token minted for one service must not work on another.
  if (claims.aud !== service) {
    return deny(`wrong audience: token is for ${JSON.stringify(claims.aud)}, not ${service}`);
  }

  // 5. Scope — the action's required scope must be inside the token's granted scope.
  if (!subset([requiredScope], fromClaim(claims.scope))) {
    return deny(`missing scope: ${requiredScope} not in [${claims.scope}]`);
  }

  return { ok: true, claims };
}
