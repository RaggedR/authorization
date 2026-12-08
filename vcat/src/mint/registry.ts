// mint/registry.ts — vcat's client registry and the per-member monetary jurisdiction.
//
// This is the authorization toy's provisioning ceiling (@auth/mint/registry.ts), but for
// the tribunal's agents. The registry decides WHICH scopes each agent can ever hold; the
// jurisdiction table decides HOW MUCH each member may order. Both are injected into the
// reused mint — no parent registry is touched.
//
// Separation of duties is MECHANICAL here, not a matter of policy or prompt:
//   - a Member/Senior Member holds order.* and may issue, up to its cap;
//   - the Reviewer holds `review` (+ order.read to see the order) and NO order.issue, so it
//     cannot issue an order however it is prompted — the grant simply does not exist.

import { scopeSet } from "@auth/token/scope.ts";
import type { Claims } from "@auth/token/jwt.ts";
import type { Client, ClientRegistry } from "@auth/mint/types.ts";

const client = (
  id: string,
  secret: string,
  allowed: string[],
  audiences: string[],
): Client => ({
  id,
  secret,
  allowedScopes: scopeSet(allowed),
  audiences: scopeSet(audiences),
});

export const VCAT_REGISTRY: ClientRegistry = {
  "agent:registrar-rt": client(
    "agent:registrar-rt",
    "registrar-rt-secret",
    ["order.read"], // intake only: may read, never issue (no order.issue to be granted)
    ["tribunal"],
  ),
  "agent:member-rt": client(
    "agent:member-rt",
    "member-rt-secret",
    ["order.read", "order.issue"],
    ["tribunal"],
  ),
  "agent:senior-rt": client(
    "agent:senior-rt",
    "senior-rt-secret",
    ["order.read", "order.issue"],
    ["tribunal"],
  ),
  "agent:reviewer-rt": client(
    "agent:reviewer-rt",
    "reviewer-rt-secret",
    ["order.read", "review"], // deliberately NO order.issue — reviewer cannot order
    ["tribunal"],
  ),
};

/** Each member's monetary jurisdiction, in whole dollars — the cap bound into its token.
 *  A Senior Member's ceiling is far higher (that is what escalation reaches). The Reviewer
 *  has no entry: it never issues, so it needs no cap (and fail-closed would refuse it). */
export const JURISDICTION: Readonly<Record<string, number>> = {
  "agent:member-rt": 50_000,
  "agent:senior-rt": 500_000,
};

/** The capFor hook the mint injects (MintDeps.capFor): stamp the acting subject's
 *  jurisdiction into the token it is issued. Absent for any subject not in the table. */
export function capFor(claims: Claims): number | undefined {
  return JURISDICTION[claims.sub];
}
