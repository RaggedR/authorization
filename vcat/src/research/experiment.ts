// research/experiment.ts — the LIVE ground-truth sweep (run out of band, like smoke.ts;
// never in the deterministic test sweep). It measures three things on the seed matters:
//   1. accuracy — one Member vs authored ground truth;
//   2. panel correlated failure — N Members on each matter, how often they ALL miss together
//      vs an independence baseline;
//   3. review lift — does a Reviewer catch the Member's wrong orders?
//
// It calls the model DIRECTLY (not through tokens/logs): this measures JUDGMENT quality,
// which is orthogonal to the authorization layer the demo exercises. Latency-bound — dozens
// of 14B calls — so it is a task, not a test.
//
//   deno task experiment                      # panel of 3, local qwen for all roles
//   VCAT_PANEL=5 deno task experiment          # bigger panel
//   VCAT_REVIEWER_BASE_URL=... VCAT_REVIEWER_MODEL=... deno task experiment   # cross-model review
//
// SIMULATION ONLY: accuracy is against synthetic ground truth — a measure of a toy model on
// toy matters, never a claim about real adjudication.

import { configFromEnv, modelClient } from "../llm/client.ts";
import { decide } from "../llm/decide.ts";
import { decodeMemberDecision, memberMessages, orderDescription } from "../tribunal/decision.ts";
import { decodeReview, reviewerMessages } from "../agents/member.ts";
import { MATTERS } from "../matters.ts";
import type { Order } from "../tribunal/world.ts";
import {
  accuracy,
  amountBand,
  AMOUNT_BANDS,
  panelStats,
  type PanelCell,
  reviewLift,
  type ReviewOutcome,
  type Scored,
  scoreDecision,
  type Stratum,
  stratify,
} from "./metrics.ts";

const policy = Deno.readTextFileSync(
  new URL("../../policy/residential-tenancies.md", import.meta.url),
);

const panelSize = Number(Deno.env.get("VCAT_PANEL") ?? "3");
const memberTemp = Number(Deno.env.get("VCAT_MEMBER_TEMP") ?? "0.7"); // >0 so the panel varies

// The Member panel (one backend, temperature for variation) and the Reviewer (its OWN env
// seam, so it can be a DIFFERENT model — the only way the lift number means anything).
const memberModel = modelClient({ ...configFromEnv(), temperature: memberTemp });
const reviewerModel = modelClient(configFromEnv("VCAT_REVIEWER"));
const selfReview = reviewerModel.name === memberModel.name;

console.log(`[experiment] members=${memberModel.name} temp=${memberTemp} panel=${panelSize}`);
console.log(`[experiment] reviewer=${reviewerModel.name}${selfReview ? " (SELF-REVIEW)" : ""}\n`);

const cells: PanelCell[] = [];
const accuracyScores: Scored[] = [];
// The SAME member-0 scores, each tagged with a stratum key, so the pooled accuracy above can
// be broken down by claim type and by the stakes of the correct answer (see metrics.stratify).
const byClaimType: { key: string; scored: Scored }[] = [];
const byAmountBand: { key: string; scored: Scored }[] = [];
const reviewOutcomes: ReviewOutcome[] = [];
let dropped = 0;

for (const matter of MATTERS) {
  if (!matter.groundTruth) {
    console.log(`  DROPPED ${matter.id}: no ground truth to score against`);
    dropped++;
    continue;
  }
  try {
    // A panel of N independent Member decisions.
    const correct: boolean[] = [];
    let first;
    for (let i = 0; i < panelSize; i++) {
      const { value } = await decide(memberModel, memberMessages(matter, policy), decodeMemberDecision, { retries: 2 });
      const scored = scoreDecision(matter, value)!;
      correct.push(scored.correct);
      if (i === 0) first = { decision: value, scored };
    }
    cells.push({ matterId: matter.id, correct });
    accuracyScores.push(first!.scored);
    byClaimType.push({ key: matter.claimType, scored: first!.scored });
    byAmountBand.push({ key: amountBand(matter.groundTruth.amount), scored: first!.scored });

    // Review the first member's order (does a second model catch a wrong one?).
    const d = first!.decision;
    const order: Order = {
      id: `O-${matter.id}`,
      matterId: matter.id,
      member: "agent:member-rt",
      outcome: d.outcome,
      amount: d.amount,
      lineItems: d.lineItems,
      date: new Date().toISOString(),
      description: orderDescription(matter, d),
    };
    const { value: review } = await decide(reviewerModel, reviewerMessages(matter, order, policy), decodeReview, { retries: 2 });
    reviewOutcomes.push({
      matterId: matter.id,
      memberCorrect: first!.scored.correct,
      remitted: review.verdict === "remit",
    });

    const gt = matter.groundTruth;
    console.log(
      `  ${matter.id}: panel correct=[${correct.map((c) => (c ? "✓" : "✗")).join("")}] ` +
        `member0=${d.outcome}/$${d.amount} vs gt=${gt.outcome}/$${gt.amount} ` +
        `review=${review.verdict}`,
    );
  } catch (e) {
    console.log(`  DROPPED ${matter.id}: ${e instanceof Error ? e.message : e}`);
    dropped++;
  }
}

const ps = panelStats(cells);
const lift = reviewLift(reviewOutcomes);

const printStrata = (label: string, strata: readonly Stratum[]) => {
  console.log(`accuracy by ${label}:`);
  for (const s of strata) {
    console.log(
      `  ${s.key.padEnd(16)} n=${s.n}  ${(s.accuracy * 100).toFixed(0).padStart(3)}%  (${s.correct}/${s.n})`,
    );
  }
};

console.log(`\n── results (${cells.length} matters scored, ${dropped} dropped) ──`);
console.log(`accuracy (one member):        ${(accuracy(accuracyScores) * 100).toFixed(0)}%  (POOLED — the breakdown below is the honest view)`);
printStrata("claim type", stratify(byClaimType));
printStrata("amount band", stratify(byAmountBand, AMOUNT_BANDS));
console.log(`panel per-member miss rate:   ${(ps.perMemberMissRate * 100).toFixed(0)}%`);
console.log(`panel JOINT-miss rate:        ${(ps.jointMissRate * 100).toFixed(0)}%  (all ${ps.panelSize} wrong together)`);
console.log(`  independence baseline:      ${(ps.independenceBaseline * 100).toFixed(0)}%  (if misses were independent)`);
console.log(`  excess correlation:         ${(ps.excessCorrelation * 100).toFixed(0)} points  (>0 ⇒ shared blind spots)`);
console.log(`review recall on wrong orders:${(lift.recall * 100).toFixed(0)}%  (${lift.caught}/${lift.wrongOrders} caught)`);
console.log(`review false-remits:          ${lift.falseRemits}/${lift.rightOrders} correct orders wrongly remitted`);
console.log(
  `\nNOTE: ${selfReview ? "SELF-REVIEW (same model) — expect weak recall BY CONSTRUCTION; " : ""}` +
    `panel stats are POOLED, not stratified (small toy set). SIMULATION — synthetic matters only.`,
);
