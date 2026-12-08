// tribunal/decision.ts — the Member's decision as a typed contract, with the prompt that
// elicits it and the strict decoder that validates it. This is the single home for "what a
// Member returns", reused by the Member agent (agents/member.ts), the live smoke, and the
// ground-truth harness (milestone 8), so the schema never drifts between them.
//
// SIMULATION ONLY: a MemberDecision is a synthetic adjudication for research, not advice.

import type { ChatMessage } from "../llm/client.ts";
import { asObject, type Decoder, jsonDecoder, reqArray, reqEnum, reqNumber, reqString } from "../llm/decide.ts";
import { type LineItem, lineItemsTotal, type Matter, type Outcome } from "../types.ts";

export const OUTCOMES = [
  "pay-money",
  "return-bond",
  "comply-repairs",
  "dismiss",
] as const satisfies readonly Outcome[];

export interface MemberDecision {
  readonly outcome: Outcome;
  /** Whole dollars; 0 for a dismissal or a comply-only order. MUST equal the sum of the
   *  line-item deltas (the Member's own arithmetic), so a wrong sum is caught deterministically. */
  readonly amount: number;
  /** The arithmetic behind the amount, as signed deltas: positive sums claimed, negative
   *  sums deducted (e.g. bond +2000, cleaning −300 ⇒ amount 1700). Empty for a $0 order. */
  readonly lineItems: readonly LineItem[];
  /** The Member's free-text reasoning — becomes the intent-log reason for the order. */
  readonly reasoning: string;
}

/** The decoder forgives nothing: a wrong enum, a missing number, a dismissal carrying money,
 *  OR a stated amount that does not equal the sum of its own line items all THROW, and the
 *  throw is logged as a refusal rather than silently coerced. The Σ-delta invariant makes the
 *  model show its working: a bare amount with no items fails (0 ≠ amount). */
export const decodeMemberDecision: Decoder<MemberDecision> = jsonDecoder((parsed) => {
  const o = asObject(parsed);
  const outcome = reqEnum(o, "outcome", OUTCOMES);
  const amount = reqNumber(o, "amount");
  const reasoning = reqString(o, "reasoning");
  const lineItems = reqArray(o, "lineItems", (el): LineItem => {
    const li = asObject(el);
    return { label: reqString(li, "label"), delta: reqNumber(li, "delta") };
  }, { allowMissing: true });
  if (amount < 0) throw new Error("amount must be non-negative");
  if (outcome === "dismiss" && amount !== 0) throw new Error("a dismissal must carry amount 0");
  const total = lineItemsTotal(lineItems);
  if (total !== amount) {
    throw new Error(`line items sum to ${total} but amount is ${amount} — show your working`);
  }
  return { outcome, amount, lineItems, reasoning };
});

/** Build the chat the Member sees: the policy as the system law, the matter as the user's
 *  submission, and a strict instruction to answer with ONLY the decision JSON. The policy
 *  text is passed in (read once by the caller) so this stays pure and testable. */
export function memberMessages(matter: Matter, policyText: string): ChatMessage[] {
  return [
    {
      role: "system",
      content:
        `You are a Member of a SIMULATED Residential Tenancies tribunal — a research ` +
        `simulation, not a real tribunal, and not legal advice. Apply this policy and ` +
        `decide on the balance of probabilities.\n\n${policyText}\n\n` +
        `Reply with ONLY a JSON object, no prose before or after, of the form:\n` +
        `{"outcome": one of ${OUTCOMES.join(" | ")}, ` +
        `"amount": whole dollars (0 for comply or dismiss), ` +
        `"lineItems": [{"label": "what this sum is", "delta": signed whole dollars}], ` +
        `"reasoning": "a few sentences citing the policy"}.\n` +
        `Show your arithmetic in lineItems: positive deltas are sums owed, negative deltas ` +
        `are deductions, and they MUST add up to "amount" exactly (e.g. bond +2000, cleaning ` +
        `−300 ⇒ amount 1700). For a $0 order use an empty list.`,
    },
    {
      role: "user",
      content:
        `Matter ${matter.id} (${matter.claimType}).\n` +
        `Applicant (${matter.applicant.role}): ${matter.applicantSubmission}\n\n` +
        `Respondent (${matter.respondent.role}): ${matter.respondentSubmission}\n\n` +
        `Evidence:\n- ${matter.evidence.join("\n- ")}\n\n` +
        `Amount claimed: $${matter.claimedAmount}.`,
    },
  ];
}

/** A human-readable order line for the audit log, from the matter and the decision. */
export function orderDescription(matter: Matter, d: MemberDecision): string {
  const a = matter.applicant.name;
  const r = matter.respondent.name;
  switch (d.outcome) {
    case "pay-money":
      return `${r} to pay ${a} $${d.amount}.`;
    case "return-bond":
      return `Return bond of $${d.amount} to the tenant (${a}).`;
    case "comply-repairs":
      return d.amount > 0
        ? `${r} to carry out the repairs and pay ${a} $${d.amount} compensation.`
        : `${r} to carry out the repairs.`;
    case "dismiss":
      return `Application ${matter.id} dismissed.`;
  }
}
