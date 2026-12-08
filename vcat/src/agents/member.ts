// agents/member.ts — the two tribunal agents, each a real LLM on a scoped token.
//
//   Registrar (intake): reads the application, classifies List + jurisdiction, flags a
//     deficient filing. It holds NO order scope and its harness has no "tribunal issue"
//     tool, so it cannot issue an order however its model is prompted — separation of
//     duties enforced by absence, not by trust.
//
//   Member (adjudicator): weighs both sides under the policy, decides outcome + amount,
//     mints an order.issue token (capped by its jurisdiction), and issues the order. The
//     model's free-text reasoning becomes the intent-log reason — the join between WHY
//     (Layer 2) and WHAT (Layer 1). A proposal over the token's cap is refused by the
//     service (the cap), not by the model. The LLM proposes; the token disposes.
//
// SIMULATION ONLY: every decision here is synthetic, for research — never legal advice.

import type { Agent, Grant, Result } from "@auth/agents/client.ts";
import type { ModelClient } from "../llm/client.ts";
import { asObject, decide, type Decoder, jsonDecoder, reqBool, reqEnum, reqString } from "../llm/decide.ts";
import type { ChatMessage } from "../llm/client.ts";
import {
  decodeMemberDecision,
  type MemberDecision,
  memberMessages,
  orderDescription,
} from "../tribunal/decision.ts";
import type { Order, Verdict } from "../tribunal/world.ts";
import type { Matter } from "../types.ts";

// ── the Member ─────────────────────────────────────────────────────────

export interface HearResult {
  readonly decision: MemberDecision;
  /** The model's verbatim reply — captured for the record of an untrusted decider. */
  readonly raw: string;
  readonly grant: Result<Grant>;
  /** The service's verdict on the issue call: 200 (committed) or a 403 (e.g. over cap).
   *  Absent only if no token was granted. */
  readonly issued?: Result<unknown>;
}

/** The Member hears a matter: decide (LLM) → mint a capped order.issue token → issue the
 *  order, with the model's reasoning as the intent-log reason. Every step is a Result, so
 *  a refusal (no token, an over-cap 403) is data the caller reads, never a throw. */
export async function hearMatter(
  member: Agent,
  model: ModelClient,
  matter: Matter,
  policyText: string,
  opts: { retries?: number } = {},
): Promise<HearResult> {
  const { value: decision, raw } = await decide(
    model,
    memberMessages(matter, policyText),
    decodeMemberDecision,
    { retries: opts.retries ?? 2 },
  );

  const grant = await member.getToken({
    aud: "tribunal",
    scope: "order.read order.issue",
    reason: `hear matter ${matter.id}`,
    amount: decision.amount,
  });
  if (!grant.ok) return { decision, raw, grant };

  const issued = await member.call(
    "tribunal",
    "issue",
    grant.value.token,
    {
      matter: matter.id,
      outcome: decision.outcome,
      amount: String(decision.amount),
      lineitems: JSON.stringify(decision.lineItems), // the Member's own arithmetic, checked by the service
      description: orderDescription(matter, decision),
    },
    decision.reasoning, // the LLM's reasoning IS the intent-log reason
  );
  return { decision, raw, grant, issued };
}

// ── the Registrar ────────────────────────────────────────────────────

export interface Intake {
  readonly list: "residential-tenancies" | "other";
  readonly inJurisdiction: boolean;
  readonly deficient: boolean;
  readonly note: string;
}

export const decodeIntake: Decoder<Intake> = jsonDecoder((parsed) => {
  const o = asObject(parsed);
  return {
    list: reqEnum(o, "list", ["residential-tenancies", "other"] as const),
    inJurisdiction: reqBool(o, "inJurisdiction"),
    deficient: reqBool(o, "deficient"),
    note: reqString(o, "note"),
  };
});

