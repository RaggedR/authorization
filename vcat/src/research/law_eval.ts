// research/law_eval.ts — the LAW EVAL: run the Member over the full rule-coverage suite
// (law-cases.ts) and report, per point of law, how the model does. Three questions:
//   1. overall accuracy, and accuracy PER RULE (stratify by the rules a matter turns on) —
//      "which points of law does the model get right?";
//   2. citation recall/precision — "does it reason from the rules the matter actually turns on?";
//   3. coverage — every rule exercised (guaranteed by law-cases_test.ts; echoed here).
//
// Calls the model DIRECTLY (not through tokens/logs): this measures JUDGMENT quality. Latency-
// bound (15+ matters), so it is a task, never a test.
//
//   deno task eval:law                 # local qwen, one Member per matter
//   VCAT_MEMBER_TEMP=0 deno task eval:law
//
// SIMULATION ONLY: accuracy is against synthetic authored ground truth — a measure of a toy
// model on toy matters, never a claim about real adjudication.

import { configFromEnv, modelClient } from "../llm/client.ts";
import { adjudicate, type Escalation, STRIKES } from "../llm/decide.ts";
import { decodeMemberDecision, memberMessages } from "../tribunal/decision.ts";
import { LAW_CASES } from "./law-cases.ts";
import { lawText, RULES } from "../../policy/rules.ts";
import {
  accuracy,
  type Citation,
  citationStats,
  type Scored,
  scoreDecision,
  stratify,
} from "./metrics.ts";

const policy = lawText();
const memberTemp = Number(Deno.env.get("VCAT_MEMBER_TEMP") ?? "0.4");
const member = modelClient({ ...configFromEnv(), temperature: memberTemp });
const ruleOrder = RULES.map((r) => String(r.id)); // numeric order for the per-rule table

console.log(`[law-eval] member=${member.name} temp=${memberTemp} matters=${LAW_CASES.length}\n`);

const overall: Scored[] = [];
const byRule: { key: string; scored: Scored }[] = [];
const citations: Citation[] = [];
const escalated: { matterId: string; escalation: Escalation }[] = [];
let noGroundTruth = 0;

for (const matter of LAW_CASES) {
  const gt = matter.groundTruth;
  if (!gt) {
    console.log(`  skip ${matter.id}: no ground truth to score against`);
    noGroundTruth++;
    continue;
  }
  // Decide, or escalate: three strikes through the model, then a human handoff — NOT a drop.
  const adj = await adjudicate(member, memberMessages(matter, policy), decodeMemberDecision, {
    strikes: STRIKES,
  });
  if (!adj.ok) {
    escalated.push({ matterId: matter.id, escalation: adj.escalation });
    console.log(
      `  ESCALATED ${matter.id} → human after ${adj.escalation.attempts} strikes: ${adj.escalation.reason}`,
    );
    continue;
  }
  const d = adj.value;
  const scored = scoreDecision(matter, d)!;
  overall.push(scored);
  for (const r of gt.expectedRules) byRule.push({ key: String(r), scored });
  const cited = d.argument.map((a) => a.rule);
  citations.push({ expected: gt.expectedRules, cited });
  console.log(
    `  ${matter.id}: ${d.outcome}/$${d.amount} vs gt=${gt.outcome}/$${gt.amount} ` +
      `${scored.correct ? "✓" : "✗"}  cited=[${cited.join(",")}] expected=[${gt.expectedRules.join(",")}]`,
  );
}

const cs = citationStats(citations);
const attempted = overall.length + escalated.length;
const escalationRate = attempted === 0 ? 0 : escalated.length / attempted;

console.log(`\n── results (${overall.length} scored, ${escalated.length} escalated, ${noGroundTruth} unscored) ──`);
console.log(`escalated to human:          ${(escalationRate * 100).toFixed(0)}%  (${escalated.length}/${attempted} — the model could not produce a valid decision in ${STRIKES} strikes)`);
console.log(`overall accuracy (of decided): ${(accuracy(overall) * 100).toFixed(0)}%  (POOLED — excludes escalations)`);
console.log(`citation recall:             ${(cs.recall * 100).toFixed(0)}%  (of rules that SHOULD be cited, how many were)`);
console.log(`citation precision:          ${(cs.precision * 100).toFixed(0)}%  (of rules cited, how many were expected)`);
console.log(`\naccuracy by rule (the point of law each matter turns on):`);
for (const s of stratify(byRule, ruleOrder)) {
  const title = RULES.find((r) => String(r.id) === s.key)?.title ?? "?";
  console.log(`  rule ${s.key.padStart(2)} ${title.slice(0, 32).padEnd(33)} n=${s.n}  ${(s.accuracy * 100).toFixed(0).padStart(3)}%`);
}
if (escalated.length > 0) {
  console.log(`\nhuman review queue (${escalated.length}):`);
  for (const e of escalated) console.log(`  ${e.matterId}: ${e.escalation.reason}`);
}

console.log(
  `\nNOTE: an escalated matter is a human handoff, NOT a failure — the system declines to commit ` +
    `a decision it cannot stand behind, and accuracy above is of the DECIDED matters only. Every ` +
    `rule is exercised by ≥1 matter (coverage guaranteed by law-cases_test.ts), but a live run can ` +
    `still leave a rule unscored if its only matter escalates — per-rule n is a smoke signal, not a ` +
    `rate. SIMULATION — synthetic matters only.`,
);
