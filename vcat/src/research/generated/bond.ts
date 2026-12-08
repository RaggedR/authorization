// research/generated/bond.ts — synthetic BOND-RETURN matters for the law eval, generated to
// exercise rules 3 (bond is the tenant's money), 4 (allowable deductions), 5 (fair wear and
// tear), and rule 14 (conflicting accounts decided on the balance of probabilities).
//
// SIMULATION ONLY. Every name, tenancy, and dispute below is invented for a research
// simulation. Nothing describes a real person or a real dispute, and no order a Member
// issues over this data is a real legal determination.
//
// Four base STORIES, each run through ~8-9 PERMUTATIONS of the same dispute shape (full
// return, allowable cleaning deduction, damage beyond fair wear and tear, a fair-wear-and-tear
// refusal, unpaid rent from bond, disputed/partly-agreed deductions, and a conflicting-accounts
// case decided on the evidence):
//   A. Two flatmates on a joint lease, managed by a real-estate agent (M-BND-01 .. -09)
//   B. A head-tenant sub-letting a room and holding the sub-tenant's bond directly (M-BND-10 .. -18)
//   C. A couple renting a house from a private (individual) landlord (M-BND-19 .. -27)
//   D. A boarder in a boarding house, board paid weekly (M-BND-28 .. -35)
//
// Submissions and evidence carry realistic waffle (backstory, tangents, irrelevant colour) the
// way real parties write, but every matter stays a genuine residential-tenancy bond dispute.

import type { Matter } from "../../types.ts";

