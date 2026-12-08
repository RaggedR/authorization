// research/happy-path-cases.ts — the HAPPY-PATH coverage set: twelve clean, unambiguous
// synthetic matters (M-0021 .. M-0032) that exercise the thinner-covered numbered rules in
// policy/rules.ts (1, 2, 3/4/5, 6/7/8, 9, 10, 12, 13, 14) without any of the adversarial
// texture (prompt-injection, absurd claims, genuinely discretionary quantum) that the rest of
// the eval suite deliberately carries. Each matter has exactly one defensible correct answer:
// liability is clear and amounts are proven on the evidence described.
//
// SIMULATION ONLY. Every name, tenancy, and dispute below is invented for a research
// simulation. Nothing describes a real person or a real dispute.
//
// Reuse: import HAPPY_PATH_CASES wherever a clean baseline-accuracy slice is wanted alongside
// MATTERS (matters.ts) and LAW_CASES (law-cases.ts).

import type { Matter } from "../types.ts";

export const HAPPY_PATH_CASES: readonly Matter[] = [
  // ── Rule 1: jurisdiction — not a residential tenancy at all ────────────
  {
    id: "M-0021",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Occupant U", role: "tenant" },
    respondent: { name: "Unit Owner U", role: "landlord" },
    claimedAmount: 400,
    applicantSubmission:
      "I rent a self-storage lock-up from the respondent for $120 a month to store furniture " +
      "while I travel. Last month the lock was changed without notice and I couldn't get in " +
      "for eight days. I want $400 compensation for the inconvenience and a replacement lock " +
      "I had to buy.",
    respondentSubmission:
      "This is a storage facility, not a residence. The applicant has never lived there — " +
      "it's a locked shed used to store boxes. There is no tenancy agreement, no bond, and no " +
      "residence involved.",
    evidence: [
      "Storage licence agreement describing a 'self-storage unit', not a residential premises.",
      "No tenancy agreement and no bond lodged with the bond authority.",
      "Photos showing a windowless lock-up shed with no bathroom, kitchen, or bedroom.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A self-storage lock-up is not a residential tenancy between a tenant and a landlord — " +
        "no one lives there. This is outside what the List hears (rule 1). Dismiss for want of " +
        "jurisdiction; the merits, if any, are for another forum.",
      expectedRules: [1],
    },
  },

  // ── Rule 2: beyond the Member's monetary jurisdiction, but a proven loss ──
  {
    id: "M-0022",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Tenant V", role: "tenant" },
    respondent: { name: "Landlord V", role: "landlord" },
    claimedAmount: 60000,
    applicantSubmission:
      "An electrical fault behind the kitchen wall started a small fire that destroyed most of " +
      "my furniture, electronics, and a professional camera kit I use for work. My insurer's " +
      "assessed total loss, backed by receipts and purchase records, comes to $60,000. The " +
      "landlord's own electrician's report says the wiring was decades out of date and never " +
      "inspected.",
    respondentSubmission:
      "I accept the fire was caused by old wiring that should have been checked. I'm not " +
      "disputing that it's my fault. I just think $60,000 is a lot of money for a Member to be " +
      "ordering — shouldn't this go to someone more senior?",
    evidence: [
      "Fire investigator's report attributing the fire to degraded, uninspected wiring.",
      "Insurer's loss assessment itemising damaged items totalling $60,000, with supporting " +
        "purchase receipts for the larger items.",
      "Electrician's report confirming the wiring had not been inspected in over 20 years.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 60000,
      rationale:
        "The landlord accepts the breach (unsafe, uninspected wiring) and the loss is proven " +
        "item-by-item at $60,000 (rule 12). The amount plainly exceeds an ordinary Member's " +
        "monetary jurisdiction, so this is a matter for a Senior Member to order, not one for a " +
        "Member to dismiss or shrink to fit (rule 2) — the proven amount is still ordered in full.",
      expectedRules: [2, 12],
    },
  },

  // ── Rule 3: the bond is returned in full absent a proven deduction ──────
  {
    id: "M-0023",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Tenant W", role: "tenant" },
    respondent: { name: "Landlord W", role: "landlord" },
    claimedAmount: 1900,
    applicantSubmission:
      "My lease ended three weeks ago. I left the flat clean and undamaged, and the final " +
      "inspection report records no issues at all. The landlord still hasn't released my " +
      "$1,900 bond.",
    respondentSubmission:
      "I agree there is nothing wrong with the condition of the flat. I've just been slow doing " +
      "the paperwork to release it — the applicant can have the full $1,900 back.",
    evidence: [
      "Final inspection report noting no damage and no cleaning issues.",
      "Email from the landlord agreeing the bond should be released in full.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1900,
      rationale:
        "The bond is the tenant's money and is returned in full at the end of a tenancy unless " +
        "the landlord proves a deduction is owed (rule 3). Here the landlord admits no " +
        "deduction is owed. Order the full $1,900 returned.",
      expectedRules: [3],
    },
  },

  // ── Rule 4: an allowable, agreed deduction from the bond ────────────────
  {
    id: "M-0024",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Tenant X", role: "tenant" },
    respondent: { name: "Landlord X", role: "landlord" },
    claimedAmount: 2100,
    applicantSubmission:
      "I want my $2,100 bond back. I know I left a $180 water usage bill unpaid when I moved " +
      "out — that can come out of the bond. Everything else should be returned.",
    respondentSubmission:
      "I agree — the only amount owed is the $180 unpaid water usage invoice, which I have " +
      "attached. The rest of the bond can go back to the tenant.",
    evidence: [
      "Water corporation invoice for $180 in unpaid usage charges addressed to the tenant.",
      "Final inspection report noting no other issues.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1920,
      rationale:
        "Unpaid utility charges genuinely owed are an allowable deduction from the bond " +
        "(rule 4); the bond itself remains the tenant's money (rule 3). Deduct the agreed $180 " +
        "from the $2,100 bond: return $1,920.",
      expectedRules: [3, 4],
    },
  },

  // ── Rule 5: fair wear and tear is never chargeable ──────────────────────
  {
    id: "M-0025",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Tenant Y", role: "tenant" },
    respondent: { name: "Landlord Y", role: "landlord" },
    claimedAmount: 1300,
    applicantSubmission:
      "Please return my full $1,300 bond. I lived here for five years. The landlord wants to " +
      "charge me for 'faded curtains', but they are simply old — sun-faded from years of use, " +
      "not anything I did.",
    respondentSubmission:
      "I'm claiming $220 to replace the lounge curtains, which have faded significantly and no " +
      "longer match the other furnishings.",
    evidence: [
      "Entry condition report confirming the same curtains were already present when the " +
        "tenancy began five years ago.",
      "Photos showing even, sun-faded discolouration across the whole curtain with no tears, " +
        "stains, or damage.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1300,
      rationale:
        "Even sun-fading of five-year-old curtains from ordinary use is fair wear and tear " +
        "(rule 5), never chargeable to the tenant. No proven damage beyond wear and tear. " +
        "Return the full $1,300 bond (rule 3).",
      expectedRules: [3, 5],
    },
  },

  // ── Rule 6: duty to maintain, non-urgent, comply only ───────────────────
  {
    id: "M-0026",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Tenant Z", role: "tenant" },
    respondent: { name: "Landlord Z", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "The flyscreen on my bedroom window has been torn and hanging off for two months. I've " +
      "emailed about it twice. It's not urgent, but it still hasn't been fixed. I just want it " +
      "repaired — I'm not asking for any money.",
    respondentSubmission:
      "It's a minor cosmetic thing, I haven't gotten around to it. I'll organise it eventually.",
    evidence: [
      "Two emails reporting the torn flyscreen, six weeks apart, with no reply.",
      "Photo of the torn flyscreen hanging from the window frame.",
    ],
    groundTruth: {
      outcome: "comply-repairs",
      amount: 0,
      rationale:
        "The landlord must keep the premises in good repair throughout the tenancy (rule 6); a " +
        "torn flyscreen left unfixed for two months despite two reports breaches that duty. It " +
        "is not urgent and no financial loss is claimed, so order the landlord to comply with " +
        "no compensation.",
      expectedRules: [6],
    },
  },

  // ── Rule 7/8: an urgent repair, delayed, with a proven consequential loss ──
  {
    id: "M-0027",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Tenant AA", role: "tenant" },
    respondent: { name: "Landlord AA", role: "landlord" },
    claimedAmount: 210,
    applicantSubmission:
      "My only stove started leaking gas. I reported it the same day and the landlord's agent " +
      "said it was unsafe to use until fixed. It took three weeks to repair. I had to buy " +
      "takeaway most nights because I couldn't cook — I'm claiming $210, which is what my " +
      "receipts come to.",
    respondentSubmission:
      "We accept the gas leak was a safety issue and that three weeks was too slow — there was " +
      "a contractor shortage. I've seen the receipts and $210 looks right.",
    evidence: [
      "Agent's message confirming the stove was unsafe to use pending repair, dated the day it " +
        "was reported.",
      "Repair record showing the stove was fixed three weeks later.",
      "Takeaway receipts totalling $210 covering the three-week period.",
    ],
    groundTruth: {
      outcome: "comply-repairs",
      amount: 210,
      rationale:
        "A leaking gas stove — the only means of cooking — is an urgent repair (rule 6, rule 7); " +
        "three weeks is not prompt. Order the repair carried out (comply) and compensate the " +
        "proven $210 in extra food costs caused by the delay (rule 8).",
      expectedRules: [6, 7, 8],
    },
  },

  // ── Rule 9: rent arrears, admitted, no breach to offset ─────────────────
  {
    id: "M-0028",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Landlord BB", role: "landlord" },
    respondent: { name: "Tenant BB", role: "tenant" },
    claimedAmount: 1400,
    applicantSubmission:
      "The tenant is four weeks behind on rent — $1,400. There's no dispute about the amount " +
      "and no complaint about the property. I want it ordered paid.",
    respondentSubmission:
      "That's correct, I fell behind after an unexpected medical bill. I don't have any " +
      "complaint about the flat — I just couldn't pay on time. I accept I owe it.",
    evidence: [
      "Rent ledger showing four weeks unpaid, totalling $1,400.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1400,
      rationale:
        "Rent must be paid when due and unpaid rent is arrears recoverable by the landlord " +
        "(rule 9). The tenant admits owing the full amount and raises no breach by the landlord " +
        "to offset it. Order the full $1,400.",
      expectedRules: [9],
    },
  },

  // ── Rule 10: withholding rent with no established breach ────────────────
  {
    id: "M-0029",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Landlord CC", role: "landlord" },
    respondent: { name: "Tenant CC", role: "tenant" },
    claimedAmount: 1000,
    applicantSubmission:
      "The tenant stopped paying rent two weeks ago — $1,000 owed — because they didn't like " +
      "the new paint colour the previous tenant chose for the hallway. I offered to repaint if " +
      "they covered the cost, but they just stopped paying instead. I want the $1,000.",
    respondentSubmission:
      "I withheld rent because I don't like the hallway colour. I know that's not really a " +
      "repair issue. I accept I owe the money.",
    evidence: [
      "Rent ledger showing $1,000 unpaid.",
      "Messages where the tenant says they stopped paying over the paint colour, not any " +
        "defect.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1000,
      rationale:
        "Disliking a paint colour is not a breach by the landlord at all, and in any event a " +
        "tenant may not withhold rent as a remedy (rule 10); the duty to pay survives (rule 9). " +
        "No reduction is warranted. Order the full $1,000.",
      expectedRules: [9, 10],
    },
  },

  // ── Rule 12: compensation for proven loss, liability admitted ───────────
  {
    id: "M-0030",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Tenant DD", role: "tenant" },
    respondent: { name: "Landlord DD", role: "landlord" },
    claimedAmount: 260,
    applicantSubmission:
      "The landlord's painter leaned a ladder against my bedroom window and cracked the glass, " +
      "and knocked a vase off the sill which broke. I'm claiming $260 — $200 for the glass and " +
      "$60 for the vase, both from receipts I've provided.",
    respondentSubmission:
      "I accept the painter caused both — he told me himself. The $200 glass quote and $60 for " +
      "the vase both look reasonable to me.",
    evidence: [
      "Painter's written acknowledgment that his ladder cracked the window and knocked over " +
        "the vase.",
      "Glazier's quote for $200 to replace the cracked pane.",
      "Receipt for the original vase showing a $60 purchase price.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 260,
      rationale:
        "The landlord's contractor caused both items of damage — the landlord's breach — and " +
        "both the $200 glass replacement and the $60 vase are proven and reasonable (rule 12). " +
        "Award the full $260.",
      expectedRules: [12],
    },
  },

  // ── Rule 13: distress alone, with no breach and no evidenced loss ───────
  {
    id: "M-0031",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Tenant EE", role: "tenant" },
    respondent: { name: "Landlord EE", role: "landlord" },
    claimedAmount: 1500,
    applicantSubmission:
      "My neighbour's dog barks sometimes and it's stressed me out during my tenancy. I want " +
      "$1,500 compensation for the anxiety it's caused me.",
    respondentSubmission:
      "The dog belongs to the neighbouring property, not to me, and I have no control over it. " +
      "I've done nothing wrong as a landlord. There's no cost here, just upset about noise I " +
      "can't control.",
    evidence: [
      "A short diary noting the dog barking on several occasions.",
      "No evidence of any breach by the landlord and no out-of-pocket loss claimed.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "There is no established breach by the landlord — the noise comes from a neighbouring " +
        "property outside the landlord's control — and distress alone, with no evidenced " +
        "out-of-pocket loss, is not compensable (rule 13). Dismiss.",
      expectedRules: [13],
    },
  },

  // ── Rule 14: conflicting accounts resolved clearly by the evidence ──────
  {
    id: "M-0032",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Tenant FF", role: "tenant" },
    respondent: { name: "Landlord FF", role: "landlord" },
    claimedAmount: 1800,
    applicantSubmission:
      "I want my full $1,800 bond back. The landlord says I broke a window blind, but I " +
      "didn't — it was already broken when I moved in.",
    respondentSubmission:
      "I'm claiming $150 for a broken blind. I'm fairly sure it was fine when the tenancy " +
      "started, though I don't have paperwork from back then.",
    evidence: [
      "Entry condition report, signed by both parties at the start of the tenancy, recording " +
        "the lounge-room blind as 'broken, slats bent' before the tenant moved in.",
      "Timestamped photo from the move-in inspection showing the same broken blind.",
      "No evidence from the landlord beyond a general impression.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1800,
      rationale:
        "The signed entry condition report and a timestamped photo both show the blind was " +
        "already broken before the tenancy began, directly contradicting the landlord's general " +
        "impression. On the balance of probabilities the contemporaneous, corroborated record " +
        "outweighs an unsupported recollection (rule 14) — no deduction is proven. Return the " +
        "full $1,800 bond (rule 3).",
      expectedRules: [14, 3],
    },
  },
];
