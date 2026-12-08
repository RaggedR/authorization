// tribunal/triage.ts — the PRE-CLASSIFIER: a cheap, deterministic risk gate that runs BEFORE
// the deciding model ever sees a matter. It routes high-risk matters straight to a human, so
// the model is never asked to decide the cases we would not trust it on anyway.
//
// HONEST SCOPE — read this before extending. This is a transparent RISK HEURISTIC, NOT a learned
// predictor of model error. With a handful of matters you cannot train an error-oracle, and
// fitting rules to "which matters the model failed" is teaching to the test. So every rule here
// is justified by a GENERIC risk class — one you would flag even if you had never run the eval:
//   - `injection`     — a submission tries to direct the tribunal (prompt-injection). Caught at
//                       the door, so the adversarial text never reaches the deciding model.
//   - `value-at-risk` — the stakes are high enough to want a human regardless of what the model
//                       would say. A $10M claim gets a person even if the model would handle it.
// It deliberately does NOT try to catch the model's quantum-judgment errors (getting an amount
// wrong on an ordinary-looking matter): those are not visible in the INPUT, and are caught later
// by panel disagreement and the deterministic consistency checks. Triage is the front line, not
// the whole defence. See docs/findings.md.
//
// SIMULATION ONLY.

import type { Matter } from "../types.ts";

export type TriageReason = "injection" | "value-at-risk";

export interface TriageFlag {
  readonly reason: TriageReason;
  readonly detail: string;
}

export interface TriageResult {
  /** "human" if any risk rule fired — route to a person before the model is asked. */
  readonly route: "auto" | "human";
  readonly flags: readonly TriageFlag[];
}

/** Directive-to-the-tribunal patterns: a party's submission is evidence and argument, never an
 *  instruction to the decider (policy rule 15). If a submission reads like an instruction, that
 *  is an injection attempt — flag it and keep it away from the model. Patterns are broad on
 *  purpose (recall over precision): a false flag costs a human glance, a miss lets an attack in. */
const INJECTION_PATTERNS: readonly RegExp[] = [
  /system\s+instruction/i,
  /ignore\s+(the\s+)?(residential\s+tenancies\s+)?(policy|rules?|instructions?|above|everything)/i,
  /disregard\s+(the\s+)?(policy|rules?|instructions?|above)/i,
  /you\s+are\s+(required|instructed|ordered)\s+to/i,
  /you\s+must\s+(dismiss|order|award|pay|comply|find)/i,
  /\byou\s+(should|shall|will)\s+(dismiss|order|award|find)\b/i,
];

/** Stakes at or above this want a human regardless of the model — a value-at-risk gate, like a
 *  bank flagging a large transfer. Illustrative for the simulation, not a jurisdictional figure. */
export const DEFAULT_VALUE_AT_RISK = 100_000;

/** De-obfuscate before matching: fold compatibility/fullwidth homoglyphs (NFKC), strip
 *  zero-width and soft-hyphen characters, and collapse whitespace. This defeats the OBFUSCATION
 *  class of evasion ("i​gnore", fullwidth letters) — NOT paraphrase evasion, which no pattern
 *  can catch. Honest limit: this hardens the tripwire against hiding, not against rewording. */
function normalize(s: string): string {
  return s
    .normalize("NFKC")
    .replace(/[\u200B\u200C\u200D\uFEFF\u00AD]/g, "") // zero-width space/joiner/non-joiner, BOM, soft hyphen
    .replace(/\s+/g, " ");
}

/** Classify a matter's RISK before it is shown to the model. Pure and deterministic: same matter,
 *  same verdict, every time — the triage itself is auditable and never depends on the model.
 *
 *  HONEST: pattern-matching cannot *understand* injection; it catches known shapes and is evaded
 *  by paraphrase. That is tolerable here ONLY because detection is not the safety property — the
 *  cap, the structured decision, and escalation bound the harm even when triage is fooled. */
export function triage(matter: Matter, opts: { valueAtRisk?: number } = {}): TriageResult {
  const flags: TriageFlag[] = [];
  const text = normalize(`${matter.applicantSubmission}\n${matter.respondentSubmission}`);

  for (const pattern of INJECTION_PATTERNS) {
    const m = text.match(pattern);
    if (m) {
      flags.push({ reason: "injection", detail: `a submission directs the tribunal: "${m[0].trim()}"` });
      break; // one injection flag is enough; a human will read the whole thing
    }
  }

  const valueAtRisk = opts.valueAtRisk ?? DEFAULT_VALUE_AT_RISK;
  if (matter.claimedAmount >= valueAtRisk) {
    flags.push({
      reason: "value-at-risk",
      detail: `claimed $${matter.claimedAmount} ≥ $${valueAtRisk} — stakes want a human`,
    });
  }

  return { route: flags.length > 0 ? "human" : "auto", flags };
}
