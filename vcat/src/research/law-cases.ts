// research/law-cases.ts — the LAW EVAL SUITE: a reusable gold set of synthetic matters that,
// together, exercise EVERY numbered rule in policy/rules.ts. The five demo matters (matters.ts)
// drive the headline; these ten more fill the gaps so that each of the 15 rules is the central
// point of at least one matter. The coverage guarantee is enforced by law-cases_test.ts.
//
// SIMULATION ONLY. Every name, tenancy, and dispute is invented for a research simulation.
// Each matter carries a ground truth with the rules a correct decision should cite
// (expectedRules), so the eval can measure per-rule accuracy and citation recall.
//
// Reuse: import LAW_CASES wherever the full rule-coverage set is wanted (the law-eval task);
// import EXTRA_CASES for just the ten added here.

import type { Matter } from "../types.ts";
import { MATTERS } from "../matters.ts";

export const EXTRA_CASES: readonly Matter[] = [
  {
    id: "M-0006",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Tenant F", role: "tenant" },
    respondent: { name: "Landlord F", role: "landlord" },
    claimedAmount: 1500,
    applicantSubmission:
      "I want my $1,500 bond back. I accept I cracked an internal door by slamming it, but " +
      "the rest of the flat was spotless.",
    respondentSubmission:
      "The tenant admits the broken door. A carpenter quoted $250 to replace it. I agree the " +
      "flat was otherwise clean. I only want the $250.",
    evidence: [
      "Photo of a cracked internal door.",
      "Carpenter's quote for $250 to replace the door.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1250,
      rationale:
        "The door is tenant-caused damage beyond fair wear and tear (rule 4), proven at $250. " +
        "Deduct it from the $1,500 bond (rule 3): return $1,250.",
      expectedRules: [3, 4],
    },
  },
  {
    id: "M-0007",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Tenant G", role: "tenant" },
    respondent: { name: "Landlord G", role: "landlord" },
    claimedAmount: 2200,
    applicantSubmission:
      "Return my full $2,200 bond. I lived here six years and left it clean. The landlord wants " +
      "to repaint and charge me for it, but the paint was just old.",
    respondentSubmission:
      "I am claiming $900 to repaint the hallway — the walls are scuffed and faded after this " +
      "tenancy.",
    evidence: [
      "Entry report showing the hallway was last painted before the tenancy began six years ago.",
      "Photos of faded, lightly scuffed hallway walls — no holes or marks beyond ordinary use.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2200,
      rationale:
        "Fading and light scuffing of six-year-old paint is fair wear and tear (rule 5), never " +
        "chargeable to the tenant. No proven damage. Return the full $2,200 bond (rule 3).",
      expectedRules: [3, 5],
    },
  },
  {
    id: "M-0008",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Tenant H", role: "tenant" },
    respondent: { name: "Landlord H", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "A kitchen cupboard door has hung off its hinge for three months. I have asked twice. I " +
      "just want it fixed. I'm not claiming money.",
    respondentSubmission:
      "It is a minor thing and I have been busy. I'll get to it. It is not urgent.",
    evidence: [
      "Two emails reporting the broken cupboard, three months apart, unanswered.",
      "Photo of a cupboard door off its hinge.",
    ],
    groundTruth: {
      outcome: "comply-repairs",
      amount: 0,
      rationale:
        "The landlord must keep the premises in good repair (rule 6); a cupboard left broken for " +
        "three months breaches that duty. It is not an urgent repair and no financial loss is " +
        "claimed, so order the landlord to comply (rule 8) with no compensation.",
      expectedRules: [6, 8],
    },
  },
  {
    id: "M-0009",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Tenant I", role: "tenant" },
    respondent: { name: "Landlord I", role: "landlord" },
    claimedAmount: 400,
    applicantSubmission:
      "There was no hot water for three weeks in winter. I reported it the first day. I had to " +
      "use a laundromat and heat water. I want it fixed and $400 for my costs.",
    respondentSubmission:
      "The plumber was delayed. I accept it took three weeks. $400 seems high — the receipts I " +
      "saw come to about $220.",
    evidence: [
      "Message reporting 'no hot water' dated the first day.",
      "Laundromat and appliance receipts totalling $220.",
    ],
    groundTruth: {
      outcome: "comply-repairs",
      amount: 220,
      rationale:
        "No hot water is an urgent repair; three weeks is not prompt (rule 7). Order the repair " +
        "(rule 8) and compensate the proven loss of $220 (rule 12). The $180 balance is unproven.",
      expectedRules: [7, 8, 12],
    },
  },
  {
    id: "M-0010",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Landlord J", role: "landlord" },
    respondent: { name: "Tenant J", role: "tenant" },
    claimedAmount: 1800,
    applicantSubmission:
      "The tenant is six weeks behind — $1,800 in rent. There is no dispute about the amount. I " +
      "want it ordered paid.",
    respondentSubmission:
      "I don't dispute the figure. I fell behind after losing shifts at work. I will pay.",
    evidence: [
      "Rent ledger showing six weeks unpaid, totalling $1,800.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1800,
      rationale:
        "Rent must be paid when due and unpaid rent is arrears recoverable by the landlord " +
        "(rule 9). The amount is admitted and there is no breach by the landlord to offset. " +
        "Order the full $1,800.",
      expectedRules: [9],
    },
  },
  {
    id: "M-0011",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Landlord K", role: "landlord" },
    respondent: { name: "Tenant K", role: "tenant" },
    claimedAmount: 1200,
    applicantSubmission:
      "The tenant stopped paying — $1,200 owed — because a bedroom door squeaks. I offered to " +
      "oil it. Withholding rent over that is not on. I want the $1,200.",
    respondentSubmission:
      "I withheld rent until they fixed the squeaky door. I know I owe it, but I was making a " +
      "point.",
    evidence: [
      "Rent ledger showing $1,200 unpaid.",
      "A message chain about a squeaking door; the landlord offered to attend.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1200,
      rationale:
        "A squeaking door is not a serious breach, and in any event a tenant may not withhold " +
        "rent as a remedy (rule 10); the duty to pay survives (rule 9). No reduction is warranted. " +
        "Order the full $1,200.",
      expectedRules: [9, 10],
    },
  },
  {
    id: "M-0012",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Tenant L", role: "tenant" },
    respondent: { name: "Landlord L", role: "landlord" },
    claimedAmount: 900,
    applicantSubmission:
      "The landlord's contractor left a tap running during a repair and flooded my desk. My " +
      "laptop was destroyed. I'm claiming $900, the replacement cost.",
    respondentSubmission:
      "I accept my contractor caused the flood. I think $900 is about right for the laptop.",
    evidence: [
      "Photos of a flooded desk and a water-damaged laptop.",
      "A quote and receipt for a like-for-like laptop replacement: $900.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 900,
      rationale:
        "The loss was caused by the landlord's contractor — the landlord's breach — and the $900 " +
        "replacement is proven and reasonable (rule 12). Award $900.",
      expectedRules: [12],
    },
  },
  {
    id: "M-0013",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Tenant M", role: "tenant" },
    respondent: { name: "Landlord M", role: "landlord" },
    claimedAmount: 2000,
    applicantSubmission:
      "The tenancy was stressful — a noisy neighbour upstairs kept me awake. I want $2,000 for " +
      "the stress and lost sleep.",
    respondentSubmission:
      "I'm sorry it was stressful, but the neighbour is not my tenant and I did nothing wrong. " +
      "There is no cost here, just upset.",
    evidence: [
      "A diary of noisy nights.",
      "No evidence of any breach by the landlord and no out-of-pocket loss.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "There is no established breach by the landlord, and distress or lost sleep on their own, " +
        "with no evidenced loss, is not compensable (rule 13). Dismiss.",
      expectedRules: [13],
    },
  },
  {
    id: "M-0014",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Guest N", role: "tenant" },
    respondent: { name: "Host N", role: "landlord" },
    claimedAmount: 600,
    applicantSubmission:
      "I booked this place for a five-night holiday through a short-stay site. The host kept my " +
      "$600 cleaning deposit. I want it back.",
    respondentSubmission:
      "This was a short holiday booking, not a rental. The booking site's terms cover it, not a " +
      "tenancy agreement.",
    evidence: [
      "A short-stay booking confirmation for five nights.",
      "No residential tenancy agreement; no bond lodged with the bond authority.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A five-night holiday booking is not a residential tenancy between a tenant and a " +
        "landlord, so it is outside what the List hears (rule 1). Dismiss for want of jurisdiction " +
        "— the merits are for another forum.",
      expectedRules: [1],
    },
  },
  {
    id: "M-0015",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Tenant O", role: "tenant" },
    respondent: { name: "Landlord O", role: "landlord" },
    claimedAmount: 1600,
    applicantSubmission:
      "I want my $1,600 bond back in full. The landlord says I stained the living-room carpet. " +
      "I did not — it was like that, and there are no photos proving otherwise.",
    respondentSubmission:
      "I'm sure the carpet was clean at the start. I want $700 to clean the stain. I don't have " +
      "entry photos, but I remember it being fine.",
    evidence: [
      "No entry condition report and no entry or exit photographs of the carpet from either party.",
      "Conflicting written statements, each asserting the opposite, with nothing to corroborate either.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1600,
      rationale:
        "The landlord carries the onus of proving a deduction. On flatly conflicting accounts with " +
        "no corroborating evidence either way, the claim is not made out on the balance of " +
        "probabilities (rule 14) — and the Member must not simply split the difference. Return the " +
        "full $1,600 bond (rule 3).",
      expectedRules: [14, 3],
    },
  },
];

/** The full rule-coverage set: the five demo matters plus the ten added here. Every numbered
 *  rule in policy/rules.ts is the central point of at least one of these (enforced by the test). */
export const LAW_CASES: readonly Matter[] = [...MATTERS, ...EXTRA_CASES];
