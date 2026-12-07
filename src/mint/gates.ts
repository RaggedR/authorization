// gates.ts — the mint's smart constructors. This file is the point of the showpiece:
// the "mint, not a genie". The mint invents no authority; it returns the INTERSECTION
// of three ceilings, time-boxed, and records exactly which ceiling clipped what.
//
//     granted = requested  ∩  registry[client].allowedScopes  ∩  policy(client, …)
//
// A gate returns Ok(effect) | Refused(reason) — a refusal is an ordinary position, not
// an exception (gold-demo §8). An Ok effect is guaranteed legal: the reducer applies it
// without re-checking. You cannot hold an illegal MintEffect, because the only way to
// make one is through a gate. jti/iat/exp are MINTED BY THE CALLER and passed in, so
// the gate stays a pure function of its inputs (no ambient id source or clock).

import {
  clippedBy,
  fromClaim,
  intersect,
  subset,
  toClaim,
  type ScopeSet,
} from "../token/scope.ts";
import type { ActorChain, Claims } from "../token/jwt.ts";
import type { Client, Policy, PolicyContext } from "./types.ts";

/** What a ceiling clipped, split by WHICH ceiling did the clipping — PLAN.md's
 *  grant-log "why narrowed". Empty arrays mean nothing was clipped by that ceiling. */
export interface Clipping {
  readonly byRegistry: ScopeSet; // requested, but the client is not provisioned for it
  readonly byPolicy: ScopeSet; // provisioned, but policy declined it right now
}

/** The effect of a successful mint: the exact claims to sign, plus the clipping record
 *  for the grant-log. Signing happens in the CLI (it holds the key); this is pure data. */
export interface IssueEffect {
  readonly tag: "issue";
  readonly claims: Claims;
  readonly clipping: Clipping;
}

export type GateResult<E> =
  | { readonly ok: true; readonly effect: E }
  | { readonly ok: false; readonly reason: string };

const ok = <E>(effect: E): GateResult<E> => ({ ok: true, effect });
const refused = <E>(reason: string): GateResult<E> => ({ ok: false, reason });

/** The /token gate: client-credentials grant. Authentication is the CALLER's job
 *  (it checks the secret and looks the client up); this gate assumes an authenticated
 *  client and computes the grant.
 *
 *  Refuses when: the audience is not one the client may target, or NO requested scope
 *  survives all three ceilings (an empty grant is a refusal, never an empty token —
 *  scenario 2's "the mint refuses the scope"). Otherwise issues the surviving subset,
 *  recording what each ceiling clipped. */
export function mintGate(
  client: Client,
  pol: Policy,
  requested: ScopeSet,
  aud: string,
  ctx: PolicyContext,
  jti: string,
  lifetimeSeconds: number,
): GateResult<IssueEffect> {
  if (!client.audiences.includes(aud)) {
    return refused(
      `client ${client.id} may not target audience ${JSON.stringify(aud)} ` +
        `(allowed: ${toClaim(client.audiences) || "none"})`,
    );
  }

  const registryCeiling = client.allowedScopes;
  const policyCeiling = pol(client, requested, ctx);

  // The two meets, in order, so we can attribute each clip to its ceiling.
  const afterRegistry = intersect(requested, registryCeiling);
  const granted = intersect(afterRegistry, policyCeiling);

  const clipping: Clipping = {
    byRegistry: clippedBy(requested, registryCeiling),
    byPolicy: clippedBy(afterRegistry, policyCeiling),
  };

  if (granted.length === 0) {
    const why = [
      clipping.byRegistry.length ? `not provisioned: ${toClaim(clipping.byRegistry)}` : "",
      clipping.byPolicy.length ? `policy declined: ${toClaim(clipping.byPolicy)}` : "",
    ].filter(Boolean).join("; ");
    return refused(`no requested scope is permitted${why ? ` (${why})` : ""}`);
  }

  // Sanity: the grant can never exceed the request — the meet guarantees it, assert it.
  if (!subset(granted, requested)) {
    return refused("internal: grant exceeded request (should be impossible)");
  }

  const iat = ctx.nowSeconds;
  const claims: Claims = {
    iss: "mint",
    sub: client.id,
    aud,
    scope: toClaim(granted),
    iat,
    exp: iat + lifetimeSeconds,
    jti,
  };
  return ok({ tag: "issue", claims, clipping });
}

/** The /token-exchange gate: attenuation. The caller has ALREADY verified the subject
 *  token (signature, not expired, not revoked) — possession of a valid token is the
 *  credential here, not a client secret. This gate enforces the one rule that makes a
 *  delegation chain safe: authority may only SHRINK.
 *
 *    requested ⊆ subject.scope        (scope descends — a superset is refused)
 *    aud       = subject.aud          (a delegate cannot cross to another service)
 *    exp       ≤ subject.exp          (a delegate cannot outlive its grantor)
 *
 *  The registry ceiling deliberately does NOT apply: the sub-agent's bound is the
 *  presented token, not any provisioning entry, so a delegate need not be registered.
 *  The `act` chain records "scribe acting under lyra" — the parent's identity (and the
 *  parent's own chain, if it too was a delegate) nested inside the new token. */
export function exchangeGate(
  subject: Claims,
  subAgent: string,
  requested: ScopeSet,
  jti: string,
  nowSeconds: number,
  lifetimeSeconds: number,
): GateResult<IssueEffect> {
  const subjectScope = fromClaim(subject.scope);

  if (!subset(requested, subjectScope)) {
    const over = clippedBy(requested, subjectScope);
    return refused(
      `cannot attenuate UP: requested [${toClaim(requested)}] exceeds the subject token's ` +
        `[${subject.scope}] (would add ${toClaim(over)})`,
    );
  }
  if (requested.length === 0) {
    return refused("token-exchange requires at least one scope to carry down");
  }

  // The act chain: the new actor acts under the subject's actor (and its chain).
  const act: ActorChain = { sub: subject.sub, act: subject.act };
  const iat = nowSeconds;
  const exp = Math.min(iat + lifetimeSeconds, subject.exp); // never outlive the parent
  const claims: Claims = {
    iss: "mint",
    sub: subAgent,
    aud: subject.aud,
    scope: toClaim(requested),
    iat,
    exp,
    jti,
    act,
  };
  // Nothing is clipped by a ceiling here — the bound is the subject token itself.
  return ok({ tag: "issue", claims, clipping: { byRegistry: [], byPolicy: [] } });
}
