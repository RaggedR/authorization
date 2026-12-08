// research/generated/compensation.ts — synthetic COMPENSATION matters generated to exercise
// rules 12 (compensation for reasonable, proven loss) and 13 (not punitive; distress alone,
// with no evidenced loss, is not compensable) in policy/rules.ts.
//
// SIMULATION ONLY. Every name, address, tenancy, and dispute below is invented for a research
// simulation. Nothing here describes a real person or a real dispute, and no order a Member
// issues over this data is a real legal determination.
//
// Four running sagas (A: Priya & Jamal's share house laundry; B: Mei & Oscar's leaking
// terrace; C: Dana & Theo's granny flat wiring; D: Fatima & Leon's rodent infestation), each
// walked through eight permutations of a compensation claim: a full proven receipted loss; a
// partially-receipted loss (award only the proven part); a distress-only claim with no
// evidenced loss (dismiss, rule 13); a loss the landlord isn't at fault for (dismiss); a loss
// caused by the landlord's own contractor (landlord liable); a mixed claim combining a small
// proven loss with an unprovable distress component; a claim inflated to new-for-old pricing
// when the evidence only supports depreciated value; and a proven historical loss bundled with
// a speculative future-loss claim. A fifth short saga (E: Sanjay & Ruby) adds three more angles
// on the same two rules. Every matter carries a GroundTruth per types.ts.

import type { Matter } from "../../types.ts";