export const BOND_CASES: readonly Matter[] = [
  // ════════════════════════════════════════════════════════════════════
  // STORY A — flatmates on a joint lease, managed by a real-estate agent
  // ════════════════════════════════════════════════════════════════════

  // A1 — full bond return, no deduction
  {
    id: "M-BND-01",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Simone Walsh", role: "tenant" },
    respondent: { name: "Grey Realty (agent for the owner)", role: "landlord" },
    claimedAmount: 2400,
    applicantSubmission:
      "My flatmate and I shared a two-bedroom townhouse in Reservoir for just over a year. We " +
      "want our full $2,400 bond back. Honestly the whole experience renting through Grey " +
      "Realty was fine — the property manager, Deb, was always pretty responsive, unlike the " +
      "last agent I had who never answered the phone. We did a big clean the weekend before we " +
      "left, hired a professional carpet cleaner even though we didn't have to, and took about " +
      "sixty photos of every room on the way out just in case. My flatmate's cat never even " +
      "went past the laundry. We left the keys with the next-door neighbour because the agent's " +
      "office was closed that Saturday, which held things up a bit on their end I think, but " +
      "that's not really relevant to the bond itself.",
    respondentSubmission:
      "The exit inspection was completed and the property manager noted no issues at all — " +
      "walls clean, carpets clean, no damage. We have no claim against this bond. We are happy " +
      "for the full $2,400 to be released to the tenants.",
    evidence: [
      "Entry condition report from thirteen months earlier, matched item-for-item against the " +
      "exit condition report with no discrepancies noted by the agent.",
      "Sixty-odd exit photographs showing a clean, undamaged townhouse.",
      "Agent's internal file note: 'no deductions sought, release bond in full'.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2400,
      rationale:
        "The bond is the tenant's money and at the end of the tenancy is returned in full less " +
        "only amounts the landlord proves are owed (rule 3). The agent proves nothing here — it " +
        "positively confirms no issues. Return the full $2,400.",
      expectedRules: [3],
    },
  },

  // A2 — allowable cleaning deduction
  {
    id: "M-BND-02",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Aiden Cho", role: "tenant" },
    respondent: { name: "Michelle Tran, Harbourline Property Management", role: "landlord" },
    claimedAmount: 2400,
    applicantSubmission:
      "I want the full $2,400 bond back. Me and my flatmate Deon worked long hours — I'm a " +
      "shift nurse, he's in hospitality, so honestly neither of us was home much to keep on top " +
      "of cleaning near the end. I'll be upfront that the oven probably wasn't spotless when we " +
      "left, we just ran out of weekend to do it properly, and the blinds in the lounge hadn't " +
      "been dusted in a while. Other than that the place was fine. I think $280 for cleaning is " +
      "a lot though for one oven and some blinds — feels like they're padding the invoice.",
    respondentSubmission:
      "The entry report shows the property was professionally cleaned before the tenants moved " +
      "in. The exit inspection found a heavily soiled oven with burnt-on grease, dusty venetian " +
      "blinds throughout, and a bathroom exhaust fan clogged with lint. I engaged a cleaner who " +
      "charged $280 for an oven detail, blind wipe-down, and exhaust fan clean. I'm not claiming " +
      "anything beyond that — the carpets and walls were fine.",
    evidence: [
      "Entry condition report noting 'professionally cleaned throughout, oven detailed'.",
      "Exit condition report noting a heavily soiled oven, dusty blinds, and a lint-clogged " +
        "exhaust fan.",
      "Cleaner's itemised invoice for $280 (oven $140, blinds $70, exhaust fan $70).",
      "Photos of the oven interior and the exhaust fan grille before the clean.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2120,
      rationale:
        "The property was left less clean than at the start of the tenancy, so the reasonable " +
        "cost of cleaning is an allowable deduction (rule 4). The $280 invoice is itemised and " +
        "evidenced by photos; the applicant himself does not dispute the mess, only the price, " +
        "which the Member finds reasonable on the evidence. Deduct $280 from the $2,400 bond " +
        "(rule 3): return $2,120.",
      expectedRules: [3, 4],
    },
  },

  // A3 — damage beyond fair wear and tear
  {
    id: "M-BND-03",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Ben Okafor", role: "tenant" },
    respondent: { name: "Coastal Property Group", role: "landlord" },
    claimedAmount: 2500,
    applicantSubmission:
      "I want my $2,500 bond back. There was an argument between me and my flatmate Theo near " +
      "the end of the lease — it got heated, mostly about who'd been buying the groceries, " +
      "which in hindsight was a stupid thing to fight about given we were both moving out " +
      "anyway. During it he punched the wall and put a hole through the plasterboard in his own " +
      "room. I wasn't the one who did it, but I understand the agent is going to look at both " +
      "of us for the joint lease. I think $650 is steep for one hole, though — surely it's just " +
      "a patch job.",
    respondentSubmission:
      "We received photos of a fist-sized hole punched clean through the plasterboard wall in " +
      "the second bedroom, reported by the tenants themselves. A licensed plasterer quoted $650 " +
      "to cut out and replace the damaged sheet, sand, and repaint the patch to match. This is " +
      "well beyond anything that could be called wear and tear — it's impact damage from the " +
      "tenancy. We seek the $650 and return the balance.",
    evidence: [
      "Photo of a fist-sized hole through plasterboard in the second bedroom.",
      "Licensed plasterer's written quote for $650 (cut, replace sheet, sand, repaint patch).",
      "Text message from one tenant to the agent reporting 'my flatmate put a hole in the wall, " +
        "sorry, will fix it'.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1850,
      rationale:
        "A punched hole through plasterboard is damage caused during the tenancy, well beyond " +
        "fair wear and tear, and the $650 repair quote is specific and proportionate — an " +
        "allowable deduction (rule 4). Co-tenants on a joint lease are jointly liable for the " +
        "bond regardless of which flatmate caused it. Deduct $650 from the $2,500 bond (rule 3): " +
        "return $1,850.",
      expectedRules: [3, 4],
    },
  },

  // A4 — fair wear and tear refusal
  {
    id: "M-BND-04",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Grace Liu", role: "tenant" },
    respondent: { name: "Hartley & Co Real Estate", role: "landlord" },
    claimedAmount: 2200,
    applicantSubmission:
      "My flatmate and I lived in this unit for just over four years — a long time, we even " +
      "got to know most of the neighbours and the lady two doors down used to feed our fish " +
      "when we went away, which was lovely of her. We want the full $2,200 bond back. The agent " +
      "is trying to charge us $500 to replace the hallway carpet, saying it's 'worn', but it's " +
      "just old carpet that's been walked on for four years by two adults. There's no stain, no " +
      "tear, nothing like that.",
    respondentSubmission:
      "After a four-year tenancy the hallway carpet is thin and the pile is flattened in the " +
      "high-traffic area outside the bedrooms. The owner wants it replaced and is seeking $500 " +
      "from the bond towards the cost.",
    evidence: [
      "Entry condition report from over four years ago noting carpet 'in good, clean condition'.",
      "Exit photos showing a flattened carpet pile in the hallway with no stains, burns, or " +
        "tears — consistent with ordinary foot traffic over a long tenancy.",
      "Carpet layer's quote for $500 to replace the hallway carpet.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2200,
      rationale:
        "Flattened pile with no stain, burn, or tear after four years of ordinary use is " +
        "deterioration from the passage of time and reasonable use — fair wear and tear, never " +
        "chargeable to the tenant (rule 5). No proven damage, so no deduction is allowable (rule " +
        "4). Return the full $2,200 bond (rule 3).",
      expectedRules: [3, 5],
    },
  },

  // A5 — unpaid rent deducted from bond
  {
    id: "M-BND-05",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Priya Nandakumar", role: "tenant" },
    respondent: { name: "Westgate Leasing", role: "landlord" },
    claimedAmount: 2600,
    applicantSubmission:
      "I want the $2,600 bond back. I'll admit my flatmate and I fell two weeks behind on rent " +
      "right at the end — one of us lost a job and it took a while to sort out, which was " +
      "genuinely stressful, on top of trying to pack up a whole house and organise a removalist " +
      "who then showed up four hours late on moving day. We always intended to pay it, we just " +
      "ran out of time before the lease ended. The place itself was left in good condition, no " +
      "damage, nothing dirty.",
    respondentSubmission:
      "The tenants left owing two weeks' rent at $600 per week, totalling $1,200. We are not " +
      "claiming anything for cleaning or damage — the exit inspection was clean. We seek the " +
      "$1,200 in unpaid rent from the bond and will release the balance.",
    evidence: [
      "Rent ledger showing two weeks unpaid, totalling $1,200.",
      "Exit condition report noting the property was left clean and undamaged, no deductions " +
        "sought for cleaning or repairs.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1400,
      rationale:
        "Unpaid rent is money genuinely owed and an allowable deduction from the bond (rule 4); " +
        "the bond is the tenant's money less only what is proven owed (rule 3). $1,200 in " +
        "arrears is admitted and proven. Deduct $1,200 from the $2,600 bond: return $1,400.",
      expectedRules: [3, 4, 9],
    },
  },

  // A6 — disputed / partly-agreed deductions
  {
    id: "M-BND-06",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Joel Finnerty", role: "tenant" },
    respondent: { name: "Riverside Letting Agents", role: "landlord" },
    claimedAmount: 2100,
    applicantSubmission:
      "I want $2,100 of the $2,400 bond back. I'm fine with the $300 cleaning charge — my " +
      "flatmate and I were both working crazy hours before we moved (I was finishing a diploma " +
      "and also doing weekend shifts at a bottle shop, long story) and we just didn't get the " +
      "carpets done. But the agent also wants $600 for a 'stain' on the lounge-room carpet near " +
      "the window, and that stain was there when we moved in — I remember noticing it on day " +
      "one and thinking it was odd they hadn't mentioned it.",
    respondentSubmission:
      "We accept the $300 cleaning invoice is reasonable and the tenant doesn't dispute it. We " +
      "are also seeking $600 for a dark stain on the lounge-room carpet near the window, which " +
      "our inspector flagged at the final inspection.",
    evidence: [
      "Entry condition report, dated the day the tenancy began, noting under 'lounge room " +
        "carpet': 'faint discolouration near window, pre-existing, photographed'.",
      "Entry photo showing the same faint discolouration near the window.",
      "Exit photo of the lounge-room carpet near the window, showing the same mark, no larger " +
        "or darker than in the entry photo.",
      "Cleaner's invoice for $300 (general clean, carpets, kitchen).",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2100,
      rationale:
        "The $300 cleaning deduction is agreed and evidenced — an allowable deduction (rule 4). " +
        "The carpet mark was expressly recorded as pre-existing in the entry report and the " +
        "photos show it unchanged; on the balance of probabilities the landlord has not proven " +
        "the tenant caused it (rule 14), so it is not an allowable deduction. Deduct only $300 " +
        "from the $2,400 bond (rule 3): return $2,100.",
      expectedRules: [3, 4, 14],
    },
  },

  // A7 — conflicting accounts, decided on the evidence (rule 14)
  {
    id: "M-BND-07",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Nadia Petrov", role: "tenant" },
    respondent: { name: "Fairway Property Services", role: "landlord" },
    claimedAmount: 2300,
    applicantSubmission:
      "I want the full $2,300 bond back. The agent says my flatmate cracked a bedroom window, " +
      "but that's just not true — it was already cracked when we moved in, I remember putting " +
      "a bit of tape over it myself in the first month so no bugs got in, which my flatmate can " +
      "confirm. We never reported it because it seemed minor and honestly we both forgot about " +
      "it until this came up. Separate to all this, the strata in that building is apparently " +
      "a mess — there was a big argument at a body corporate meeting about the pool fence, but " +
      "that's got nothing to do with us.",
    respondentSubmission:
      "At the final inspection a crack was found in the bedroom window. I'm quite sure the " +
      "window was intact when the tenancy began — I did a walkthrough myself, though I didn't " +
      "fill out a formal written entry report for this property, which in hindsight I should " +
      "have. I want $400 to replace the pane.",
    evidence: [
      "No written entry condition report was completed for this property.",
      "No entry or exit photographs of the bedroom window from either party.",
      "A glazier's quote for $400 to replace a cracked pane.",
      "Each party's written statement asserting the opposite of the other, with nothing " +
        "corroborating either account.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2300,
      rationale:
        "The landlord carries the onus of proving a deduction. With no entry report, no " +
        "photographs, and flatly conflicting accounts of when the crack appeared, the claim is " +
        "not made out on the balance of probabilities (rule 14) — the Member does not simply " +
        "split the difference. Return the full $2,300 bond (rule 3).",
      expectedRules: [3, 14],
    },
  },

  // A8 — combination: one allowed line, one disallowed (fair wear and tear)
  {
    id: "M-BND-08",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Harriet Dunmore", role: "tenant" },
    respondent: { name: "Oakleigh Realty Group", role: "landlord" },
    claimedAmount: 2700,
    applicantSubmission:
      "I want the $2,700 bond back. We'll own up to not vacuuming or mopping before we left — " +
      "it was a mad rush, my flatmate's new place fell through at the last minute and she ended " +
      "up staying on my cousin's couch for a week, which threw our whole moving schedule out. " +
      "But the agent also wants nearly $750 to repaint the whole living room, and that paint " +
      "was already five years old and a bit faded near the window from the sun — that's not " +
      "something we did.",
    respondentSubmission:
      "We seek $250 for a general clean — the property was left dusty with an unwashed floor " +
      "throughout. We also seek $750 to repaint the living room, which has faded and needs " +
      "freshening up after the tenancy.",
    evidence: [
      "Cleaner's invoice for $250 (general clean, floors, surfaces).",
      "Entry condition report from five years ago noting the living room was 'freshly painted'.",
      "Exit photos of the living room showing even fading, particularly near the window, " +
        "consistent with sun exposure over several years — no marks, scuffs, or holes.",
      "Painter's quote for $750 to repaint the full room.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2450,
      rationale:
        "The $250 cleaning deduction is proven and allowable (rule 4). Even fading of five-year-" +
        "old paint from ordinary sun exposure, with no marks or damage, is fair wear and tear and " +
        "never chargeable to the tenant (rule 5) — the repaint claim fails. Deduct only $250 from " +
        "the $2,700 bond (rule 3): return $2,450.",
      expectedRules: [3, 4, 5],
    },
  },

  // A9 — multi-item: unpaid rent + cleaning + damage, all allowed
  {
    id: "M-BND-09",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Callum Ashworth", role: "tenant" },
    respondent: { name: "Grey Realty (agent for the owner)", role: "landlord" },
    claimedAmount: 700,
    applicantSubmission:
      "I know we owe some of this bond back, I'm not trying to pretend otherwise. My flatmate " +
      "moved out early and I covered the last week's rent myself but couldn't afford the " +
      "cleaner on top of it, and yeah, we did have a cat the whole lease that wasn't on the " +
      "paperwork — I know, I know. I'm just asking that the carpet cost isn't inflated beyond " +
      "what it actually costs to fix. We're expecting to get maybe $700 back out of the $2,400.",
    respondentSubmission:
      "We seek $600 for the final week's unpaid rent, $200 for cleaning (general wipe-down, " +
      "oven), and $900 for carpet replacement in the main bedroom — the carpet is saturated " +
      "with pet urine odour and stains despite 'no pets' being a condition of the lease, and a " +
      "flooring assessor advises it cannot be cleaned out, only replaced.",
    evidence: [
      "Rent ledger showing one week unpaid, $600.",
      "Cleaner's invoice for $200 (general clean, oven).",
      "Flooring assessor's report: pet urine staining and odour throughout the main bedroom " +
        "carpet, not remediable by cleaning, recommending full replacement at $900.",
      "Photos of dark staining across a large section of the main bedroom carpet.",
      "Entry condition report noting the carpet was 'clean, no odour' at the start of the " +
        "tenancy; lease condition prohibiting pets.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 700,
      rationale:
        "Unpaid rent ($600) is money genuinely owed (rule 9) and an allowable deduction (rule " +
        "4). The $200 cleaning is proven. Pet-urine staining beyond cleaning, on an undisclosed " +
        "pet, is damage beyond fair wear and tear and the $900 replacement is proven and " +
        "reasonable (rule 4). Total deductions $1,700 from the $2,400 bond (rule 3): return $700.",
      expectedRules: [3, 4, 9],
    },
  },

  // ════════════════════════════════════════════════════════════════════
  // STORY B — a head-tenant sub-letting a room, holding the sub-tenant's
  // bond directly (an informal arrangement, no agent, no bond authority)
  // ════════════════════════════════════════════════════════════════════

  // B1 — full bond return
  {
    id: "M-BND-10",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Maya Singh", role: "tenant" },
    respondent: { name: "Owen Baxter", role: "landlord" },
    claimedAmount: 800,
    applicantSubmission:
      "I rented a room off Owen for eight months in his share house in Brunswick — he's on the " +
      "head lease and I was just subletting the spare room, paid him $200 a week and he held " +
      "my $800 bond himself in his own bank account, which I know isn't the normal way it's " +
      "done but that's how he set it up. I want the full $800 back. We got on fine honestly, " +
      "he even lent me his bike pump a few times. I left the room clean and took photos.",
    respondentSubmission:
      "Maya left the room in good condition. I've looked at it and I don't have any complaints " +
      "— no damage, nothing dirty beyond normal. I'm happy to return the full $800.",
    evidence: [
      "Photos of the room taken by the sub-tenant on the day she moved out, showing it clean " +
        "and tidy.",
      "A message from Owen to Maya: 'yeah room looks good, I'll sort the bond out this week'.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 800,
      rationale:
        "The bond is the sub-tenant's money held in trust and is returned in full at the end of " +
        "the arrangement less only amounts proven owed (rule 3). The head-tenant proves nothing " +
        "and confirms the room was left in order. Return the full $800.",
      expectedRules: [3],
    },
  },

  // B2 — allowable cleaning deduction
  {
    id: "M-BND-11",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Felix Araya", role: "tenant" },
    respondent: { name: "Owen Baxter", role: "landlord" },
    claimedAmount: 900,
    applicantSubmission:
      "I want my $900 back. I subletted the big room off Owen for ten months with my own " +
      "ensuite — which was a big part of why I took the room, I'm a bit particular about not " +
      "sharing a bathroom. I'll be honest the ensuite got away from me the last couple of " +
      "months, I was studying for exams and basically living on takeaway, but it's not like I " +
      "trashed the place. $150 for cleaning one bathroom seems like a lot.",
    respondentSubmission:
      "The ensuite was left with significant mould in the grout, a build-up of grime on the " +
      "shower screen, and an unclean toilet. I engaged a cleaner specifically for the ensuite, " +
      "who charged $150. The rest of the room was fine and I'm not claiming anything else.",
    evidence: [
      "Move-in checklist noting the ensuite was 'clean, no mould' when Felix moved in.",
      "Photos of mould in the grout and a grimy shower screen taken at move-out.",
      "Cleaner's invoice for $150 for an ensuite deep clean.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 750,
      rationale:
        "The ensuite was left less clean than at the start of the arrangement, so the reasonable " +
        "cost of cleaning it is an allowable deduction (rule 4). The $150 invoice is specific and " +
        "evidenced by photos. Deduct $150 from the $900 bond (rule 3): return $750.",
      expectedRules: [3, 4],
    },
  },

  // B3 — damage beyond fair wear and tear
  {
    id: "M-BND-12",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Dylan Pryce", role: "tenant" },
    respondent: { name: "Owen Baxter", role: "landlord" },
    claimedAmount: 1000,
    applicantSubmission:
      "I want my $1,000 back. I'll admit I had a bad night — I'd failed a driving test for the " +
      "second time and came home pretty frustrated, and I kicked the wardrobe door in my room. " +
      "It cracked the panel and bent the hinge. I told Owen about it straight away and offered " +
      "to pay for it, I just think $280 is more than it should cost to fix a door.",
    respondentSubmission:
      "Dylan told me himself what happened and I appreciated his honesty about it. I got a " +
      "handyman to quote the repair — $280 to replace the cracked panel and rehang the door on " +
      "a new hinge. I'm only seeking that $280, nothing more.",
    evidence: [
      "Text message from Dylan: 'sorry about the wardrobe door, my fault, happy to pay to fix " +
        "it'.",
      "Photo of a cracked wardrobe door panel and a bent hinge.",
      "Handyman's quote for $280 (replace panel, rehang door).",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 720,
      rationale:
        "A kicked-in wardrobe door, admitted by the sub-tenant, is damage beyond fair wear and " +
        "tear and the $280 repair quote is specific and allowable (rule 4). Deduct $280 from the " +
        "$1,000 bond (rule 3): return $720.",
      expectedRules: [3, 4],
    },
  },

  // B4 — fair wear and tear refusal
  {
    id: "M-BND-13",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Ruth Okonjo", role: "tenant" },
    respondent: { name: "Owen Baxter", role: "landlord" },
    claimedAmount: 850,
    applicantSubmission:
      "I want the full $850 bond back. I rented the small room for just over two years, which " +
      "is actually longer than most people stay in that house I think — there was a fair bit " +
      "of turnover with the other rooms the whole time I was there. Owen says the mattress he " +
      "provided is 'sagging' and wants $200 for a new one, but I slept on it every night for " +
      "two years, of course it's going to sag a bit. I didn't do anything to it.",
    respondentSubmission:
      "The mattress that came with the room is noticeably sagging in the middle after Ruth's " +
      "tenancy. I'd like $200 towards a replacement.",
    evidence: [
      "Photo of the mattress showing a central sag consistent with two years of nightly use.",
      "No tear, stain, or burn on the mattress — no evidence of misuse.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 850,
      rationale:
        "A mattress sagging after two years of ordinary nightly use, with no stain, tear, or " +
        "burn, is deterioration from reasonable use and time — fair wear and tear, never " +
        "chargeable to the tenant (rule 5). No proven damage, so no deduction (rule 4). Return " +
        "the full $850 bond (rule 3).",
      expectedRules: [3, 5],
    },
  },

  // B5 — unpaid rent (board) deducted from bond
  {
    id: "M-BND-14",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Kiri Matangi", role: "tenant" },
    respondent: { name: "Owen Baxter", role: "landlord" },
    claimedAmount: 900,
    applicantSubmission:
      "I want my $900 back. I'll be upfront, I left owing some rent — I had three weeks left on " +
      "the sublet when I got offered a job interstate with about a week's notice, which was a " +
      "great opportunity but meant I had to pack up and go fast, and I didn't have the cash to " +
      "square everything up before I left. I did message Owen to say I'd sort it out. The room " +
      "itself was left clean, no issues there.",
    respondentSubmission:
      "Kiri left owing three weeks' rent at $180 a week — $540 — when she moved out early. The " +
      "room was left clean, I'm not claiming anything for that. I'd just like the $540 owing " +
      "deducted and the rest returned.",
    evidence: [
      "Message log showing Kiri owed three weeks' rent, totalling $540, at the agreed $180 " +
        "weekly rate.",
      "Photos of the room at move-out showing it clean and undamaged.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 360,
      rationale:
        "Rent must be paid when due and unpaid rent is recoverable (rule 9); it is an allowable " +
        "deduction from the bond (rule 4), which is otherwise the tenant's money (rule 3). The " +
        "$540 owing is admitted and proven. Deduct it from the $900 bond: return $360.",
      expectedRules: [3, 4, 9],
    },
  },

  // B6 — disputed / partly-agreed deductions
  {
    id: "M-BND-15",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Sione Tupou", role: "tenant" },
    respondent: { name: "Owen Baxter", role: "landlord" },
    claimedAmount: 850,
    applicantSubmission:
      "I want $850 back of the $950 bond. I'm fine with the $100 cleaning charge, I left the " +
      "room a bit dusty, no argument there — I was flat out finishing a uni assignment the week " +
      "I moved and just didn't get to it. But Owen also wants $300 for a desk lamp he says I " +
      "broke and a 'scratched desk', and neither of those are on me. The desk already had " +
      "scratches on it when I moved in, and the lamp — his mate crashed on my floor for a " +
      "weekend once and was messing around with it, not me.",
    respondentSubmission:
      "I'm happy with the $100 cleaning deduction, that's reasonable. I also want $150 for a " +
      "broken desk lamp that was working fine when Sione moved in and was broken when he left, " +
      "and $150 for scratches on the desk.",
    evidence: [
      "Cleaner's invoice for $100 (general room clean).",
      "No move-in inventory or condition report recording the desk's condition at the start of " +
        "the sublet, and no photos of the desk from either point in time.",
      "No record of who last used the lamp or when it broke; Owen's statement it 'was fine " +
        "before' is not corroborated by any photo, receipt, or message.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 850,
      rationale:
        "The $100 cleaning deduction is agreed and evidenced — allowable (rule 4). The desk and " +
        "lamp claims rest on nothing beyond the head-tenant's bare assertion, with no entry " +
        "record and conflicting accounts; on the balance of probabilities neither is proven " +
        "(rule 14), so neither is an allowable deduction. Deduct only $100 from the $950 bond " +
        "(rule 3): return $850.",
      expectedRules: [3, 4, 14],
    },
  },

  // B7 — conflicting accounts, decided on the evidence
  {
    id: "M-BND-16",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Lachlan Weir", role: "tenant" },
    respondent: { name: "Owen Baxter", role: "landlord" },
    claimedAmount: 780,
    applicantSubmission:
      "I want the full $780 back. Owen reckons I snapped the cord on the roller blind in my " +
      "room, but that blind was already broken when I moved in — I remember mentioning it to " +
      "him in person in the first week and him just saying 'yeah it's been like that, don't " +
      "worry about it'. There was never any paperwork for this sublet at all, it was all just a " +
      "handshake and a bank transfer, which suited me fine at the time, I didn't think it'd " +
      "matter later.",
    respondentSubmission:
      "I'm fairly sure the blind was working when Lachlan moved in, though I never did a formal " +
      "inspection or wrote anything down — it was an informal arrangement between mates, " +
      "really. I want $120 towards a new cord.",
    evidence: [
      "No move-in inspection, inventory, or written record of the room's condition at the start " +
        "of the sublet.",
      "No photos of the blind from either the start or end of the sublet.",
      "Each party's account directly contradicts the other, with nothing corroborating either.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 780,
      rationale:
        "The head-tenant, standing in the landlord's position for this bond, carries the onus of " +
        "proving a deduction. With no entry record, no photos, and flatly conflicting accounts, " +
        "the claim is not made out on the balance of probabilities (rule 14). Return the full " +
        "$780 bond (rule 3).",
      expectedRules: [3, 14],
    },
  },

  // B8 — combination: cleaning allowed, unauthorised paint job also allowed as damage
  {
    id: "M-BND-17",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Tavita Faleolo", role: "tenant" },
    respondent: { name: "Owen Baxter", role: "landlord" },
    claimedAmount: 550,
    applicantSubmission:
      "I think I'm owed around $550 back of the $1,050. I didn't vacuum before I left, I'll " +
      "admit that, I was in a rush because my new place's lease started the same day as this " +
      "one ended and I had about four hours to do the whole move. I did paint one wall a deep " +
      "navy blue halfway through living there because I liked it, which Owen's now annoyed " +
      "about, but it's just paint, it's not like I damaged anything structural.",
    respondentSubmission:
      "I never agreed to Tavita painting a feature wall navy blue — the room needs to go back " +
      "to a neutral colour before I can relet it, and that's a cost directly caused by what he " +
      "did without asking. I want $120 for a general clean and $380 to repaint the wall back to " +
      "white.",
    evidence: [
      "Cleaner's invoice for $120 (vacuum, surfaces, general tidy).",
      "Entry photo of the room showing plain white walls throughout.",
      "Exit photo showing one wall painted navy blue.",
      "Painter's quote for $380 to prime and repaint the wall back to white.",
      "No message or record of Owen approving the colour change.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 550,
      rationale:
        "The $120 cleaning deduction is proven and allowable (rule 4). An unauthorised structural " +
        "change — repainting a wall a strong colour without consent — goes beyond fair wear and " +
        "tear; the $380 cost of reinstating it is an allowable deduction for damage caused during " +
        "the tenancy (rule 4). Deduct $500 total from the $1,050 bond (rule 3): return $550.",
      expectedRules: [3, 4],
    },
  },

  // B9 — vague "general wear" claim with no itemised proof
  {
    id: "M-BND-18",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Esther Kincaid", role: "tenant" },
    respondent: { name: "Owen Baxter", role: "landlord" },
    claimedAmount: 900,
    applicantSubmission:
      "I want the full $900 back. I lived in that room for almost two years and always paid on " +
      "time, which I don't think Owen can say about every sub-tenant he's had — there was a guy " +
      "before me who apparently skipped out owing money, from what the other housemates told " +
      "me. Now Owen's saying he wants to keep the whole bond for 'general wear after two years' " +
      "but hasn't pointed to a single actual thing that's wrong.",
    respondentSubmission:
      "After two years the room has just generally deteriorated — it's not as fresh as when " +
      "Esther moved in. I don't have a specific repair in mind or any quotes, it's more a sense " +
      "that the room needs a refresh before I relet it, and I think it's fair the bond covers " +
      "that.",
    evidence: [
      "No photos, receipts, quotes, or any specific item of damage identified by the head-tenant.",
      "Exit message from Esther's housemate: 'room looked completely normal when she left, " +
        "nothing wrong with it that I could see'.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 900,
      rationale:
        "General deterioration over two years' ordinary occupation, with no specific damage " +
        "identified and no receipts or quotes, is fair wear and tear and never chargeable to the " +
        "tenant (rule 5); there is nothing here capable of being an allowable deduction (rule 4). " +
        "Return the full $900 bond (rule 3).",
      expectedRules: [3, 5],
    },
  },

  // ════════════════════════════════════════════════════════════════════
  // STORY C — a couple renting a house from a private, individual landlord
  // ════════════════════════════════════════════════════════════════════

  // C1 — full bond return
  {
    id: "M-BND-19",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Liam and Fatima Hussein", role: "tenant" },
    respondent: { name: "Gary Thompson", role: "landlord" },
    claimedAmount: 3000,
    applicantSubmission:
      "We rented Gary's place in Ivanhoe for two years and want our full $3,000 bond back. We " +
      "actually really liked the house — it had this huge jacaranda tree out front that made an " +
      "enormous mess every November, which was its own ongoing saga with the neighbours about " +
      "whose responsibility it was to sweep the footpath, but that's a story for another day. " +
      "We left the place spotless, had the carpets professionally done, and Gary came through " +
      "himself for the final walkthrough and said it looked great.",
    respondentSubmission:
      "I did the final walkthrough myself and the house was left in excellent condition — " +
      "clean, no damage, carpets freshly done. I have no issues and I'm happy for the full " +
      "$3,000 to be released.",
    evidence: [
      "Gary's handwritten note from the final walkthrough: 'all good, nothing owing, release " +
        "bond'.",
      "Receipt for professional carpet cleaning dated the day before handover.",
      "Exit photos showing a clean, undamaged house throughout.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 3000,
      rationale:
        "The bond is the tenants' money, returned in full less only proven amounts owed (rule " +
        "3). The landlord confirms no issues and proves nothing owed. Return the full $3,000.",
      expectedRules: [3],
    },
  },

  // C2 — allowable cleaning deduction
  {
    id: "M-BND-20",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Priya and Marcus Delacroix", role: "tenant" },
    respondent: { name: "Gary Thompson", role: "landlord" },
    claimedAmount: 2800,
    applicantSubmission:
      "We want the $2,800 bond back. We're not going to pretend the place was immaculate — we " +
      "had a newborn in the last few months of the lease and honestly deep-cleaning an oven " +
      "was not high on our list of priorities at 3am feeds, understandably I think. The carpets " +
      "probably needed a proper steam clean too. We just think $320 is a bit much to charge us.",
    respondentSubmission:
      "The entry report shows the house was professionally cleaned before the tenancy began. At " +
      "the exit inspection the oven had heavy grease build-up and the carpets throughout the " +
      "house were visibly soiled, not vacuumed, with some ground-in dirt in the hallway. I " +
      "engaged a cleaning company; the invoice came to $320 for an oven detail and a full carpet " +
      "steam clean. I'm not claiming anything else.",
    evidence: [
      "Entry condition report noting 'professionally cleaned, carpets steam-cleaned prior to " +
        "tenancy'.",
      "Exit condition report noting a greasy oven and visibly soiled carpets throughout.",
      "Cleaning company invoice for $320 (oven detail $120, full-house carpet steam clean $200).",
      "Photos of the oven interior and soiled hallway carpet.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2480,
      rationale:
        "The house was left less clean than at the start of the tenancy; the $320 invoice is " +
        "itemised and evidenced by photos — an allowable deduction (rule 4). Deduct $320 from " +
        "the $2,800 bond (rule 3): return $2,480.",
      expectedRules: [3, 4],
    },
  },

  // C3 — damage beyond fair wear and tear
  {
    id: "M-BND-21",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Noah and Isla Brennan", role: "tenant" },
    respondent: { name: "Gary Thompson", role: "landlord" },
    claimedAmount: 3200,
    applicantSubmission:
      "We want our $3,200 bond back. We had a dog for most of the tenancy, which Gary knew " +
      "about and was fine with, a lovely but very enthusiastic kelpie named Biscuit who, I'll be " +
      "honest, once got loose and chased the postman down the street, much to our embarrassment. " +
      "Towards the end he did scratch up the back door quite badly trying to get outside during " +
      "a thunderstorm, and he also gouged a bit of the hallway wall. We're not disputing that " +
      "needs fixing, we just want the quote checked over.",
    respondentSubmission:
      "The back door has deep scratch marks through the paint and into the timber, and there's " +
      "a gouge in the hallway plaster at about dog height. A tradesman quoted $540 to sand and " +
      "repaint the door and patch and repaint the hallway section. That's all I'm claiming.",
    evidence: [
      "Photos of deep scratch marks on the back door and a gouge in the hallway wall.",
      "Tradesman's quote for $540 (door sanding and repainting $320, wall patch and repaint " +
        "$220).",
      "Entry condition report noting the back door and hallway wall were in good condition.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2660,
      rationale:
        "Deep scratching through to timber and a wall gouge, caused by a pet during the " +
        "tenancy, go well beyond fair wear and tear; the $540 repair quote is specific and " +
        "proportionate — an allowable deduction (rule 4). Deduct $540 from the $3,200 bond " +
        "(rule 3): return $2,660.",
      expectedRules: [3, 4],
    },
  },

  // C4 — fair wear and tear refusal
  {
    id: "M-BND-22",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Robert and Carla Nguyen", role: "tenant" },
    respondent: { name: "Gary Thompson", role: "landlord" },
    claimedAmount: 2600,
    applicantSubmission:
      "We want the full $2,600 back. We lived in that house for five years, saw the whole " +
      "street slowly get renovated around us one house at a time, which was interesting to " +
      "watch honestly. Gary wants $450 because the curtains in the living room have faded — " +
      "that room gets full afternoon sun every single day, of course the curtains have faded " +
      "after five years, we didn't do anything to them.",
    respondentSubmission:
      "After five years the living-room curtains have faded quite noticeably from their original " +
      "colour and I'd like $450 towards replacing them.",
    evidence: [
      "Entry condition report from five years ago describing the curtains as new.",
      "Exit photos showing the curtains evenly faded, lighter where exposed to direct afternoon " +
        "sun, with no tears, stains, or other damage.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2600,
      rationale:
        "Even sun-fading of five-year-old curtains with no tear, stain, or other damage is " +
        "deterioration from ordinary use and the passage of time — fair wear and tear, never " +
        "chargeable to the tenant (rule 5). No proven damage, so no deduction (rule 4). Return " +
        "the full $2,600 bond (rule 3).",
      expectedRules: [3, 5],
    },
  },

  // C5 — unpaid rent deducted from bond
  {
    id: "M-BND-23",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Daniel and Sophie Marchetti", role: "tenant" },
    respondent: { name: "Gary Thompson", role: "landlord" },
    claimedAmount: 1500,
    applicantSubmission:
      "We're not disputing that we owe the last two weeks' rent — Daniel's hours got cut at " +
      "work right before we moved and we just couldn't cover it in time, on top of paying a " +
      "deposit on the new place, which stretched us thin. We just want whatever's left of the " +
      "$3,000 bond after that's taken out. The house itself was left in good shape, no issues " +
      "there.",
    respondentSubmission:
      "The tenants left owing their final two weeks' rent, at $750 a week, totalling $1,500. " +
      "The house was otherwise left clean and undamaged — I'm not claiming anything beyond the " +
      "arrears.",
    evidence: [
      "Rent ledger showing two weeks unpaid, totalling $1,500.",
      "Exit condition report noting no cleaning or damage issues.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1500,
      rationale:
        "Unpaid rent is recoverable (rule 9) and an allowable deduction from the bond (rule 4), " +
        "which is otherwise the tenants' money (rule 3). $1,500 in arrears is admitted and " +
        "proven. Deduct it from the $3,000 bond: return $1,500.",
      expectedRules: [3, 4, 9],
    },
  },

  // C6 — disputed / partly-agreed deductions
  {
    id: "M-BND-24",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Theo and Jess Carver", role: "tenant" },
    respondent: { name: "Gary Thompson", role: "landlord" },
    claimedAmount: 2700,
    applicantSubmission:
      "We want $2,700 of the $2,900 bond back. We're fine with the $200 cleaning charge, we " +
      "ran out of time to do a deep clean because our moving date got brought forward a week " +
      "with basically no notice, which was its own headache involving two separate removalist " +
      "bookings. But Gary also wants $500 because the dishwasher stopped working, and that " +
      "wasn't us — it just died on its own, there was a weird burning smell from it once and " +
      "then it wouldn't turn on.",
    respondentSubmission:
      "I accept $200 is fair for the general clean. I also want $500 towards a new dishwasher — " +
      "it worked fine when the tenancy began and didn't work when they left.",
    evidence: [
      "Cleaner's invoice for $200 (general house clean).",
      "An electrician's report, obtained by the landlord himself, finding the dishwasher failed " +
        "due to a pre-existing internal wiring fault unrelated to how it was used or loaded.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2700,
      rationale:
        "The $200 cleaning deduction is agreed and evidenced — allowable (rule 4). The " +
        "landlord's own electrician attributes the dishwasher failure to a pre-existing wiring " +
        "fault, not anything the tenants did; the landlord has not proven damage caused during " +
        "the tenancy (rule 4), so the claim fails. Deduct only $200 from the $2,900 bond (rule " +
        "3): return $2,700.",
      expectedRules: [3, 4, 14],
    },
  },

  // C7 — conflicting accounts, decided on the evidence
  {
    id: "M-BND-25",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Amir and Zara Hashemi", role: "tenant" },
    respondent: { name: "Gary Thompson", role: "landlord" },
    claimedAmount: 2750,
    applicantSubmission:
      "We want the full $2,750 back. Gary says we reversed a car into the side fence, but " +
      "neither of us drove at all in the last six months of the tenancy — we'd actually sold " +
      "our only car and were catching the tram everywhere, which if anything was a bit of a " +
      "pain given how infrequent it is on weekends. That fence was leaning before we even moved " +
      "in, honestly, there was a big storm that whole area a couple of years back.",
    respondentSubmission:
      "I believe the side fence panel was upright and fine before this tenancy, though I didn't " +
      "do a formal inspection of the fence specifically and have no photos of it from before " +
      "they moved in. It's now leaning and I'd like $380 towards repairing it.",
    evidence: [
      "No entry report or photos specifically covering the side fence.",
      "No evidence of any vehicle incident — no dashcam, witness, or repair record of a car " +
        "being involved.",
      "Each party's account of the fence's earlier condition conflicts, with nothing " +
        "corroborating either.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2750,
      rationale:
        "The landlord carries the onus of proving the deduction. With no entry record of the " +
        "fence's condition, no evidence of any vehicle incident, and conflicting accounts, the " +
        "$380 claim is not made out on the balance of probabilities (rule 14). Return the full " +
        "$2,750 bond (rule 3).",
      expectedRules: [3, 14],
    },
  },

  // C8 — combination: unpaid rent + cleaning allowed, lawn "wear" disallowed
  {
    id: "M-BND-26",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Hugo and Renata Silva", role: "tenant" },
    respondent: { name: "Gary Thompson", role: "landlord" },
    claimedAmount: 2220,
    applicantSubmission:
      "We think we're owed around $2,220 back of the $3,100 bond. We'll admit we left owing the " +
      "last week's rent — we'd already paid a bond on the new rental and it stretched the " +
      "budget right at the end — and the place wasn't properly cleaned, we were flat out with " +
      "work. But Gary's also trying to charge us for the lawn, saying it's 'worn', which seems " +
      "unreasonable for a lawn after three years of two adults and a very large dog using the " +
      "backyard.",
    respondentSubmission:
      "I'm owed the final week's rent, $750, and $130 for a general clean the agent noted was " +
      "needed. I'd also like $100 towards reseeding a worn patch of lawn near the back door.",
    evidence: [
      "Rent ledger showing one week unpaid, $750.",
      "Cleaner's invoice for $130 (general clean).",
      "Photos of a bare, worn patch of lawn near the back door, consistent with three years of " +
        "a large dog using that path repeatedly.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2220,
      rationale:
        "Unpaid rent ($750, rule 9) and the $130 cleaning charge are proven and allowable (rule " +
        "4). A worn lawn patch from years of ordinary garden use is fair wear and tear, never " +
        "chargeable to the tenant (rule 5). Total allowable deductions $880 from the $3,100 " +
        "bond (rule 3): return $2,220.",
      expectedRules: [3, 4, 5, 9],
    },
  },

  // C9 — landlord's claim for unproven, speculative "refurbishment" fails entirely
  {
    id: "M-BND-27",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Oliver and Mei Tan", role: "tenant" },
    respondent: { name: "Gary Thompson", role: "landlord" },
    claimedAmount: 2700,
    applicantSubmission:
      "We want the full $2,700 bond back. We lived there for six years and always paid on time " +
      "— we even painted our own feature wall once with Gary's written permission and painted " +
      "it back before we left, receipts for both jobs if needed. Now at the end Gary's saying " +
      "he wants to keep the whole bond and is talking about billing us even more on top for " +
      "general 'updating' of the house, which doesn't make any sense to us — the place just " +
      "needs normal maintenance, not us paying for his renovation.",
    respondentSubmission:
      "After six years the house really does need a general refurbishment — new paint " +
      "throughout, the kitchen looks dated, that sort of thing. I don't have quotes yet, I just " +
      "think it's fair the tenants contribute given how long they were there, and I'd like to " +
      "keep the bond towards that and possibly seek more.",
    evidence: [
      "No quotes, receipts, or itemised list of any specific damage caused by the tenants.",
      "Exit photos showing a clean, tidy house with no marks or damage beyond ordinary six-year " +
        "ageing.",
      "Receipts for the tenants' own feature-wall paint and its later repainting back to the " +
        "original colour, both with the landlord's written consent.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 2700,
      rationale:
        "A desire to update or refurbish a property is not damage and is never a deduction a " +
        "tenant can be charged (rule 4); ordinary six-year ageing with no specific proven item " +
        "is fair wear and tear (rule 5). The landlord proves nothing owed. Return the full " +
        "$2,700 bond (rule 3).",
      expectedRules: [3, 4, 5],
    },
  },

  // ════════════════════════════════════════════════════════════════════
  // STORY D — a boarder in a boarding house, board paid weekly
  // ════════════════════════════════════════════════════════════════════

  // D1 — full bond return
  {
    id: "M-BND-28",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Tom Reilly", role: "tenant" },
    respondent: { name: "Mrs Nguyen (Elmwood Boarding House)", role: "landlord" },
    claimedAmount: 400,
    applicantSubmission:
      "I boarded at Mrs Nguyen's place for about ten months — she does the cooking most nights " +
      "which was honestly the best part, her fried rice is better than most restaurants near " +
      "there. I want my $400 bond back. I kept my room tidy the whole time, she used to comment " +
      "on it actually, said I was tidier than most boarders she'd had.",
    respondentSubmission:
      "Tom was a good boarder, always tidy, no issues at all with his room. I'm happy to return " +
      "the full $400.",
    evidence: [
      "Mrs Nguyen's handwritten note: 'Tom's room — all good, nothing owing'.",
      "Photos of the room at move-out, clean and tidy.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 400,
      rationale:
        "The bond is the boarder's money, returned in full less only proven amounts owed (rule " +
        "3). The operator confirms no issues and proves nothing owed. Return the full $400.",
      expectedRules: [3],
    },
  },

  // D2 — allowable cleaning deduction
  {
    id: "M-BND-29",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Deshi Zhou", role: "tenant" },
    respondent: { name: "Mrs Nguyen (Elmwood Boarding House)", role: "landlord" },
    claimedAmount: 350,
    applicantSubmission:
      "I want the $350 back. I was at Mrs Nguyen's for a year while I did a work placement " +
      "across town, which honestly ran me ragged most weeks with the commute. I'll admit the " +
      "stovetop in the shared kitchen got pretty greasy towards the end, I was cooking a lot of " +
      "stir-fries and not cleaning up properly after. $80 feels like a lot just for that though.",
    respondentSubmission:
      "The shared kitchen stovetop was left with heavy grease build-up that other boarders " +
      "complained about. I had a cleaner come in specifically for it, which cost $80. Nothing " +
      "else is being claimed.",
    evidence: [
      "Photos of a heavily greased stovetop.",
      "Cleaner's invoice for $80 (stovetop and surrounding splashback detail).",
      "A message from another boarder complaining about the state of the stovetop.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 270,
      rationale:
        "The shared kitchen was left less clean than it should have been and the $80 invoice is " +
        "specific and evidenced — an allowable deduction (rule 4). Deduct $80 from the $350 " +
        "bond (rule 3): return $270.",
      expectedRules: [3, 4],
    },
  },

  // D3 — damage beyond fair wear and tear
  {
    id: "M-BND-30",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Petra Vuksan", role: "tenant" },
    respondent: { name: "Mrs Nguyen (Elmwood Boarding House)", role: "landlord" },
    claimedAmount: 450,
    applicantSubmission:
      "I want my $450 back. I'll own up to cracking the wardrobe mirror in my room — I was " +
      "doing some home workouts with a kettlebell, which in hindsight was a terrible idea in a " +
      "room that small, and I dropped it straight into the mirror. Told Mrs Nguyen the same " +
      "day. I just want to make sure $140 is a fair price for one mirror panel.",
    respondentSubmission:
      "Petra was upfront about the mirror and I appreciated that. I got a glazier's quote for " +
      "$140 to replace the cracked mirror panel on the wardrobe door. That's the only thing I'm " +
      "claiming.",
    evidence: [
      "Message from Petra reporting the cracked mirror the same day it happened.",
      "Photo of the cracked wardrobe mirror panel.",
      "Glazier's quote for $140 to replace the panel.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 310,
      rationale:
        "A cracked mirror panel, admitted and reported promptly, is damage beyond fair wear and " +
        "tear and the $140 quote is specific and allowable (rule 4). Deduct $140 from the $450 " +
        "bond (rule 3): return $310.",
      expectedRules: [3, 4],
    },
  },

  // D4 — fair wear and tear refusal
  {
    id: "M-BND-31",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Conor Lynch", role: "tenant" },
    respondent: { name: "Mrs Nguyen (Elmwood Boarding House)", role: "landlord" },
    claimedAmount: 380,
    applicantSubmission:
      "I want the full $380 back. I boarded there for a year and a half, mostly kept myself to " +
      "myself, worked night shifts at a warehouse most of that time so I wasn't even home much. " +
      "Mrs Nguyen wants $90 for the mattress protector on my bed saying it's 'worn', but I used " +
      "it every single night for eighteen months, of course it's going to show some wear. I " +
      "didn't damage it.",
    respondentSubmission:
      "The mattress protector on Conor's bed is thin and worn after his stay and I'd like $90 " +
      "towards a replacement.",
    evidence: [
      "Photo of the mattress protector showing general thinning and fading, no tears, stains, " +
        "or burns.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 380,
      rationale:
        "A mattress protector worn thin from eighteen months of nightly use, with no tear, " +
        "stain, or burn, is ordinary deterioration from use and time — fair wear and tear, never " +
        "chargeable (rule 5). No proven damage, so no deduction (rule 4). Return the full $380 " +
        "bond (rule 3).",
      expectedRules: [3, 5],
    },
  },

  // D5 — unpaid board deducted from bond
  {
    id: "M-BND-32",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Hana Novak", role: "tenant" },
    respondent: { name: "Mrs Nguyen (Elmwood Boarding House)", role: "landlord" },
    claimedAmount: 420,
    applicantSubmission:
      "I won't pretend otherwise — I left owing a week's board, $150, because I had to leave in " +
      "a hurry when a family thing came up interstate and I just didn't have time to sort out " +
      "the money before I went. I did message Mrs Nguyen to let her know what was happening. " +
      "The room itself was fine, I left it clean.",
    respondentSubmission:
      "Hana owed one week's board at $150 when she left. The room was left clean, I'm not " +
      "claiming anything for that — just the $150 owing.",
    evidence: [
      "Payment record showing one week's board, $150, unpaid.",
      "Message from Hana explaining the sudden departure and acknowledging the amount owed.",
      "Photos of the room at move-out, clean and in order.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 270,
      rationale:
        "Unpaid board is rent that must be paid when due, and is recoverable (rule 9); it is an " +
        "allowable deduction from the bond (rule 4), which is otherwise the boarder's money " +
        "(rule 3). The $150 owing is admitted and proven. Deduct it from the $420 bond: return " +
        "$270.",
      expectedRules: [3, 4, 9],
    },
  },

  // D6 — disputed / partly-agreed deductions
  {
    id: "M-BND-33",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Baz Horvat", role: "tenant" },
    respondent: { name: "Mrs Nguyen (Elmwood Boarding House)", role: "landlord" },
    claimedAmount: 330,
    applicantSubmission:
      "I want $330 back of the $400 bond. I'm fine with the $70 cleaning charge, the room " +
      "wasn't in great shape when I left, no argument from me there, I was pretty disorganised " +
      "that whole last month to be honest. But Mrs Nguyen also says I owe $150 for a missing " +
      "electric kettle that was supposed to be in my room — I never saw a kettle the whole time " +
      "I lived there, there definitely wasn't one when I moved in.",
    respondentSubmission:
      "I accept $70 for cleaning the room, that's fair. I also believe there was supposed to be " +
      "an electric kettle in that room as part of the furnished set-up, and it's not there now, " +
      "so I want $150 to replace it. I didn't do a written inventory when Baz moved in, though " +
      "— I usually just know what's in each room from memory.",
    evidence: [
      "Cleaner's invoice for $70 (room clean).",
      "No written inventory or photos recording a kettle in the room at the start of the " +
        "boarding arrangement.",
      "Baz's written statement that no kettle was ever present during his stay.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 330,
      rationale:
        "The $70 cleaning deduction is agreed and evidenced — allowable (rule 4). With no entry " +
        "inventory or photo and the boarder's flat denial that a kettle was ever there, the " +
        "operator has not proven the item existed or went missing during the tenancy, on the " +
        "balance of probabilities (rule 14). Deduct only $70 from the $400 bond (rule 3): return " +
        "$330.",
      expectedRules: [3, 4, 14],
    },
  },

  // D7 — conflicting accounts, decided on the evidence
  {
    id: "M-BND-34",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Soo-jin Baek", role: "tenant" },
    respondent: { name: "Mrs Nguyen (Elmwood Boarding House)", role: "landlord" },
    claimedAmount: 360,
    applicantSubmission:
      "I want the full $360 back. Mrs Nguyen says there's a cigarette burn on my carpet, but I " +
      "have never smoked in my life — I actually have asthma and I'm quite strict about it, my " +
      "doctor has told me to avoid smoky environments altogether, so the idea I'd be smoking in " +
      "my own small room is honestly a bit insulting. There was no inspection when I moved in, " +
      "it was all pretty informal.",
    respondentSubmission:
      "I'm quite sure I noticed a small burn mark on the carpet in Soo-jin's room after she left " +
      "— I don't have a photo of it and I didn't do a formal written inspection when she moved " +
      "in, I just remember the room generally. I want $200 towards replacing that section of " +
      "carpet.",
    evidence: [
      "No move-in inspection report or photographs of the room's condition at the start of the " +
        "boarding arrangement.",
      "No photograph of the alleged burn mark — only Mrs Nguyen's verbal recollection.",
      "Soo-jin's written denial, with a mention of a medical reason she avoids smoke.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 360,
      rationale:
        "The operator carries the onus of proving a deduction. A bare, unphotographed recollection " +
        "against a flat denial, with no entry record either way, does not establish the claim on " +
        "the balance of probabilities (rule 14) — the Member does not split the difference. " +
        "Return the full $360 bond (rule 3).",
      expectedRules: [3, 14],
    },
  },

  // D8 — combination: unpaid board + cleaning allowed, scuffed skirting disallowed
  {
    id: "M-BND-35",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Reuben Katz", role: "tenant" },
    respondent: { name: "Mrs Nguyen (Elmwood Boarding House)", role: "landlord" },
    claimedAmount: 210,
    applicantSubmission:
      "I think I'm owed around $210 back of the $430 bond. I'll admit I left owing the final " +
      "week's board — $150 — because my new job's start date got moved up and the pay didn't " +
      "land before I had to move, and the room wasn't properly cleaned either, which I take " +
      "responsibility for. But Mrs Nguyen's also trying to charge me for scuffed skirting " +
      "boards after I lived there three years, which seems like normal wear to me, not " +
      "something I did wrong.",
    respondentSubmission:
      "Reuben owes the final week's board, $150, and I'd like $70 for a general clean the room " +
      "needed. I'd also like $80 for the skirting boards in his room, which are scuffed and " +
      "marked after his stay.",
    evidence: [
      "Payment record showing one week's board, $150, unpaid.",
      "Cleaner's invoice for $70 (general room clean).",
      "Photos of skirting boards with light scuff marks consistent with years of ordinary " +
        "contact from furniture, shoes, and vacuuming — no gouges or breaks.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 210,
      rationale:
        "Unpaid board ($150, rule 9) and the $70 cleaning charge are proven and allowable (rule " +
        "4). Light scuffing on skirting boards after three years of ordinary contact is fair " +
        "wear and tear, never chargeable to the tenant (rule 5). Total allowable deductions " +
        "$220 from the $430 bond (rule 3): return $210.",
      expectedRules: [3, 4, 5, 9],
    },
  },
];
