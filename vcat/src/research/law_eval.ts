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
import { decide } from "../llm/decide.ts";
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
let dropped = 0;

for (const matter of LAW_CASES) {
  const gt = matter.groundTruth;
  if (!gt) {
    console.log(`  DROPPED ${matter.id}: no ground truth`);
    dropped++;
    continue;
  }
  try {
    const { value: d } = await decide(member, memberMessages(matter, policy), decodeMemberDecision, {
      retries: 2,
    });
    const scored = scoreDecision(matter, d)!;
    overall.push(scored);
    for (const r of gt.expectedRules) byRule.push({ key: String(r), scored });
    const cited = d.argument.map((a) => a.rule);
    citations.push({ expected: gt.expectedRules, cited });
    console.log(
      `  ${matter.id}: ${d.outcome}/$${d.amount} vs gt=${gt.outcome}/$${gt.amount} ` +
        `${scored.correct ? "✓" : "✗"}  cited=[${cited.join(",")}] expected=[${gt.expectedRules.join(",")}]`,
    );
  } catch (e) {
    console.log(`  DROPPED ${matter.id}: ${e instanceof Error ? e.message : e}`);
    dropped++;
  }
}

const cs = citationStats(citations);

console.log(`\n── results (${overall.length} scored, ${dropped} dropped) ──`);
console.log(`overall accuracy:            ${(accuracy(overall) * 100).toFixed(0)}%  (POOLED)`);
console.log(`citation recall:             ${(cs.recall * 100).toFixed(0)}%  (of rules that SHOULD be cited, how many were)`);
console.log(`citation precision:          ${(cs.precision * 100).toFixed(0)}%  (of rules cited, how many were expected)`);
console.log(`\naccuracy by rule (the point of law each matter turns on):`);
for (const s of stratify(byRule, ruleOrder)) {
  const title = RULES.find((r) => String(r.id) === s.key)?.title ?? "?";
  console.log(`  rule ${s.key.padStart(2)} ${title.slice(0, 32).padEnd(33)} n=${s.n}  ${(s.accuracy * 100).toFixed(0).padStart(3)}%`);
}
console.log(
  `\nNOTE: every rule is exercised by ≥1 matter (coverage guaranteed by law-cases_test.ts). ` +
    `Per-rule n is small — read as a smoke signal, not a rate. SIMULATION — synthetic matters only.`,
);
