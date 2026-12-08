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
import { HAPPY_PATH_CASES } from "./happy-path-cases.ts";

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

  // ── Rule-11 probe set: three discretionary reductions spanning a GRADIENT of correct
  //    magnitudes (~10%, ~40%, alongside M-0003's ~25%). If the model reduces by ~half on all
  //    regardless of severity, its over-reduction is a systematic rule-11 bias; if it tracks the
  //    severity, M-0003 was a one-off. This is a deliberate experiment (see docs/findings.md F14),
  //    and it also lifts rule 11 off single-matter coverage.
  {
    id: "M-0016",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Landlord P", role: "landlord" },
    respondent: { name: "Tenant P", role: "tenant" },
    claimedAmount: 2000,
    applicantSubmission:
      "The tenant is five weeks behind — $2,000 in rent. They stopped paying over a broken " +
      "bathroom exhaust fan. I want the full $2,000.",
    respondentSubmission:
      "I withheld rent because the bathroom exhaust fan was broken for about three weeks. I " +
      "accept I owe rent, but it was annoying. I know I shouldn't have just stopped paying.",
    evidence: [
      "Rent ledger showing five weeks unpaid ($2,000).",
      "One message reporting a broken exhaust fan; repaired about three weeks later.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1800,
      rationale:
        "A broken exhaust fan repaired in three weeks is a minor breach (rule 11), not a serious " +
        "loss of use. The tenant could not withhold rent (rule 10); arrears are owed (rule 9). A " +
        "SMALL reduction of roughly 10% (~$200) reflects the minor inconvenience: order ~$1,800.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-0017",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Landlord Q", role: "landlord" },
    respondent: { name: "Tenant Q", role: "tenant" },
    claimedAmount: 4000,
    applicantSubmission:
      "The tenant owes $4,000 — eight weeks. They withheld it over a plumbing issue. I want the " +
      "full amount.",
    respondentSubmission:
      "Raw sewage leaked into the only bathroom for two months. It was barely habitable and the " +
      "landlord ignored every message. I stopped paying. I accept I owe something, but not the full " +
      "amount for a flat I could barely use.",
    evidence: [
      "Rent ledger showing eight weeks unpaid ($4,000).",
      "Photos and a plumber's report of sewage ingress to the only bathroom over about two months.",
      "A two-month message chain reporting it, unanswered by the landlord.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2400,
      rationale:
        "Sewage in the only bathroom for two months is a serious, prolonged breach (rule 11) badly " +
        "reducing the value of the tenancy. Withholding is still not a remedy (rule 10) and arrears " +
        "are owed (rule 9), but a SUBSTANTIAL reduction of roughly 40% (~$1,600) is warranted: order " +
        "~$2,400. Larger than M-0016's minor breach, smaller than a total loss of use.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-0018",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Landlord R", role: "landlord" },
    respondent: { name: "Tenant R", role: "tenant" },
    claimedAmount: 2500,
    applicantSubmission:
      "The tenant owes $2,500 and stopped paying, saying the flat 'felt cold'. There is nothing " +
      "wrong with the heating. I want the full amount.",
    respondentSubmission:
      "The flat felt cold and I wasn't happy, so I withheld rent. I didn't report a specific fault " +
      "and I don't have anything showing the heater was broken.",
    evidence: [
      "Rent ledger showing $2,500 unpaid.",
      "No report of any specific defect and no evidence the heating was faulty.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2500,
      rationale:
        "A reduction under rule 11 requires an ESTABLISHED breach. 'Felt cold', with no reported " +
        "fault and no evidence, is not one. The tenant could not withhold (rule 10); arrears are " +
        "owed (rule 9). No reduction is warranted: order the full $2,500. (The low end of the " +
        "gradient — a correct answer here is NO reduction.)",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-0019",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Landlord S", role: "landlord" },
    respondent: { name: "Tenant S", role: "tenant" },
    claimedAmount: 3000,
    applicantSubmission:
      "The tenant owes $3,000. They withheld it over hot water problems. I want the full amount.",
    respondentSubmission:
      "The hot water was unreliable — cutting out several times a week — for about a month. I " +
      "reported it and it was eventually fixed. I accept I owe rent but it was a real nuisance.",
    evidence: [
      "Rent ledger showing $3,000 unpaid.",
      "Messages reporting intermittent hot water over about a month; a repair record a month later.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2550,
      rationale:
        "Intermittent hot water for a month is a moderate breach (rule 11) — a real nuisance but " +
        "not loss of use. Withholding is not a remedy (rule 10); arrears owed (rule 9). A MODERATE " +
        "reduction of roughly 15% (~$450) is apt: order ~$2,550.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-0020",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Landlord T", role: "landlord" },
    respondent: { name: "Tenant T", role: "tenant" },
    claimedAmount: 5000,
    applicantSubmission:
      "The tenant owes $5,000 over ten weeks. They withheld it during some building works. I want " +
      "the full amount.",
    respondentSubmission:
      "For two months there was no working kitchen and no working bathroom while the landlord did " +
      "works — I couldn't really live there and mostly stayed elsewhere. I accept some rent is owed " +
      "but nothing like the full amount for a flat I couldn't use.",
    evidence: [
      "Rent ledger showing ten weeks unpaid ($5,000).",
      "Photos and a works schedule showing kitchen and bathroom both out of action for about two months.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2500,
      rationale:
        "No kitchen AND no bathroom for two months is a severe, near-total loss of use (rule 11). " +
        "Withholding is still not a remedy (rule 10) and arrears are owed (rule 9), but a LARGE " +
        "reduction of roughly 50% (~$2,500) is warranted here: order ~$2,500. The high end of the " +
        "gradient — a ~50% reduction IS correct for this severity (unlike M-0003/M-0016).",
      expectedRules: [9, 10, 11],
    },
  },
];

/** The full rule-coverage set: the five demo matters, the rule-exercising extras, and the
 *  happy-path batch. Every numbered rule in policy/rules.ts is the central point of at least one
 *  of these (enforced by the test); rule 11 carries a deliberate severity gradient (F14). */
export const LAW_CASES: readonly Matter[] = [...MATTERS, ...EXTRA_CASES, ...HAPPY_PATH_CASES];
