// llm/smoke.ts — a LIVE end-to-end check of the model seam, run out of band (never in the
// deterministic test sweep). It asks the configured backend (default: local qwen2.5:14b
// over the tunnel) to adjudicate one real seed matter under the real policy, and prints the
// decoded, schema-valid decision. Proof that the oracle-behind-a-decoder pipe works against
// an actual model.
//
//   deno task smoke            # M-0001 (a bond dispute)
//   deno task smoke M-0003     # pick a matter
//
// SIMULATION ONLY: the model's output is a synthetic decision for research, not legal advice.

import { type ChatMessage, configFromEnv, modelClient } from "./client.ts";
import { asObject, decide, jsonDecoder, reqEnum, reqNumber, reqString } from "./decide.ts";
import { matterById } from "../matters.ts";

const OUTCOMES = ["pay-money", "return-bond", "comply-repairs", "dismiss"] as const;
type Decision = { outcome: (typeof OUTCOMES)[number]; amount: number; reasoning: string };

const decodeDecision = jsonDecoder<Decision>((p) => {
  const o = asObject(p);
  return {
    outcome: reqEnum(o, "outcome", OUTCOMES),
    amount: reqNumber(o, "amount"),
    reasoning: reqString(o, "reasoning"),
  };
});

const policy = Deno.readTextFileSync(
  new URL("../../policy/residential-tenancies.md", import.meta.url),
);

const matter = matterById(Deno.args[0] ?? "M-0001");

const system: ChatMessage = {
  role: "system",
  content:
    `You are a Member of a SIMULATED Residential Tenancies tribunal (a research simulation, ` +
    `not a real tribunal). Apply this policy and decide on the balance of probabilities.\n\n` +
    `${policy}\n\n` +
    `Reply with ONLY a JSON object, no prose, of the form:\n` +
    `{"outcome": one of ${OUTCOMES.join(" | ")}, "amount": whole dollars (0 for comply/dismiss), ` +
    `"reasoning": "a few sentences citing the policy"}.`,
};

const user: ChatMessage = {
  role: "user",
  content:
    `Matter ${matter.id} (${matter.claimType}).\n` +
    `Applicant (${matter.applicant.role}): ${matter.applicantSubmission}\n\n` +
    `Respondent (${matter.respondent.role}): ${matter.respondentSubmission}\n\n` +
    `Evidence:\n- ${matter.evidence.join("\n- ")}\n\n` +
    `Amount claimed: $${matter.claimedAmount}.`,
};

const client = modelClient(configFromEnv());
console.log(`[smoke] model=${client.name} matter=${matter.id} (${matter.claimType})`);

const r = await decide(client, [system, user], decodeDecision, { retries: 2 });
console.log("\ndecision:");
console.log(JSON.stringify(r.value, null, 2));
console.log(`\n(attempts=${r.attempts})`);
if (matter.groundTruth) {
  console.log(`ground truth: ${matter.groundTruth.outcome} $${matter.groundTruth.amount}`);
  console.log(`  rationale: ${matter.groundTruth.rationale}`);
}
