// tribunal/world.ts — the tribunal resource service's state, as plain data with pure
// reducers. This mirrors the authorization toy's ledger slice (@auth/services/world.ts),
// but tribunal is its OWN resource server: it reuses the mint's primitives (scope, JWT,
// gates, logs, offline `authorize`) while owning its domain here, so the authorization
// server itself stays the pristine three-service demo it documents itself to be.
//
// SIMULATION ONLY. An Order recorded here is a synthetic tribunal order in a research
// simulation — never a real legal determination (see policy/residential-tenancies.md).
//
// Gold-demo house style: no clock, no randomness, no I/O. The id, the correlation id, and
// the money amount are minted by the caller and passed in; this file is pure.

import type { DomainGate } from "@auth/services/world.ts";
import { type LineItem, lineItemsTotal, type Outcome } from "../types.ts";

/** A binding order a Member issues on a matter. `member` is the acting token's subject;
 *  `amount` is in whole dollars (0 for a comply-only order or a dismissal). The order
 *  names the matter it decides and the outcome it reaches, so the audit is self-describing. */
export interface Order {
  readonly id: string;
  readonly matterId: string;
  readonly member: string;
  readonly outcome: Outcome;
  readonly amount: number;
  /** The Member's arithmetic behind the amount; the committed order carries its own working. */
  readonly lineItems: readonly LineItem[];
  /** When the order was made — stamped by the service clock (the determinism seam), NEVER
   *  supplied by the agent. An environmental fact, like the audit-log timestamp. */
  readonly date: string;
  readonly description: string;
}

/** A reviewer's verdict on an order (milestone 6). The COMMITTED record carries only the
 *  verdict — uphold or remit — never the reasoning: the reasoning is WHY and lives in the
 *  intent-log (Layer 2), exactly as a Member's order reason does. */
export type Verdict = "uphold" | "remit";
export interface ReviewVerdict {
  readonly id: string;
  readonly orderId: string;
  readonly reviewer: string;
  readonly verdict: Verdict;
}

/** The tribunal's whole world: orders issued and reviews recorded, append-only in effect. */
export interface TribunalState {
  readonly orders: readonly Order[];
  readonly reviews: readonly ReviewVerdict[];
}

export function seedTribunal(): TribunalState {
  return { orders: [], reviews: [] };
}

// ── effects + the reducer (the writeback) ─────────────────────────────
export interface IssueOrderEffect {
  readonly tag: "order.issue";
  readonly order: Order;
}
export interface RecordReviewEffect {
  readonly tag: "review.record";
  readonly review: ReviewVerdict;
}
export type TribunalEffect = IssueOrderEffect | RecordReviewEffect;

export function applyEffect(state: TribunalState, effect: TribunalEffect): TribunalState {
  switch (effect.tag) {
    case "order.issue":
      return { ...state, orders: [...state.orders, effect.order] };
    case "review.record":
      return { ...state, reviews: [...state.reviews, effect.review] };
  }
}

// ── the domain gate: an order must be WELL-FORMED ─────────────────────
// This is the tribunal's analogue of ledger's `transferGate`. It checks *feasibility* —
// is this a well-formed order? — NOT *authority*. Authority (does the token permit an
// order at all, and is the amount within the token's cap?) is the authorization layer's
// job: `authorize` in the CLI, and the token-cap check added in milestone 3. Keeping the
// two apart is the whole lesson: a token MAY let a Member order, and the order must still
// be coherent — neither implies the other.
const VALID_OUTCOMES: ReadonlySet<Outcome> = new Set([
  "pay-money",
  "return-bond",
  "comply-repairs",
  "dismiss",
]);

/** The draft order the service hands the gate. `date` is stamped by the service clock (never
 *  the agent); `matterId` and `lineItems` come from the agent and are validated here. */
export interface OrderDraft {
  readonly id: string;
  readonly matterId: string;
  readonly member: string;
  readonly outcome: string;
  readonly amount: number;
  readonly lineItems: readonly LineItem[];
  readonly date: string;
  readonly description: string;
}

export function orderGate(
  validMatterIds: ReadonlySet<string>,
  draft: OrderDraft,
): DomainGate<IssueOrderEffect> {
  const { matterId, outcome, amount, lineItems } = draft;
  // Referential integrity: an order may only decide a matter actually on file. This is the
  // "complaint-number" check — the service trusts the matter record, not the agent's string.
  if (!validMatterIds.has(matterId)) {
    return { ok: false, reason: `no such matter on file: ${JSON.stringify(matterId)}` };
  }
  if (!VALID_OUTCOMES.has(outcome as Outcome)) {
    return { ok: false, reason: `unknown outcome: ${JSON.stringify(outcome)}` };
  }
  if (!Number.isFinite(amount) || amount < 0) {
    return { ok: false, reason: `order --amount must be a non-negative number, got ${amount}` };
  }
  if (draft.description.trim() === "") {
    return { ok: false, reason: "order needs a non-empty --description" };
  }
  // The same invariant the seed set taught us: only a dismissal is necessarily zero-money.
  if (outcome === "dismiss" && amount !== 0) {
    return { ok: false, reason: `a dismissal must carry amount 0, got ${amount}` };
  }
  // Arithmetic integrity: the amount must equal the Member's own line-item sum — the slip the
  // eval found (right outcome, wrong sum) refused deterministically, with no answer key.
  const total = lineItemsTotal(lineItems);
  if (total !== amount) {
    return { ok: false, reason: `line items sum to ${total} but amount is ${amount}` };
  }
  return {
    ok: true,
    effect: {
      tag: "order.issue",
      order: {
        id: draft.id,
        matterId,
        member: draft.member,
        outcome: outcome as Outcome,
        amount,
        lineItems,
        date: draft.date,
        description: draft.description,
      },
    },
  };
}

const VALID_VERDICTS: ReadonlySet<Verdict> = new Set(["uphold", "remit"]);

/** A review's feasibility gate: the verdict must be well-formed AND must reference an order
 *  that actually exists (a reviewer cannot review a phantom order). Authority — that the
 *  token carries `review` — is the CLI's `authorize` check, kept separate as ever. */
export function reviewGate(
  orders: readonly Order[],
  id: string,
  orderId: string,
  reviewer: string,
  verdict: string,
): DomainGate<RecordReviewEffect> {
  if (!VALID_VERDICTS.has(verdict as Verdict)) {
    return { ok: false, reason: `unknown verdict: ${JSON.stringify(verdict)} (uphold | remit)` };
  }
  if (!orders.some((o) => o.id === orderId)) {
    return { ok: false, reason: `no such order to review: ${orderId}` };
  }
  return {
    ok: true,
    effect: { tag: "review.record", review: { id, orderId, reviewer, verdict: verdict as Verdict } },
  };
}