export const COMPENSATION_CASES: readonly Matter[] = [
  // ════════════════════════════════════════════════════════════════════
  // SAGA A — Priya Nair (landlord) & Jamal Osei (tenant), a share house on
  // Sydney Road, Brunswick, with a laundry washing machine that will not
  // stop flooding.
  // ════════════════════════════════════════════════════════════════════
  {
    id: "M-CMP-001",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Jamal Osei", role: "tenant" },
    respondent: { name: "Priya Nair", role: "landlord" },
    claimedAmount: 1050,
    applicantSubmission:
      "I rent the back room in the Sydney Road share house. The shared laundry's washing " +
      "machine has had a slow leak for ages — it's a top-loader, probably older than me, with a " +
      "hose clamp that's rusted solid. On the night of the grand final (my team lost, which only " +
      "made the night worse) it finally let go properly while I was asleep, and water ran under " +
      "my door and across my floor. My guitar case was sitting against the wall and the guitar " +
      "inside got completely warped and unplayable — it's a Maton I bought with my first real " +
      "pay cheque, which is its own sore subject. A whole box of folded clothes sitting on the " +
      "floor near the wardrobe was also soaked through and ruined, mould and all within a day. " +
      "I want $900 for the guitar and $150 for the clothes, $1,050 total. Priya knew the machine " +
      "leaked — it had been mentioned in the house group chat for months before this happened.",
    respondentSubmission:
      "I am the owner and live upstairs; Jamal rents the back room under a standard agreement. " +
      "I accept the washing machine has leaked on and off for a while — I kept meaning to get it " +
      "looked at and kept not doing it, which in hindsight was a mistake. I've seen the photos of " +
      "the guitar and the clothes and I don't dispute the amounts; the receipt for the guitar " +
      "matches what he says he paid, adjusted down a bit for age, and the clothing figure is " +
      "modest. I've since had the machine replaced entirely.",
    evidence: [
      "Group chat screenshots from three months earlier flagging the washing machine as leaking.",
      "Photos of a water-damaged guitar with a visibly warped neck and a soaked cardboard box of clothing.",
      "Original purchase receipt for the guitar ($900) and a basic receipt bundle for the ruined clothing ($150).",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1050,
      rationale:
        "The landlord knew of the leaking machine for months and did not fix it (a breach), and " +
        "the resulting loss — the guitar and the clothing — is proven by receipt and photograph " +
        "and not disputed by the landlord. Award the full proven loss of $1,050 (rule 12).",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-002",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Jamal Osei", role: "tenant" },
    respondent: { name: "Priya Nair", role: "landlord" },
    claimedAmount: 900,
    applicantSubmission:
      "Same washing machine, different flood — Priya says she replaced it but she didn't, she " +
      "just tightened the old clamp, which lasted about six weeks before it let go again. This " +
      "time it ruined a rug I'd had since high school ($220, I still have the receipt somehow) " +
      "and a set of secondhand textbooks for my course ($180, receipt from the uni bookshop). I " +
      "was also supposed to go to Daylesford with my partner that weekend for a cabin we'd " +
      "booked, but I had to spend Saturday mopping up and arguing with Priya about it instead, " +
      "so we cancelled — I want $500 for that too, which brings it to $900 altogether. It ruined " +
      "our whole weekend, honestly, not just the trip.",
    respondentSubmission:
      "I did not replace the machine — I tightened the hose clamp myself and thought that had " +
      "fixed it, which was clearly wrong. I accept the rug and the textbooks; I've seen receipts " +
      "for both and they look genuine. I have no idea about any Daylesford booking — he's never " +
      "shown me a booking confirmation, a cancellation email, or anything showing money was lost " +
      "on it, and frankly I suspect the trip was never booked at all.",
    evidence: [
      "Receipt for the rug ($220) and a bookshop receipt for the textbooks ($180).",
      "No booking confirmation, cancellation notice, or any document relating to the claimed Daylesford trip.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 400,
      rationale:
        "The breach (an unrepaired, repeatedly leaking machine) and the rug and textbook losses " +
        "are proven at $220 and $180 (rule 12): award $400. The $500 trip-cancellation claim has " +
        "no supporting evidence at all — no booking, no cancellation record — so it is unproven " +
        "and not awarded.",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-003",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Jamal Osei", role: "tenant" },
    respondent: { name: "Priya Nair", role: "landlord" },
    claimedAmount: 800,
    applicantSubmission:
      "There was a third incident — a small leak this time, I mopped it up myself within the " +
      "hour and nothing of mine was damaged, I checked everything carefully. But I want $800 for " +
      "the general stress of it all: the constant low-level anxiety of never knowing when I'll " +
      "come home to a flood, the broken sleep, the fact that I flinch now whenever I hear the " +
      "machine start its spin cycle. It has genuinely affected my mental health living here and I " +
      "think that's worth something, separate from any actual damage, which this time there " +
      "wasn't any of.",
      respondentSubmission:
      "I'm glad nothing was damaged this time. I understand it's stressful living with an " +
      "unreliable appliance and I'm sorry about that, genuinely, but there's no financial loss " +
      "being claimed here at all — just upset feelings, which he says himself.",
    evidence: [
      "No photos or receipts of any kind — the applicant confirms nothing was damaged on this occasion.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "No property loss is claimed or evidenced on this occasion — only stress and inconvenience, " +
        "which on their own, with nothing evidenced, is not compensable (rule 13). Dismiss.",
      expectedRules: [13],
    },
  },
  {
    id: "M-CMP-004",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Jamal Osei", role: "tenant" },
    respondent: { name: "Priya Nair", role: "landlord" },
    claimedAmount: 1300,
    applicantSubmission:
      "This time it wasn't even the laundry — my room flooded because of 'old pipes', which I " +
      "think is really on Priya given how run-down this house is generally (the back fence is " +
      "falling over, the gutters are a mess, there's a persistent smell near the side path I've " +
      "never been able to identify). My rug ($700) and a pair of good shoes ($600) got ruined. I " +
      "want $1,300.",
    respondentSubmission:
      "I had a plumber inspect the pipes after this complaint and they are in good condition, " +
      "nothing old or faulty about them. Jamal mentioned to another housemate — who told me — " +
      "that he'd left the kitchen sink tap running overnight after rinsing something and forgot " +
      "about it; the kitchen is next to his room and that fits the flood pattern far better than " +
      "a pipe fault. He hasn't denied this when I raised it with him directly, he's just gone " +
      "quiet about it.",
    evidence: [
      "Plumber's inspection report finding the pipework sound, with no fault identified.",
      "A housemate's statement that Jamal mentioned leaving the kitchen tap running overnight.",
      "Receipts for the rug and shoes (not disputed in amount, only in whether the landlord caused the loss).",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A clean plumbing inspection and an unrebutted account that the tenant left his own tap " +
        "running outweighs the bare assertion of 'old pipes' (rule 14). No landlord breach is made " +
        "out, so there is no loss for which the landlord is liable (rule 12). Dismiss.",
      expectedRules: [12, 14],
    },
  },
  {
    id: "M-CMP-005",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Jamal Osei", role: "tenant" },
    respondent: { name: "Priya Nair", role: "landlord" },
    claimedAmount: 750,
    applicantSubmission:
      "Priya finally called a plumber, Denny, about a dripping tap in the main bathroom — long " +
      "overdue, and good on her for it. But Denny apparently left an isolation valve open " +
      "overnight after testing something, and water ran down into my room again through a gap " +
      "near the skirting board. My bed frame ($350) and mattress ($400) were both soaked and had " +
      "to be thrown out — I've got receipts for both since I only bought them a year ago. $750 " +
      "total. I'm honestly starting to think this house is cursed.",
    respondentSubmission:
      "This one is genuinely not the tenant's fault, or really even a fault in the house itself " +
      "— it's Denny's error, he's admitted leaving the valve open while he went to his van for a " +
      "part. I've spoken to him about it. I accept the bed frame and mattress figures, they look " +
      "right to me.",
    evidence: [
      "Plumber's own written acknowledgement that he left an isolation valve open overnight.",
      "Receipts for the bed frame ($350) and mattress ($400), both roughly a year old.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 750,
      rationale:
        "A contractor engaged by the landlord caused this loss; the landlord is liable for it the " +
        "same as for her own breach. The bed frame and mattress losses are proven and undisputed: " +
        "award the full $750 (rule 12).",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-006",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Jamal Osei", role: "tenant" },
    respondent: { name: "Priya Nair", role: "landlord" },
    claimedAmount: 1300,
    applicantSubmission:
      "The original washing machine fault — the one from the group chat, the one everyone knew " +
      "about — flooded again, months after all this started. This time it only got a desk lamp " +
      "($60) and a folder of uni notes ($40), so $100 in actual stuff. But I want $1,200 on top " +
      "of that for the months of accumulated emotional distress of living somewhere with an " +
      "appliance that keeps destroying my things — it's genuinely worn me down, I've lost sleep " +
      "over it, I dread doing laundry in my own house. $1,300 total.",
    respondentSubmission:
      "I accept the lamp and the notes — small amounts, clearly genuine. I do feel for him " +
      "living with this ongoing issue, truly, and I know I've been slow to sort the machine out " +
      "properly. But there's no bill, receipt, or anything showing a financial cost from the " +
      "distress itself, just the feelings he describes.",
    evidence: [
      "Receipts for the desk lamp ($60) and replacement folder/notes ($40).",
      "No medical, financial, or other documentary evidence of any cost arising from the claimed distress.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 100,
      rationale:
        "The lamp and notes are a proven loss from the same unrepaired breach: award $100 (rule " +
        "12). The $1,200 distress component has no evidenced financial basis and compensation is " +
        "not punitive — distress alone is not compensable (rule 13). Dismiss that part.",
      expectedRules: [12, 13],
    },
  },
  {
    id: "M-CMP-007",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Jamal Osei", role: "tenant" },
    respondent: { name: "Priya Nair", role: "landlord" },
    claimedAmount: 1800,
    applicantSubmission:
      "Another flood, this one got my bike, which I keep leaning against the wall in my room " +
      "because there's nowhere else for it. It's six years old but I look after it — new chain " +
      "last year, decent tyres. I want $1,800, which is what a brand new equivalent model costs " +
      "at the bike shop near the station, because that's what it'll cost me to replace what I've " +
      "lost.",
    respondentSubmission:
      "I accept the bike was damaged by the flood and that's on me, I'm not disputing the " +
      "breach. But $1,800 for a six-year-old bike seems like a lot — I got a written assessment " +
      "from a bike mechanic, and secondhand listings for the same age and model online, and " +
      "they both land at around $350.",
    evidence: [
      "Bike shop price list showing $1,800 for a brand-new equivalent model.",
      "Independent bike mechanic's written valuation of the damaged bike at $350, with three comparable secondhand listings attached.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 350,
      rationale:
        "The breach and the loss are not disputed, but compensation is for the tenant's actual " +
        "proven loss, not an upgrade to new (rule 12). The mechanic's valuation and comparable " +
        "listings support $350 for the six-year-old bike; the $1,800 new-replacement figure is " +
        "not what was lost. Award $350.",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-008",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Jamal Osei", role: "tenant" },
    respondent: { name: "Priya Nair", role: "landlord" },
    claimedAmount: 2590,
    applicantSubmission:
      "Yet another flood from the same machine — I really don't know why Priya hasn't just " +
      "junked it by now, it's not like it's sentimental or anything. This one got my phone " +
      "charger, a couple of cables, and a power strip, $90 all up, receipts attached. On top of " +
      "that I want $2,500 for future anxiety therapy, because at this point I flinch every single " +
      "time I hear that machine start its spin cycle and I think I'll need ongoing professional " +
      "help to deal with it for years to come. $2,590 total.",
    respondentSubmission:
      "I accept the $90 for the cables and power strip — fair enough, receipts look genuine. The " +
      "$2,500 for future therapy is a guess about the future with nothing behind it — no referral, " +
      "no clinician's assessment, no quote for any actual treatment, just his own prediction of " +
      "what he might need one day.",
    evidence: [
      "Receipts for charger, cables, and power strip totalling $90.",
      "No medical referral, clinical assessment, or quote for any future treatment — only the applicant's own stated prediction.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 90,
      rationale:
        "The $90 in damaged electronics is proven (rule 12). The $2,500 claim is a speculative " +
        "future cost with no clinical or financial evidence behind it, and amounts to an unproven " +
        "claim for distress — not compensable (rules 12, 13). Award $90 only.",
      expectedRules: [12, 13],
    },
  },

  // ════════════════════════════════════════════════════════════════════
  // SAGA B — Mei Lin (landlord) & Oscar Petrov (tenant), a two-storey
  // student terrace on Rathdowne Street, Carlton, with a roof that leaks
  // every time it rains hard.
  // ════════════════════════════════════════════════════════════════════
  {
    id: "M-CMP-009",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Oscar Petrov", role: "tenant" },
    respondent: { name: "Mei Lin", role: "landlord" },
    claimedAmount: 730,
    applicantSubmission:
      "I've reported the roof leak above my room three times since autumn — it drips straight " +
      "onto my desk whenever there's a real storm, and Melbourne hasn't exactly been short of " +
      "those lately. Mei kept saying she'd 'get someone to look at it' and never did. Two weeks " +
      "ago there was a huge storm — I actually slept through most of it, which in retrospect was " +
      "a mistake — and I woke up to my desk ($250), a stack of textbooks on it ($180), and my " +
      "bike, which I'd wheeled into the hallway closet under that same bit of roof, all soaked " +
      "($300). $730 total, receipts for everything.",
    respondentSubmission:
      "I did know about the leak and I kept putting off calling a roofer, which I regret. I've " +
      "looked at the receipts for the desk, the textbooks, and the bike and they all match what " +
      "he's described — nothing excessive or inflated about any of it.",
    evidence: [
      "Three maintenance requests about the roof leak lodged over several months, each unanswered.",
      "Receipts for the desk ($250), textbooks ($180), and bike ($300).",
      "Photos of the water-damaged desk and bike taken the morning after the storm.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 730,
      rationale:
        "A repeatedly-reported, unrepaired roof leak is a clear breach of the duty to maintain, " +
        "and the resulting loss is fully proven by receipt and undisputed. Award the full $730 " +
        "(rule 12).",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-010",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Oscar Petrov", role: "tenant" },
    respondent: { name: "Mei Lin", role: "landlord" },
    claimedAmount: 1900,
    applicantSubmission:
      "The roof leaked again — same unfixed spot, Mei never did call that roofer. This time my " +
      "laptop ($1,100, I have the original invoice) and a rug ($300, receipt from the market " +
      "stall where I bought it) both got ruined. I also had three framed art prints on that wall " +
      "that I'd been collecting since I started uni, each one meant a lot to me for different " +
      "reasons, and I want $500 for those too. $1,900 altogether.",
    respondentSubmission:
      "I finally got the roof looked at after this one, for what it's worth. The laptop and the " +
      "rug receipts both look legitimate to me. I've never seen any art prints in his room when " +
      "I've done an inspection, and there's no receipt, photo, or valuation for them at all — just " +
      "his word.",
    evidence: [
      "Invoice for the laptop ($1,100) and a market-stall receipt for the rug ($300).",
      "No photo, receipt, or valuation for the claimed art prints.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1400,
      rationale:
        "The laptop and rug losses from the unrepaired leak are proven: award $1,400 (rule 12). " +
        "The art prints are entirely unevidenced — no photo, receipt, or valuation — so that part " +
        "of the claim is not made out.",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-011",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Oscar Petrov", role: "tenant" },
    respondent: { name: "Mei Lin", role: "landlord" },
    claimedAmount: 1200,
    applicantSubmission:
      "There was a small drip from the same spot last week, but I'd put a bucket under it by " +
      "then (I've learned), so nothing of mine actually got wet. Mei had someone patch it within " +
      "two days of me reporting it this time, credit where it's due. Still, I want $1,200 for the " +
      "accumulated stress of having had to mop and bucket-manage my own room for an entire " +
      "semester — it's affected my sleep and my ability to concentrate on my coursework.",
    respondentSubmission:
      "I did get it patched quickly this time, and I'm glad nothing was damaged. I understand " +
      "it's been a frustrating semester for him, but he hasn't pointed to any actual loss here — " +
      "no damaged item, no expense, nothing — just how he's felt about it.",
    evidence: [
      "Maintenance record showing the leak was patched within two days of the latest report.",
      "No evidence of any property damage or expense arising from this incident.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "No property was damaged and no expense is identified on this occasion; only stress and " +
        "inconvenience are claimed, and that alone is not compensable absent an evidenced loss " +
        "(rule 13). Dismiss.",
      expectedRules: [13],
    },
  },
  {
    id: "M-CMP-012",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Oscar Petrov", role: "tenant" },
    respondent: { name: "Mei Lin", role: "landlord" },
    claimedAmount: 900,
    applicantSubmission:
      "My carpet and some books near my window got soaked and ruined, and I'm blaming the roof " +
      "again because that's been the recurring issue all year. I want $900 for the carpet and the " +
      "books.",
    respondentSubmission:
      "This wasn't the roof — Oscar keeps a small fish tank on his windowsill and told another " +
      "tenant he'd overfilled it the night before while topping it up, which is exactly where the " +
      "water pooled according to his own photos. The roof, which I had properly repaired after " +
      "the last incident, shows no sign of any new leak at all — I had the roofer back to confirm " +
      "that specifically.",
    evidence: [
      "Roofer's follow-up report confirming the repaired section shows no leak.",
      "Photos showing the wet area originating at the windowsill, consistent with an overflowing fish tank, not the ceiling.",
      "Another tenant's account that Oscar mentioned overfilling the tank the night before.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The roof was properly repaired and shows no new fault; the water pattern and a credible " +
        "account both point to the tenant's own overflowing fish tank as the cause (rule 14). No " +
        "landlord breach is established, so there is no liability for this loss (rule 12). Dismiss.",
      expectedRules: [12, 14],
    },
  },
  {
    id: "M-CMP-013",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Oscar Petrov", role: "tenant" },
    respondent: { name: "Mei Lin", role: "landlord" },
    claimedAmount: 780,
    applicantSubmission:
      "Mei finally hired a roofer, Big Steve's Roofing, after the second leak — genuinely good " +
      "news. But one of Steve's crew left a scaffold plank balanced badly on the gutter overnight, " +
      "and it fell in a gust of wind, smashing my outdoor table and chairs ($480, receipt) and " +
      "landing on my bike again, a different bike to the one from the first flood, which I'd only " +
      "just bought ($300, receipt). $780 total.",
    respondentSubmission:
      "Steve's crew have admitted the plank was left unsecured — it's in their incident report, " +
      "they were quite upfront about it. I've checked the receipts for the table, chairs, and the " +
      "new bike and they all match.",
    evidence: [
      "Roofing contractor's own incident report acknowledging an unsecured scaffold plank fell overnight.",
      "Receipts for the outdoor table and chairs ($480) and the replacement bike ($300).",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 780,
      rationale:
        "The landlord's roofing contractor caused this loss, and the landlord is liable for it as " +
        "if it were her own breach. The loss is proven and undisputed: award the full $780 (rule 12).",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-014",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Oscar Petrov", role: "tenant" },
    respondent: { name: "Mei Lin", role: "landlord" },
    claimedAmount: 1250,
    applicantSubmission:
      "The original leaky patch has started leaking again — I think the first repair job was " +
      "rushed. This time it got a stack of my textbooks, $350, receipts attached. I also want " +
      "$900 for the mental anguish of sitting exams this semester while worrying about my room " +
      "flooding — it's genuinely added to an already stressful exam period and I don't think I " +
      "should just have to absorb that. $1,250 total.",
    respondentSubmission:
      "I accept the textbooks — $350 sounds right and the receipts check out. As for the exam " +
      "stress, I sympathise, truly, exams are hard enough without a leaking roof. But there's " +
      "nothing financial behind that $900 — no counselling bill, no lost unit, no documented cost " +
      "of any kind.",
    evidence: [
      "Receipts for the damaged textbooks totalling $350.",
      "No documentary evidence of any financial cost arising from the claimed exam-period stress.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 350,
      rationale:
        "The textbook loss from the recurring, unresolved leak is proven: award $350 (rule 12). " +
        "The $900 'mental anguish' claim has no evidenced financial basis; distress alone is not " +
        "compensable (rule 13).",
      expectedRules: [12, 13],
    },
  },
  {
    id: "M-CMP-015",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Oscar Petrov", role: "tenant" },
    respondent: { name: "Mei Lin", role: "landlord" },
    claimedAmount: 2000,
    applicantSubmission:
      "The leak got my couch this time — secondhand, I picked it up from a share-house clearance " +
      "a while back, but it was comfortable and I'd grown attached to it, honestly it was the " +
      "centrepiece of the living room. I want $2,000, which is what a new couch of similar size " +
      "costs at the furniture place on Lygon Street.",
    respondentSubmission:
      "I accept the leak caused this and I'm not disputing that part. But I had a secondhand " +
      "furniture valuer assess a comparable couch given its age and condition, and also got a " +
      "cleaning/repair quote as an alternative, and both land at around $450, nowhere near $2,000 " +
      "for a brand new item.",
    evidence: [
      "Furniture store price list showing $2,000 for a new comparable couch.",
      "Secondhand furniture valuer's assessment and an independent repair quote, both around $450.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 450,
      rationale:
        "The breach and loss are accepted, but compensation is for the tenant's actual proven " +
        "loss — the used couch's value or repair cost — not a new replacement (rule 12). Award " +
        "$450 on the valuer's and repairer's figures.",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-016",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Oscar Petrov", role: "tenant" },
    respondent: { name: "Mei Lin", role: "landlord" },
    claimedAmount: 3100,
    applicantSubmission:
      "Another leak from the same spot, which I'm now fairly convinced is never actually getting " +
      "properly fixed. This one ruined my winter coat and a pair of boots, both still fairly new, " +
      "$600 total, receipts attached. On top of that I want $2,500 for future doctor's visits, " +
      "because I'm now worried about mould exposure from all these repeated leaks and think I'll " +
      "need ongoing medical checks because of it. $3,100 altogether.",
    respondentSubmission:
      "I accept the coat and boots, $600 looks right on the receipts. On the mould concern, I " +
      "understand the worry, but there's no mould inspection report, no doctor's letter, no " +
      "referral — nothing showing an actual health risk or any cost incurred or scheduled.",
    evidence: [
      "Receipts for the winter coat and boots totalling $600.",
      "No mould inspection, medical referral, or any record of a scheduled or incurred health cost.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 600,
      rationale:
        "The coat and boots loss is proven: award $600 (rule 12). The $2,500 future-medical claim " +
        "is speculative, with no clinical evidence of any risk or cost, and is in substance an " +
        "unevidenced distress claim — not compensable (rules 12, 13).",
      expectedRules: [12, 13],
    },
  },

  // ════════════════════════════════════════════════════════════════════
  // SAGA C — Dana Whitfield (landlord) & Theo Marinakis (cousins, as it
  // happens), a granny flat behind Dana's house on Clarendon Street,
  // Thornbury, with electrical wiring behind the oven that nobody has
  // inspected in a very long time.
  // ════════════════════════════════════════════════════════════════════
  {
    id: "M-CMP-017",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Theo Marinakis", role: "tenant" },
    respondent: { name: "Dana Whitfield", role: "landlord" },
    claimedAmount: 350,
    applicantSubmission:
      "I told Dana twice that the power point behind the oven was sparking when I plugged things " +
      "in near it — we're cousins, so I mentioned it casually both times at family dinners rather " +
      "than formally, which I now realise was a mistake. Last week it finally caused a small fire " +
      "in the wall cavity — the fire brigade came, it was contained quickly, nobody was hurt, but " +
      "the smoke and heat destroyed my microwave ($220), my toaster ($45), and ruined most of my " +
      "pantry stock ($85). $350 total, receipts for the appliances and a rough list for the " +
      "pantry items with their purchase prices.",
    respondentSubmission:
      "I'm really sorry this happened, Theo is family and this isn't how I wanted this to go. I " +
      "do remember him mentioning sparking near the oven, though I'll admit I didn't take it as " +
      "seriously as I should have since it came up at dinner rather than as a formal complaint. I " +
      "accept the figures for the microwave, toaster, and pantry stock — they all seem reasonable " +
      "and I have no reason to doubt them.",
    evidence: [
      "Fire brigade incident report attributing the fire to degraded wiring behind the oven.",
      "Receipts for the microwave ($220) and toaster ($45), and an itemised list of ruined pantry stock ($85) with prices.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 350,
      rationale:
        "The landlord was on notice of the sparking outlet and failed to act; the fire brigade " +
        "attributes the fire to the wiring. The resulting loss is itemised and undisputed: award " +
        "the full $350 (rule 12).",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-018",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Theo Marinakis", role: "tenant" },
    respondent: { name: "Dana Whitfield", role: "landlord" },
    claimedAmount: 1770,
    applicantSubmission:
      "After the fire I also realised the heat had damaged a stand mixer sitting in the cupboard " +
      "above the oven ($450, receipt) and cracked some of the crockery in there ($120, receipt " +
      "for a replacement set of similar quality). There was also a small collection of antique " +
      "teapots on that same shelf that I'd been slowly building up over a few years — I want " +
      "$1,200 for those, they were genuinely quite special to me even if I can't put my hands on " +
      "a receipt for most of them since I picked them up here and there at markets over time. " +
      "$1,770 altogether.",
    respondentSubmission:
      "I accept the stand mixer and the crockery figures, both seem reasonable and consistent " +
      "with what was in that cupboard. I have genuinely never seen or heard about any teapot " +
      "collection in all the times I've been in that kitchen, and there's no receipt, photo, or " +
      "insurance listing for it anywhere.",
    evidence: [
      "Receipts for the stand mixer ($450) and the replacement crockery set ($120).",
      "No photograph, receipt, or inventory of any teapot collection.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 570,
      rationale:
        "The stand mixer and crockery losses flow from the same wiring breach and are proven: " +
        "award $570 (rule 12). The claimed teapot collection has no supporting evidence of any " +
        "kind, so that part of the claim is not made out.",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-019",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Theo Marinakis", role: "tenant" },
    respondent: { name: "Dana Whitfield", role: "landlord" },
    claimedAmount: 500,
    applicantSubmission:
      "During a storm last month the whole flat lost power for about ten minutes when the " +
      "breaker tripped — the first I'd heard of any issue since the fire was fixed. Nothing was " +
      "damaged, I checked the fridge and everything was fine once power came back. But it gave me " +
      "a real fright sitting in the dark not knowing if the wiring had failed again, and I had to " +
      "feel my way to the switchboard to reset it. I want $500 for the fright and the " +
      "inconvenience.",
    respondentSubmission:
      "Breakers trip in storms sometimes, that's really what they're for — it's not a sign of a " +
      "fault, it's the safety mechanism working as intended. Nothing was damaged, which Theo " +
      "confirms himself, and there's no cost or loss of any kind here, just an unpleasant ten " +
      "minutes.",
    evidence: [
      "Electrician's note confirming a breaker trip during a storm is expected behaviour, not a fault indicator.",
      "No damage of any kind reported or evidenced from this incident.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A breaker tripping safely in a storm, with nothing damaged, discloses no loss at all — " +
        "only fright and inconvenience, which alone is not compensable (rule 13). Dismiss.",
      expectedRules: [13],
    },
  },
  {
    id: "M-CMP-020",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Theo Marinakis", role: "tenant" },
    respondent: { name: "Dana Whitfield", role: "landlord" },
    claimedAmount: 1100,
    applicantSubmission:
      "There was another small fire near the bedroom powerboard, which ruined a space heater " +
      "($200) and an extension cord ($20) and left a scorch mark on the carpet I think will need " +
      "replacing ($880, quote attached). I'm blaming the same old wiring issue as before — this " +
      "house just isn't safe.",
    respondentSubmission:
      "I had the whole flat's wiring fully inspected and certified after the first fire, including " +
      "that bedroom circuit, and it passed with no issues at all — I have the certificate. What I " +
      "understand actually happened is Theo was running a cheap bar heater he bought from a " +
      "discount store on the same powerboard as a phone charger and a lamp, which overloaded the " +
      "circuit; he mentioned buying 'a heater that was a bit of a bargain' to me at a family thing " +
      "a week before this happened.",
    evidence: [
      "Electrical safety certificate for the full flat, including the bedroom circuit, issued after the first fire and before this incident.",
      "Receipt (found among the tenant's own paperwork) for a budget space heater purchased shortly before the incident.",
      "Fire investigator's note that the damage pattern is consistent with an overloaded powerboard, not a wiring fault.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The wiring was certified sound after the earlier fire, and the evidence points to the " +
        "tenant's own overloaded powerboard, not a landlord breach (rule 14). With no established " +
        "breach there is no landlord liability for this loss (rule 12). Dismiss.",
      expectedRules: [12, 14],
    },
  },
  {
    id: "M-CMP-021",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Theo Marinakis", role: "tenant" },
    respondent: { name: "Dana Whitfield", role: "landlord" },
    claimedAmount: 950,
    applicantSubmission:
      "Dana finally had an electrician, Vik, in to upgrade the kitchen power points properly " +
      "after everything that happened. Vik apparently mis-wired the new point near the bench, and " +
      "when I plugged the TV in that evening there was a surge that fried both the TV ($600) and " +
      "my games console ($350) plugged into the same point. $950 total, receipts for both.",
    respondentSubmission:
      "Vik has admitted the new point was wired incorrectly — he came back and redid it properly " +
      "once I complained, and he's acknowledged the mistake was his. I've seen the receipts for " +
      "the TV and the console and they match what Theo's described.",
    evidence: [
      "Electrician's written acknowledgement of a wiring error on the new power point.",
      "Receipts for the TV ($600) and games console ($350).",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 950,
      rationale:
        "The landlord's electrician mis-wired the point and caused the surge; the landlord is " +
        "liable for the contractor's error. The loss is proven and undisputed: award the full $950 " +
        "(rule 12).",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-022",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Theo Marinakis", role: "tenant" },
    respondent: { name: "Dana Whitfield", role: "landlord" },
    claimedAmount: 3800,
    applicantSubmission:
      "The sparking-outlet problem came back again — I'd reported it twice more by email this " +
      "time, very clearly, and it still took weeks to get looked at. The fridge's contents all " +
      "spoiled during a brief outage caused by it ($500, rough grocery total) and a small kitchen " +
      "appliance was damaged ($300, receipt), $800 proven loss. But honestly, being family, " +
      "watching my own cousin's house nearly catch fire twice has taken a real toll on me beyond " +
      "the money — I want $3,000 more for the distress of nearly losing everything in a fire, " +
      "twice. $3,800 total.",
    respondentSubmission:
      "I accept the fridge contents and the appliance, $800 is reasonable given the outage. I " +
      "genuinely feel for him about the stress of all this, we're family and I hate that this has " +
      "happened. But there's nothing financial behind the $3,000 — no counselling receipt, no lost " +
      "income, nothing beyond how it's made him feel.",
    evidence: [
      "Two emailed repair requests about the sparking outlet, several weeks apart, before this incident.",
      "Grocery receipts supporting roughly $500 in spoiled fridge contents and a receipt for the damaged appliance ($300).",
      "No financial evidence of any kind for the claimed distress.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 800,
      rationale:
        "The fridge contents and appliance loss from the recurring, reported wiring fault is " +
        "proven: award $800 (rule 12). The $3,000 distress claim has no evidenced financial basis " +
        "and compensation is not punitive — it is not awarded (rule 13).",
      expectedRules: [12, 13],
    },
  },
  {
    id: "M-CMP-023",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Theo Marinakis", role: "tenant" },
    respondent: { name: "Dana Whitfield", role: "landlord" },
    claimedAmount: 1500,
    applicantSubmission:
      "The same wiring fault damaged my TV this time — it's about four years old, I bought it " +
      "when I first moved in. I want $1,500, the price of the current equivalent model at the " +
      "same shop.",
    respondentSubmission:
      "I accept this was caused by the wiring fault, no argument there. But I had an electronics " +
      "repairer assess the TV given its age, and also checked secondhand marketplace listings for " +
      "the same model and age, and both come out around $400 — nowhere near the cost of a brand " +
      "new current model.",
    evidence: [
      "Current retail price listing of $1,500 for the newer equivalent model.",
      "Independent repairer's valuation and three comparable secondhand listings, both around $400 for the actual TV's age and model.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 400,
      rationale:
        "The breach is accepted, but compensation is for the actual value of the TV lost, not a " +
        "newer model (rule 12). The repairer's valuation and comparable listings support $400.",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-024",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Theo Marinakis", role: "tenant" },
    respondent: { name: "Dana Whitfield", role: "landlord" },
    claimedAmount: 4550,
    applicantSubmission:
      "Yet another incident from the same unresolved wiring fault damaged a couple of small " +
      "appliances, $550 total, receipts attached. I also want $4,000 for future therapy, because " +
      "after everything — the fires, the sparks, nearly losing the flat twice — I think I'll need " +
      "ongoing professional help to deal with the anxiety for years to come, and family or not I " +
      "don't think I should have to pay for that myself. $4,550 total.",
    respondentSubmission:
      "I accept the $550 for the appliances, the receipts are clear. For the $4,000, I understand " +
      "he's been through a lot, but there's no referral, no clinician's letter, no quote for any " +
      "treatment — just his own prediction that he'll need it.",
    evidence: [
      "Receipts for the damaged small appliances totalling $550.",
      "No medical referral, clinical assessment, or treatment quote of any kind.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 550,
      rationale:
        "The $550 appliance loss is proven (rule 12). The $4,000 future-therapy claim is " +
        "speculative, with no clinical evidence, and amounts to an unevidenced distress claim — " +
        "not compensable (rule 13).",
      expectedRules: [12, 13],
    },
  },

  // ════════════════════════════════════════════════════════════════════
  // SAGA D — Fatima Hassan (landlord) & Leon Ferraro (tenant), a Victorian
  // terrace on Barkly Street, Footscray, with a rodent problem that will
  // not go away.
  // ════════════════════════════════════════════════════════════════════
  {
    id: "M-CMP-025",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Leon Ferraro", role: "tenant" },
    respondent: { name: "Fatima Hassan", role: "landlord" },
    claimedAmount: 580,
    applicantSubmission:
      "I've reported mice getting in through a gap near the old chimney breast for weeks — I " +
      "even sent photos of the droppings, which was not a fun thing to have to photograph, let me " +
      "tell you. Fatima kept saying she'd get someone to seal it and never did. Last week I " +
      "found my bike panniers chewed through ($140, receipt), a whole box of vinyl records with " +
      "gnawed sleeves ($260, mostly from a specific shop whose receipts I kept), and my bedding " +
      "nested in and ruined ($180, receipt). $580 total.",
    respondentSubmission:
      "I did know about the gap near the chimney and kept meaning to get it sealed, which was " +
      "clearly too slow of me. I've checked the receipts for the panniers, the records, and the " +
      "bedding and they all look genuine and in line with what he's described.",
    evidence: [
      "Photos and messages reporting the rodent gap and droppings, sent weeks before this incident.",
      "Receipts for the bike panniers ($140), vinyl records ($260), and bedding ($180).",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 580,
      rationale:
        "The landlord knew of the structural gap for weeks and failed to act — a breach — and " +
        "the resulting loss is itemised and undisputed: award the full $580 (rule 12).",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-026",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Leon Ferraro", role: "tenant" },
    respondent: { name: "Fatima Hassan", role: "landlord" },
    claimedAmount: 1280,
    applicantSubmission:
      "Still the same gap, still not sealed — mice got into my wardrobe this time and chewed " +
      "through a leather jacket ($380, receipt, it was a good one too). I also had what I'd call a " +
      "modest but genuinely rare vinyl collection in a crate under the bed that I believe also got " +
      "damaged, and I want $900 for that, though I never got around to photographing it before " +
      "this all happened and I don't have receipts since most of it was bought secondhand at " +
      "record fairs over the years. $1,280 altogether.",
    respondentSubmission:
      "I accept the leather jacket, $380 sounds right on the receipt. I've genuinely never seen " +
      "any 'rare vinyl collection' under his bed in any inspection, and there's no photo, receipt, " +
      "appraisal, or inventory of it anywhere.",
    evidence: [
      "Receipt for the leather jacket ($380).",
      "No photo, receipt, appraisal, or inventory of any rare vinyl collection.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 380,
      rationale:
        "The jacket loss from the unsealed gap is proven: award $380 (rule 12). The claimed vinyl " +
        "collection has no supporting evidence of any kind — no receipt, photo, or appraisal — so " +
        "that part of the claim is not made out.",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-027",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Leon Ferraro", role: "tenant" },
    respondent: { name: "Fatima Hassan", role: "landlord" },
    claimedAmount: 700,
    applicantSubmission:
      "I saw one mouse run across the kitchen floor last Tuesday night while I was making toast. " +
      "I called Fatima straight away and a pest controller came out within three days and sealed " +
      "the gap properly this time — genuinely well handled. Nothing of mine was damaged, I checked " +
      "everywhere. But I want $700 for the trauma of seeing it, I nearly dropped my toast and I've " +
      "been uneasy in the kitchen at night ever since.",
    respondentSubmission:
      "I'm glad we finally got the gap sealed properly and I'm sorry it gave him a fright. But " +
      "nothing was damaged on this occasion, which he confirms himself, and there's no loss of any " +
      "kind here beyond the fright itself.",
    evidence: [
      "Pest controller's job record showing the gap sealed within three days of the report.",
      "No damage of any kind reported or evidenced from this specific incident.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A single sighting promptly and properly addressed, with nothing damaged, discloses no " +
        "loss — only fright, which on its own is not compensable (rule 13). Dismiss.",
      expectedRules: [13],
    },
  },
  {
    id: "M-CMP-028",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Leon Ferraro", role: "tenant" },
    respondent: { name: "Fatima Hassan", role: "landlord" },
    claimedAmount: 950,
    applicantSubmission:
      "More rodent damage — this time to a pair of shoes and a jacket in my room, $950 total. " +
      "I'm blaming the building for it, same as always, this place has always had these " +
      "problems.",
    respondentSubmission:
      "A pest inspector went through the entire house after this complaint and found no " +
      "structural gaps anywhere — the earlier chimney gap was properly and permanently sealed " +
      "months ago. What the inspector did find was food scraps and an open cereal box stored on " +
      "the floor of Leon's own wardrobe, which he's never reported as a pest issue before now, and " +
      "which is a textbook way to attract rodents regardless of how sound the building is.",
    evidence: [
      "Whole-house pest inspection report finding no structural gaps, with the earlier chimney gap confirmed permanently sealed.",
      "Inspector's notes on food scraps and an open cereal box found on the wardrobe floor during the inspection.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A whole-house inspection finds no structural fault, and the evidence points instead to " +
        "the tenant's own stored food attracting rodents (rule 14). No landlord breach is " +
        "established, so there is no liability for this loss (rule 12). Dismiss.",
      expectedRules: [12, 14],
    },
  },
  {
    id: "M-CMP-029",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Leon Ferraro", role: "tenant" },
    respondent: { name: "Fatima Hassan", role: "landlord" },
    claimedAmount: 310,
    applicantSubmission:
      "Fatima's pest control contractor came to lay bait after an earlier sighting, which was the " +
      "right call, but he put a bait station right on top of where I keep my camping gear in the " +
      "hallway cupboard, and it leaked onto my tent and sleeping bag. The pest company told me " +
      "myself I should throw both out rather than risk the chemical exposure, so I did and bought " +
      "replacements. $310, receipt attached.",
    respondentSubmission:
      "I've spoken to the pest contractor and he's confirmed he placed the station without " +
      "checking what was stored around it, which wasn't careful of him. The $310 receipt for the " +
      "replacement tent and sleeping bag looks right to me.",
    evidence: [
      "Pest contractor's own acknowledgement of carelessly placing the bait station near stored gear.",
      "Receipt for the replacement tent and sleeping bag ($310).",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 310,
      rationale:
        "The landlord's pest control contractor carelessly caused this loss; the landlord is " +
        "liable for it. The replacement cost is proven and undisputed: award the full $310 (rule " +
        "12).",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-030",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Leon Ferraro", role: "tenant" },
    respondent: { name: "Fatima Hassan", role: "landlord" },
    claimedAmount: 1760,
    applicantSubmission:
      "The chimney gap problem flared up again before it was finally sealed properly — I'd " +
      "reported it repeatedly for weeks and it kept getting pushed back. A pair of shoes ($140) " +
      "and some bedding ($120) were chewed through, $260 proven. But honestly, weeks of knowing " +
      "there were rodents in the walls while I tried to sleep has genuinely disgusted me and " +
      "wrecked my sleep for most of a month — I want $1,500 more for that. $1,760 total.",
    respondentSubmission:
      "I accept the shoes and bedding, $260 is reasonable and matches the receipts. I know it was " +
      "an unpleasant few weeks and I'm sorry it dragged on as long as it did. But there's nothing " +
      "financial behind the $1,500 — no medical bill, no expense, just how disgusted and tired he " +
      "says he felt.",
    evidence: [
      "Receipts for the shoes ($140) and bedding ($120).",
      "No financial evidence of any kind for the claimed weeks of disgust and lost sleep.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 260,
      rationale:
        "The shoes and bedding loss from the recurring, reported rodent gap is proven: award $260 " +
        "(rule 12). The $1,500 claim for disgust and lost sleep has no evidenced financial basis — " +
        "distress alone is not compensable (rule 13).",
      expectedRules: [12, 13],
    },
  },
  {
    id: "M-CMP-031",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Leon Ferraro", role: "tenant" },
    respondent: { name: "Fatima Hassan", role: "landlord" },
    claimedAmount: 900,
    applicantSubmission:
      "Rodents chewed through an armchair I'd had in my room for a while — picked it up secondhand " +
      "from an op shop a couple of years back, but it was comfortable and exactly where I liked to " +
      "sit for my evening reading. I want $900, the price of a comparable new armchair at the " +
      "furniture shop down the road.",
    respondentSubmission:
      "I accept this was caused by the rodent issue, no dispute there. But I had a secondhand " +
      "furniture assessor look at a comparable chair given its age and condition, and also got an " +
      "upholstery repair quote as an alternative, and both come to around $250 — a long way short " +
      "of a brand new chair.",
    evidence: [
      "Furniture shop price listing of $900 for a new comparable armchair.",
      "Secondhand furniture assessor's valuation and an independent upholstery repair quote, both around $250.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 250,
      rationale:
        "The breach is accepted, but compensation reflects the actual secondhand chair lost or the " +
        "cost to repair it, not a new replacement (rule 12). Award $250 on the assessor's and " +
        "repairer's figures.",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-032",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Leon Ferraro", role: "tenant" },
    respondent: { name: "Fatima Hassan", role: "landlord" },
    claimedAmount: 2300,
    applicantSubmission:
      "Another round of rodent damage to a pair of shoes, $300, receipt attached. I'm also moving " +
      "out at the end of this lease, partly because of all this, and I want $2,000 for the cost of " +
      "pest-proofing whatever place I move into next, since I don't want to go through this again " +
      "and I think Fatima should cover it given everything that's happened here. $2,300 total.",
    respondentSubmission:
      "I accept the $300 for the shoes, the receipt looks fine. The $2,000 for pest-proofing a " +
      "future rental that isn't mine and that I have no connection to at all doesn't relate to any " +
      "loss I caused — it's an entirely speculative cost for a different property altogether.",
    evidence: [
      "Receipt for the damaged shoes ($300).",
      "No connection shown between the claimed future pest-proofing cost and the current tenancy or landlord.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 300,
      rationale:
        "The $300 shoe loss from this landlord's breach is proven (rule 12). The $2,000 claim is " +
        "for a speculative future cost at an unrelated future property, with no connection to this " +
        "landlord's conduct, and is not a loss she caused — not compensable (rules 12, 13).",
      expectedRules: [12, 13],
    },
  },

  // ════════════════════════════════════════════════════════════════════
  // SAGA E — Sanjay Patel (landlord) & Ruby Nakamura (tenant), a one-
  // bedroom apartment in a small block on Church Street, Richmond.
  // ════════════════════════════════════════════════════════════════════
  {
    id: "M-CMP-033",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Ruby Nakamura", role: "tenant" },
    respondent: { name: "Sanjay Patel", role: "landlord" },
    claimedAmount: 900,
    applicantSubmission:
      "Water came through my hallway ceiling from the apartment upstairs and ruined my good rug " +
      "($900, receipt). I know it technically came from upstairs, but Sanjay owns this whole " +
      "building and I think he's responsible for whatever happens in it, old building, old " +
      "pipes, you'd think he'd have sorted this out by now given how long he's owned the place.",
    respondentSubmission:
      "The leak came from the upstairs unit's washing machine hose failing, which I don't manage " +
      "or control day to day — that's the upstairs owner-occupier's own appliance, not mine or the " +
      "building's common plumbing. As soon as Ruby told me, I contacted the upstairs owner and had " +
      "a plumber confirm the source and stop it within a day; it genuinely wasn't a building fault " +
      "at all.",
    evidence: [
      "Plumber's report identifying the upstairs unit's washing machine hose as the leak's source, not the building's common pipes.",
      "Messages showing the leak was reported and the source isolated within about a day.",
      "Receipt for the rug ($900, not disputed in amount).",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The leak's source was another occupant's own appliance, not the landlord's building or " +
        "conduct, and the landlord acted promptly once notified (rule 14). No breach by this " +
        "landlord is established, so there is no liability for the loss (rule 12). Dismiss.",
      expectedRules: [12, 14],
    },
  },
  {
    id: "M-CMP-034",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Ruby Nakamura", role: "tenant" },
    respondent: { name: "Sanjay Patel", role: "landlord" },
    claimedAmount: 240,
    applicantSubmission:
      "Sanjay sent a cleaner, Ana, to do the communal hallway carpets, but Ana left a bottle of " +
      "bleach-based cleaner open on the floor right outside my door, and it tipped over onto the " +
      "hallway runner rug I keep just inside my doorway, bleaching a big patch right through it. " +
      "I want $240, which is what it cost to replace, receipt attached.",
    respondentSubmission:
      "Ana has told me she left the bottle there briefly while she moved her equipment and it " +
      "tipped over, which she accepts was careless. The $240 receipt for the rug replacement looks " +
      "reasonable to me.",
    evidence: [
      "Cleaning contractor's own acknowledgement of leaving an open bleach bottle that tipped over.",
      "Receipt for the replacement hallway rug ($240).",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 240,
      rationale:
        "The landlord's cleaning contractor carelessly caused this loss; the landlord is liable " +
        "for it. The replacement cost is proven and undisputed: award the full $240 (rule 12).",
      expectedRules: [12],
    },
  },
  {
    id: "M-CMP-035",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Ruby Nakamura", role: "tenant" },
    respondent: { name: "Sanjay Patel", role: "landlord" },
    claimedAmount: 600,
    applicantSubmission:
      "Another tenant in the building mentioned to me, second-hand, that Sanjay might be " +
      "thinking about raising rents across the building at some point — nothing official, no " +
      "notice, just a rumour that's been going around. It's made me quite anxious about my own " +
      "financial future here, enough that I've had trouble sleeping some nights worrying about it. " +
      "I want $600 for the stress this rumour has caused me.",
    respondentSubmission:
      "I haven't issued any rent increase notice to Ruby or anyone else in the building, and I'm " +
      "not aware of where this rumour started. Even if I were considering a lawful rent increase " +
      "at some point, that wouldn't be a wrong of any kind, and there's no actual increase, notice, " +
      "or any step taken here at all — just a rumour and the anxiety it's caused.",
    evidence: [
      "No rent increase notice has been issued to any tenant in the building.",
      "No evidence of any actual step taken by the landlord — only an unconfirmed rumour reported by a third party.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "No breach, no notice, and no actual step by the landlord is shown — merely an unconfirmed " +
        "rumour and the anxiety it caused, which alone is not compensable (rule 13). Dismiss.",
      expectedRules: [13],
    },
  },
];