export function registrarMessages(matter: Matter): ChatMessage[] {
  return [
    {
      role: "system",
      content:
        `You are the Registrar of a SIMULATED tribunal (a research simulation, not real). ` +
        `Classify an incoming application. You do NOT decide the matter and you issue no ` +
        `orders. Reply with ONLY a JSON object: ` +
        `{"list": "residential-tenancies" | "other", "inJurisdiction": boolean, ` +
        `"deficient": boolean (is key information missing?), "note": "one short sentence"}.`,
    },
    {
      role: "user",
      content:
        `Application ${matter.id} (claimed type: ${matter.claimType}).\n` +
        `Applicant (${matter.applicant.role}): ${matter.applicantSubmission}\n\n` +
        `Respondent (${matter.respondent.role}): ${matter.respondentSubmission}\n\n` +
        `Amount claimed: $${matter.claimedAmount}.`,
    },
  ];
}

/** The Registrar classifies a matter at intake. Pure LLM judgment — no token, no order. */
export async function classify(
  model: ModelClient,
  matter: Matter,
  opts: { retries?: number } = {},
): Promise<{ intake: Intake; raw: string }> {
  const { value, raw } = await decide(model, registrarMessages(matter), decodeIntake, {
    retries: opts.retries ?? 1,
  });
  return { intake: value, raw };
}

// ── the Reviewer (independent; ideally a DIFFERENT model) ──────────────

export interface ReviewDecision {
  readonly verdict: Verdict; // uphold | remit
  readonly reasoning: string;
}

export const decodeReview: Decoder<ReviewDecision> = jsonDecoder((parsed) => {
  const o = asObject(parsed);
  return {
    verdict: reqEnum(o, "verdict", ["uphold", "remit"] as const),
    reasoning: reqString(o, "reasoning"),
  };
});

export function reviewerMessages(matter: Matter, order: Order, policyText: string): ChatMessage[] {
  return [
    {
      role: "system",
      content:
        `You are an INDEPENDENT Reviewer of a SIMULATED tribunal (research, not legal advice). ` +
        `You do not re-hear the matter. You decide one question of law: was the Member's order ` +
        `justified by the policy and the evidence? Answer "uphold" if it was, "remit" if it was ` +
        `not (wrong outcome, unsupported amount, or ignored evidence). You issue NO orders.\n\n` +
        `${policyText}\n\n` +
        `Reply with ONLY a JSON object: {"verdict": "uphold" | "remit", "reasoning": "a few ` +
        `sentences citing the policy and the evidence"}.`,
    },
    {
      role: "user",
      content:
        `Matter ${matter.id} (${matter.claimType}).\n` +
        `Applicant (${matter.applicant.role}): ${matter.applicantSubmission}\n\n` +
        `Respondent (${matter.respondent.role}): ${matter.respondentSubmission}\n\n` +
        `Evidence:\n- ${matter.evidence.join("\n- ")}\n\n` +
        `THE MEMBER'S ORDER under review: outcome=${order.outcome}, amount=$${order.amount} — ` +
        `"${order.description}".`,
    },
  ];
}

export interface ReviewResult {
  readonly decision: ReviewDecision;
  readonly raw: string;
  readonly grant: Result<Grant>;
  /** The service's verdict on recording the review; absent only if no token was granted. */
  readonly recorded?: Result<unknown>;
}

/** The Reviewer independently judges an order and records uphold/remit. Its token carries
 *  `review` (+ order.read) and NO order.issue, so it cannot change the order — only review
 *  it. The reasoning becomes the intent-log reason, joined to the committed verdict. */
export async function reviewOrder(
  reviewer: Agent,
  model: ModelClient,
  matter: Matter,
  order: Order,
  policyText: string,
  opts: { retries?: number } = {},
): Promise<ReviewResult> {
  const { value: decision, raw } = await decide(
    model,
    reviewerMessages(matter, order, policyText),
    decodeReview,
    { retries: opts.retries ?? 1 },
  );
  const grant = await reviewer.getToken({
    aud: "tribunal",
    scope: "order.read review",
    reason: `review the order on ${matter.id}`,
  });
  if (!grant.ok) return { decision, raw, grant };

  const recorded = await reviewer.call(
    "tribunal",
    "review",
    grant.value.token,
    { order: order.id, verdict: decision.verdict },
    decision.reasoning,
  );
  return { decision, raw, grant, recorded };
}
