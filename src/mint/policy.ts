// policy.ts — the third ceiling. Where the registry is a static provisioning floor,
// policy is the DYNAMIC ceiling: it may clip a scope based on the request context.
//
// PLAN.md says start trivial, then add ONE rule to show the shape. The shape is:
// policy returns the subset of `requested` it is willing to permit right now. Here the
// single rule is a transfer limit — `ledger.transfer` is permitted only when the
// context carries an amount within LEDGER_TRANSFER_LIMIT. Everything else passes
// through untouched. The clock and amount arrive in `ctx` (injected), so the decision
// is a pure function of its inputs and the demo replays identically.

import { scopeSet, type ScopeSet } from "../token/scope.ts";
import type { Client, PolicyContext } from "./types.ts";

/** The dynamic rule's one constant: the largest transfer a single token may authorize.
 *  A request for `ledger.transfer` to move more than this is clipped by policy — the
 *  token is still issued, just without the transfer scope. */
export const LEDGER_TRANSFER_LIMIT = 1000;

/** The toy policy. Permits everything requested EXCEPT `ledger.transfer` above the
 *  limit (or with no amount in context, which is treated as "amount unknown ⇒ deny").
 *  Returns the permitted ceiling; the mint meets it with the other two. */
export function policy(_client: Client, requested: ScopeSet, ctx: PolicyContext): ScopeSet {
  const wantsTransfer = requested.includes("ledger.transfer");
  if (!wantsTransfer) return requested; // trivial for every non-transfer request

  const amount = ctx.amount;
  const withinLimit = typeof amount === "number" && amount <= LEDGER_TRANSFER_LIMIT;
  if (withinLimit) return requested; // permit the transfer scope

  // Clip ONLY ledger.transfer; everything else the client asked for still passes.
  return scopeSet(requested.filter((s) => s !== "ledger.transfer"));
}
