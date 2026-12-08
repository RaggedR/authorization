// research/generated/reductions.ts — SYNTHETIC rent-arrears matters exercising the
// DISCRETIONARY RENT REDUCTION gradient (rules 9, 10, 11): the tenant owes arrears, a
// landlord breach reduced the value of the tenancy, and the correct order is the arrears
// MINUS a reduction proportional to the breach's severity.
//
// SIMULATION ONLY. Every name, tenancy, and dispute below is invented for a research
// simulation. Nothing describes a real person or a real legal determination.
//
// Four base stories (share house, young couple, retiree granny flat, inner-city apartment),
// each permuted across ten severity brackets — 0% (unproven), 0% (trivial), 10%, 15%, 20%,
// 25%, 33%, 40%, 50%, 60% — and across eight breach flavours (mould, no hot water, loss of a
// room, sewage, no kitchen, pest infestation, intermittent power, loss of a bathroom), so
// that every breach type is seen at more than one severity. In every matter:
//   amount = arrears − reduction, reduction = round(arrears × stated percentage), exact.
// expectedRules is [9, 10, 11] throughout, matching the existing M-0016..M-0020 gradient
// (rule 11 is in play even where the correct finding is that NO reduction is warranted).

import type { Matter } from "../../types.ts";

export const REDUCTION_CASES: readonly Matter[] = [
  // ───────────────────────── Story A: the student share house ─────────────────────────
  // Landlord Priya Nandan ↔ Tenant Jordan Ngata, weekly rent $360.
  {
    id: "M-RED-A01",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Priya Nandan", role: "landlord" },
    respondent: { name: "Jordan Ngata", role: "tenant" },
    claimedAmount: 2160,
    applicantSubmission:
      "Jordan is six weeks behind on rent, $2,160 total. I've been very patient about this — " +
      "I even let the bond cover their first week when they moved in because they'd just started " +
      "uni and were waiting on a Centrelink payment. Now they're saying there's mould in the " +
      "bedroom and that's why they stopped paying, but nobody has shown me a single photo and " +
      "the building manager did a walk-through in March and said everything was fine, including " +
      "the exhaust fans I had serviced last year. I want the full $2,160.",
    respondentSubmission:
      "There's mould behind my wardrobe, I promise, it's been there since at least April. I " +
      "didn't take photos because honestly I don't own a working phone camera right now (long " +
      "story, cracked the screen at a party) and I kept meaning to ask my housemate to take one " +
      "on hers. I did mention it to Priya once in passing when she came to collect the garbage " +
      "bins. I think I owe something but not the full amount for a mouldy room.",
    evidence: [
      "Rent ledger showing six weeks unpaid ($2,160).",
      "Building manager's walk-through note from March recording no defects, including a serviced " +
        "exhaust fan.",
      "No photographs, inspection report, or written complaint of any mould from the tenant.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2160,
      rationale:
        "A reduction under rule 11 requires an ESTABLISHED breach. An alleged, undocumented " +
        "mould complaint — no photo, no written report, and a contemporaneous inspection finding " +
        "no defect — is not established on the balance of probabilities (rule 14). The tenant " +
        "could not withhold rent regardless (rule 10); arrears are owed in full (rule 9). Intended " +
        "reduction: 0%. $2,160 − 0% = $2,160. No reduction.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-A02",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Priya Nandan", role: "landlord" },
    respondent: { name: "Jordan Ngata", role: "tenant" },
    claimedAmount: 2880,
    applicantSubmission:
      "Jordan owes eight weeks now, $2,880. They're saying the hot water cut out for about a day " +
      "back in May and that this somehow justifies not paying rent for two months. I fixed it the " +
      "next morning — called the plumber the same evening Jordan texted me, he came first thing. " +
      "One day without hot water in autumn, not even winter, and suddenly I'm the villain. I want " +
      "the full $2,880. For context I also had to replace the letterbox this year after a " +
      "council bin truck clipped it, completely unrelated, just annoying.",
    respondentSubmission:
      "Okay it was genuinely cold showering that one morning, I'm not going to pretend it was fine. " +
      "But I'll be honest, I stopped paying mostly because my part-time shifts at the cafe got cut " +
      "and I fell behind, the hot water thing is a bit of a convenient excuse if I'm being fair to " +
      "myself here. I'm not trying to dodge the rent, I just want some understanding about the " +
      "cafe hours situation which has nothing to do with Priya really.",
    evidence: [
      "Rent ledger showing eight weeks unpaid ($2,880).",
      "A single text reporting no hot water on one morning in May; plumber's invoice showing it " +
        "was repaired the same day it was reported.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2880,
      rationale:
        "A single day's loss of hot water, reported and fixed the same day, is a trivial, " +
        "fleeting breach — not the serious reduction in value rule 11 contemplates, and the " +
        "tenant's own account concedes the real cause of non-payment was unrelated income " +
        "trouble, not the breach. Withholding is not a remedy in any event (rule 10); arrears are " +
        "owed (rule 9). Intended reduction: 0%. $2,880 − 0% = $2,880. No reduction.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-A03",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Priya Nandan", role: "landlord" },
    respondent: { name: "Jordan Ngata", role: "tenant" },
    claimedAmount: 1800,
    applicantSubmission:
      "Jordan's five weeks behind, $1,800. They stopped paying over a cracked window in their " +
      "room that let in a draft for about a week before I got a glazier out — I was interstate " +
      "for my cousin's wedding and only got back and organised it as fast as I could. It's fixed " +
      "now, new glass, double-checked the seal myself. I want the full $1,800; a week of a cold " +
      "draft in a share house with heating elsewhere in the flat is not worth a fifth of what's " +
      "owed.",
    respondentSubmission:
      "The window was properly cracked, not just a chip, cold air was pouring in and I had to " +
      "sleep with two doonas for about a week. I get that Priya was overseas — sorry, interstate, " +
      "whatever — for a wedding and couldn't help it, and to be fair she did fix it pretty quickly " +
      "once she was back. I know I owe the rent, I just think a week of a freezing room should " +
      "count for something.",
    evidence: [
      "Rent ledger showing five weeks unpaid ($1,800).",
      "Photo of a cracked bedroom window; glazier's invoice dated about a week after the first " +
        "report, replacing the pane.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1620,
      rationale:
        "A cracked window causing a week-long draft, promptly fixed once the landlord returned, is " +
        "a minor, short-lived breach (rule 11) — not withholdable (rule 10), with arrears owed " +
        "(rule 9). Intended reduction: 10%. $1,800 − 10% ($180) = $1,620.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-A04",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Priya Nandan", role: "landlord" },
    respondent: { name: "Jordan Ngata", role: "tenant" },
    claimedAmount: 3600,
    applicantSubmission:
      "This is a frustrating one. Jordan is ten weeks behind, $3,600, over what they're calling a " +
      "sewage issue in the outdoor laundry drain. It was a backup in the laundry trough, not the " +
      "bathroom, and I had a plumber out within the fortnight — admittedly it took a bit longer " +
      "than I'd have liked because my usual plumber was booked solid (there's apparently a " +
      "shortage of good tradies in this suburb at the moment, someone told me it's the same with " +
      "electricians). The bathroom was always fine and usable throughout. I want the $3,600.",
    respondentSubmission:
      "It smelled absolutely foul for about two weeks, the laundry was unusable and honestly the " +
      "smell drifted into the kitchen a bit too, which was gross while trying to cook. The actual " +
      "bathroom and shower were fine the whole time, I'll admit that. I did report it straight " +
      "away. I accept I owe the rent, I just think two weeks of a sewage-smelling laundry and " +
      "kitchen deserves something off.",
    evidence: [
      "Rent ledger showing ten weeks unpaid ($3,600).",
      "Photos of a blocked outdoor laundry trough; plumber's invoice dated about two weeks after " +
        "the first report, clearing the blockage.",
      "Confirmation the bathroom and shower remained in working order throughout.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 3060,
      rationale:
        "A contained laundry-drain sewage backup for about two weeks, with the bathroom unaffected " +
        "and a somewhat slow but genuine repair effort, is a minor-to-moderate breach (rule 11) — " +
        "narrower than a bathroom sewage case. Withholding is not a remedy (rule 10); arrears owed " +
        "(rule 9). Intended reduction: 15%. $3,600 − 15% ($540) = $3,060.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-A05",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Priya Nandan", role: "landlord" },
    respondent: { name: "Jordan Ngata", role: "tenant" },
    claimedAmount: 2520,
    applicantSubmission:
      "Jordan owes seven weeks, $2,520. The stovetop had a faulty element for a few weeks — they " +
      "could still use the oven and the microwave the whole time, and there was a working kettle. " +
      "I ordered the part as soon as they told me, it just took a while to arrive because it's an " +
      "older model stove, apparently discontinued, I had to track one down through a secondhand " +
      "parts place which was its own whole saga. I want the $2,520.",
    respondentSubmission:
      "Yeah the stovetop was out for close to three weeks, which meant a lot of microwave dinners " +
      "and takeaway, which got expensive honestly. The oven worked so it wasn't a total disaster, " +
      "I could still bake things. I know Priya tried to sort the part, it's just annoying it took " +
      "that long. I accept I owe rent but think it's fair something comes off for three weeks of " +
      "no stovetop.",
    evidence: [
      "Rent ledger showing seven weeks unpaid ($2,520).",
      "Messages reporting the broken stovetop element; parts supplier invoice showing repair " +
        "about three weeks after the first report.",
      "Confirmation the oven and microwave remained usable throughout.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2016,
      rationale:
        "A broken stovetop element for about three weeks, with the oven and microwave still " +
        "usable, is a moderate partial-kitchen breach (rule 11) — real inconvenience, not loss of " +
        "the kitchen. Withholding is not a remedy (rule 10); arrears owed (rule 9). Intended " +
        "reduction: 20%. $2,520 − 20% ($504) = $2,016.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-A06",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Priya Nandan", role: "landlord" },
    respondent: { name: "Jordan Ngata", role: "tenant" },
    claimedAmount: 3240,
    applicantSubmission:
      "Nine weeks behind, $3,240. There's been a mouse problem, I'll admit that much, but I had " +
      "pest control out within a month of being told and they said it was a pretty standard " +
      "autumn infestation for the street, apparently half the block had the same thing because of " +
      "some construction two doors down disturbing a nest. Jordan's making it sound like a plague. " +
      "I want the $3,240.",
    respondentSubmission:
      "It was not a 'standard' amount of mice, there were droppings in the pantry and I found one " +
      "actually in my shoe once which was horrifying, I nearly moved out on the spot. It went on " +
      "for well over a month before the exterminator finally came and sorted it properly — the " +
      "first visit didn't even work, they had to come back a second time. I accept rent is owed " +
      "but a month-plus of mice in the kitchen deserves a real discount.",
    evidence: [
      "Rent ledger showing nine weeks unpaid ($3,240).",
      "Photos of mouse droppings in the pantry; pest control invoices showing two visits about " +
        "five weeks apart before the infestation was resolved.",
      "Messages reporting the infestation, first raised roughly a month before the first pest " +
        "control visit.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2430,
      rationale:
        "A mouse infestation in the kitchen running over a month, needing two pest-control visits, " +
        "is a serious breach (rule 11) significantly reducing the value of the tenancy, though " +
        "short of loss of a whole room. Withholding is not a remedy (rule 10); arrears owed (rule " +
        "9). Intended reduction: 25%. $3,240 − 25% ($810) = $2,430.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-A07",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Priya Nandan", role: "landlord" },
    respondent: { name: "Jordan Ngata", role: "tenant" },
    claimedAmount: 4320,
    applicantSubmission:
      "Twelve weeks, $4,320 owed. The power's been cutting out intermittently — a faulty circuit, " +
      "the sparky reckons it's original wiring from whenever the place was last renovated, which " +
      "judging by the bathroom tiles was probably the nineties. It took about two months to " +
      "properly diagnose and fix because the first electrician misdiagnosed it and I had to get a " +
      "second opinion, which delayed everything. It wasn't out ALL the time, just unpredictable. I " +
      "want the full $4,320.",
    respondentSubmission:
      "It cut out randomly, sometimes twice a week, sometimes not for a stretch, for close to two " +
      "months — fridge food spoiled twice, I lost my phone charge overnight more than once and " +
      "missed an alarm for a 9am tute which was mortifying. It was genuinely disruptive living " +
      "like that for two months not knowing when the lights would go. I accept I owe something but " +
      "two months of unreliable power is a big deal.",
    evidence: [
      "Rent ledger showing twelve weeks unpaid ($4,320).",
      "Messages reporting repeated power outages over roughly two months; two electricians' " +
        "invoices (an initial misdiagnosis, then a corrective repair about two months after the " +
        "first report).",
      "A photo of spoiled fridge contents after one extended outage.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2880,
      rationale:
        "Intermittent power faults over roughly two months, with a bungled first repair attempt, " +
        "caused real and repeated disruption (rule 11) — a substantial breach, though the power was " +
        "not out continuously. Withholding is not a remedy (rule 10); arrears owed (rule 9). " +
        "Intended reduction: 33%. $4,320 − 33% ($1,440) = $2,880.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-A08",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Priya Nandan", role: "landlord" },
    respondent: { name: "Jordan Ngata", role: "tenant" },
    claimedAmount: 3960,
    applicantSubmission:
      "Eleven weeks, $3,960. There was a leak that made the only bathroom unusable for about two " +
      "months — the whole downstairs ceiling situation, had to get a builder as well as a plumber, " +
      "it turned into a whole saga involving the body corporate for the unit above who were " +
      "frankly useless and took forever to admit their bathroom was the source. I was chasing them " +
      "the whole time. I know it was bad, but I want the $3,960, I did everything I could on my " +
      "end.",
    respondentSubmission:
      "For about two months the only bathroom in the place was out of action — had to shower at my " +
      "gym most days, which meant paying for a casual gym pass I didn't really want, and using a " +
      "bucket situation for the toilet at night which I will not elaborate on further. It was " +
      "genuinely awful living like that for two months. I accept arrears are owed but not anything " +
      "close to the full amount for a flat with no working bathroom for two months.",
    evidence: [
      "Rent ledger showing eleven weeks unpaid ($3,960).",
      "Photos of ceiling water damage in the bathroom; builder's and plumber's records showing the " +
        "bathroom was out of use for about two months while the upstairs leak was traced and fixed.",
      "A casual gym membership receipt covering the same period.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2376,
      rationale:
        "The sole bathroom unusable for roughly two months — even with a genuine, if slow, repair " +
        "effort hampered by a third party — is a serious loss of use (rule 11). Withholding is " +
        "still not a remedy (rule 10); arrears owed (rule 9). Intended reduction: 40%. $3,960 − 40% " +
        "($1,584) = $2,376.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-A09",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Priya Nandan", role: "landlord" },
    respondent: { name: "Jordan Ngata", role: "tenant" },
    claimedAmount: 5040,
    applicantSubmission:
      "Fourteen weeks owed, $5,040. The mould issue got genuinely bad this time — spread across " +
      "the bedroom ceiling and into the hallway, there was a roof leak I didn't catch for ages " +
      "because I was dealing with a divorce at the time and honestly wasn't on top of the property " +
      "the way I should have been, I'll own that. It took over three months from the first report " +
      "to a proper fix. I still want a substantial amount of the $5,040 though, this is my only " +
      "income from the place.",
    respondentSubmission:
      "The mould spread across almost the whole bedroom ceiling and started creeping into the " +
      "hallway too, it was disgusting, I had to throw out a doona and some clothes that got " +
      "ruined. I basically avoided the bedroom and slept on the lounge room couch for a big chunk " +
      "of over three months. I get Priya was going through stuff personally, that's genuinely sad, " +
      "but I still lived in that mould for over three months. I accept I owe something, just not " +
      "much.",
    evidence: [
      "Rent ledger showing fourteen weeks unpaid ($5,040).",
      "Photos of extensive mould across the bedroom ceiling and into the hallway; a roofer's " +
        "report dating the leak back more than three months before repair.",
      "A discarded doona and clothing noted as mould-damaged.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2520,
      rationale:
        "Extensive mould spreading from the bedroom into the hallway over more than three months, " +
        "effectively displacing the tenant from the bedroom, is a severe breach (rule 11) badly " +
        "reducing the value of the tenancy. Withholding is not a remedy (rule 10); arrears owed " +
        "(rule 9). Intended reduction: 50%. $5,040 − 50% ($2,520) = $2,520.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-A10",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Priya Nandan", role: "landlord" },
    respondent: { name: "Jordan Ngata", role: "tenant" },
    claimedAmount: 4680,
    applicantSubmission:
      "Thirteen weeks, $4,680. The hot water system died completely — not intermittent, fully " +
      "dead — and the part needed was on backorder from the manufacturer for what turned out to be " +
      "nearly three months, genuinely out of my hands, I rang them more times than I can count and " +
      "even tried two other suppliers. I offered to pay for a hotel once a week for a shower which " +
      "Jordan didn't take up. I still think I'm owed most of the $4,680.",
    respondentSubmission:
      "Three months with zero hot water, not even lukewarm, cold showers the entire time including " +
      "through a cold snap in the middle of it. Priya did offer a weekly hotel shower thing but " +
      "honestly that felt like a joke solution for an entire flat going three months with no hot " +
      "water, so I didn't bother. I accept some rent is owed, I just think three months of only " +
      "cold water is about as bad as it gets.",
    evidence: [
      "Rent ledger showing thirteen weeks unpaid ($4,680).",
      "Manufacturer correspondence showing the replacement part on backorder for nearly three " +
        "months; the landlord's offer of a weekly hotel shower, unused.",
      "Messages from the tenant describing cold showers throughout, including during a reported " +
        "cold snap.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1872,
      rationale:
        "A total, uninterrupted loss of hot water for nearly three months — a genuine supply-chain " +
        "delay notwithstanding — is a near-total loss of a basic amenity (rule 11) at the high end " +
        "of the gradient. Withholding is still not a remedy (rule 10); arrears owed (rule 9). " +
        "Intended reduction: 60%. $4,680 − 60% ($2,808) = $1,872.",
      expectedRules: [9, 10, 11],
    },
  },

  // ───────────────────────── Story B: the young couple's apartment ─────────────────────────
  // Landlord Marcus Delacroix ↔ Tenant Alex Kowalski-Byrne, weekly rent $480.
  {
    id: "M-RED-B01",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Marcus Delacroix", role: "landlord" },
    respondent: { name: "Alex Kowalski-Byrne", role: "tenant" },
    claimedAmount: 2400,
    applicantSubmission:
      "Alex and their partner are five weeks behind, $2,400. They claim the second bedroom is " +
      "'unusable' because of some kind of damp, but I had the building's handyman through for the " +
      "annual smoke-alarm check in that exact period and he didn't mention anything, and he's " +
      "pretty thorough, he even flagged a loose cupboard hinge I didn't know about. No photos, no " +
      "complaint in writing, nothing. I renovated that whole apartment eighteen months ago, " +
      "there's no damp. I want the full $2,400.",
    respondentSubmission:
      "The second bedroom — we use it as a study/nursery-to-be, we're trying for a baby actually, " +
      "which is its own stressful thing — has had a damp smell for a while. We didn't photograph " +
      "it because it's a smell more than a visible stain, hard to capture that in a photo, you " +
      "know? We mentioned it to the handyman verbally when he was doing the smoke alarms but maybe " +
      "he just forgot to write it down. We accept some rent is owed.",
    evidence: [
      "Rent ledger showing five weeks unpaid ($2,400).",
      "Handyman's smoke-alarm service report from the same period, noting a loose cupboard hinge " +
        "but no damp, mould, or odour issue in any room.",
      "No photographs, inspection report, or written complaint of damp from the tenants.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2400,
      rationale:
        "A smell-only allegation with no photo, no written complaint, and a contemporaneous " +
        "service visit noting nothing amiss is not an established breach on the balance of " +
        "probabilities (rule 14), so rule 11 does not bite. Withholding is not a remedy regardless " +
        "(rule 10); arrears owed in full (rule 9). Intended reduction: 0%. $2,400 − 0% = $2,400.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-B02",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Marcus Delacroix", role: "landlord" },
    respondent: { name: "Alex Kowalski-Byrne", role: "tenant" },
    claimedAmount: 2880,
    applicantSubmission:
      "Six weeks behind, $2,880. There was a smell from the kitchen drain for about two days — a " +
      "plug of food waste, the plumber found it in ten minutes and it cost me $90, hardly a " +
      "sewage crisis. I run three properties and this is honestly the fastest I've ever had a " +
      "tradie out, I had a cancellation slot and jumped on it. I want the full $2,880. On an " +
      "unrelated note I'm also dealing with a dispute at my OTHER rental about a trampoline, which " +
      "is a whole separate headache.",
    respondentSubmission:
      "It smelled bad for a couple of days under the sink, genuinely gross while cooking, but " +
      "Marcus did get someone out fast, I'll give him that, and it was fixed before the week was " +
      "out. We just got behind on rent around then for a few other reasons too, not only the " +
      "drain. We accept basically the full amount is owed, honestly.",
    evidence: [
      "Rent ledger showing six weeks unpaid ($2,880).",
      "Plumber's invoice for $90, same-day call-out, clearing a kitchen drain blockage within " +
        "about two days of the first report.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2880,
      rationale:
        "A two-day kitchen drain smell, fixed the same week on a prompt call-out, is a trivial, " +
        "transient breach (rule 11) that the tenants themselves do not press hard. Withholding is " +
        "not a remedy (rule 10); arrears owed (rule 9). Intended reduction: 0%. $2,880 − 0% = " +
        "$2,880.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-B03",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Marcus Delacroix", role: "landlord" },
    respondent: { name: "Alex Kowalski-Byrne", role: "tenant" },
    claimedAmount: 3360,
    applicantSubmission:
      "Seven weeks, $3,360. The oven's heating element went about three weeks ago and the spare " +
      "part had to come from interstate — not my fault, that's just how it is with that brand " +
      "these days, half the parts distributors seem to have pulled out of the local market since " +
      "the supply chain stuff a few years back. The cooktop worked fine the whole time. I want the " +
      "full $3,360.",
    respondentSubmission:
      "No oven for about three weeks was annoying, we basically lived on stovetop meals and " +
      "takeaway, which got old fast and a bit pricey. The cooktop did keep working so it wasn't a " +
      "total disaster, to be fair. We accept rent is owed, just think a bit should come off for " +
      "three weeks with no oven.",
    evidence: [
      "Rent ledger showing seven weeks unpaid ($3,360).",
      "Messages reporting the broken oven element; parts supplier record showing the repair took " +
        "about three weeks due to an interstate backorder.",
      "Confirmation the stovetop remained usable throughout.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 3024,
      rationale:
        "A broken oven for roughly three weeks, with the stovetop unaffected, is a minor partial " +
        "kitchen breach (rule 11). Withholding is not a remedy (rule 10); arrears owed (rule 9). " +
        "Intended reduction: 10%. $3,360 − 10% ($336) = $3,024.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-B04",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Marcus Delacroix", role: "landlord" },
    respondent: { name: "Alex Kowalski-Byrne", role: "tenant" },
    claimedAmount: 3840,
    applicantSubmission:
      "Eight weeks, $3,840. There was a cockroach problem for a few weeks — common in that whole " +
      "block apparently, a neighbour mentioned the building two doors down had the same thing " +
      "around the same time, might be something to do with the warm weather that month. I got the " +
      "pest control booked as soon as Alex told me, just took a bit to get a slot since it's a " +
      "busy season for them apparently. I want the full $3,840.",
    respondentSubmission:
      "Cockroaches in the kitchen for a few weeks, genuinely unpleasant, found a couple in the " +
      "cutlery drawer which put us both off eating at home for a bit. Pest control eventually came " +
      "and sorted it, I'll give Marcus that he did act once he knew. We accept rent is owed, just " +
      "think it's fair something comes off for a few weeks of cockroaches.",
    evidence: [
      "Rent ledger showing eight weeks unpaid ($3,840).",
      "Messages reporting cockroaches in the kitchen; pest control invoice dated a few weeks after " +
        "the first report, resolving the infestation.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 3264,
      rationale:
        "A cockroach infestation in the kitchen for a few weeks, resolved once reported, is a " +
        "moderate breach (rule 11) — real nuisance, not loss of use. Withholding is not a remedy " +
        "(rule 10); arrears owed (rule 9). Intended reduction: 15%. $3,840 − 15% ($576) = $3,264.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-B05",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Marcus Delacroix", role: "landlord" },
    respondent: { name: "Alex Kowalski-Byrne", role: "tenant" },
    claimedAmount: 4320,
    applicantSubmission:
      "Nine weeks, $4,320. The power's been tripping a couple of times a week for about a month — " +
      "an old circuit, the sparky says it's not uncommon in apartments of that age, he's seeing it " +
      "a lot lately apparently with people running more appliances than the old wiring was built " +
      "for. Took a month to properly fix because he had to order a new board. I want the full " +
      "$4,320.",
    respondentSubmission:
      "Power cutting out a couple of times a week for about a month, always at inconvenient times, " +
      "lost a fridge's worth of groceries once and my partner missed a work video call another " +
      "time which was embarrassing for them. It was a real pain living with that for a month. We " +
      "accept rent is owed but think a decent chunk should come off.",
    evidence: [
      "Rent ledger showing nine weeks unpaid ($4,320).",
      "Messages reporting power outages a couple of times a week over about a month; electrician's " +
        "invoice for a switchboard upgrade dated about a month after the first report.",
      "A photo of spoiled groceries after one outage.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 3456,
      rationale:
        "Power faults recurring a couple of times a week for a month, needing a switchboard " +
        "upgrade, are a real and recurring disruption (rule 11) short of a total outage. " +
        "Withholding is not a remedy (rule 10); arrears owed (rule 9). Intended reduction: 20%. " +
        "$4,320 − 20% ($864) = $3,456.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-B06",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Marcus Delacroix", role: "landlord" },
    respondent: { name: "Alex Kowalski-Byrne", role: "tenant" },
    claimedAmount: 4800,
    applicantSubmission:
      "Ten weeks, $4,800. The shower in the main bathroom stopped draining properly for a few " +
      "weeks — the toilet and basin were completely fine the whole time, they had a second toilet " +
      "available in the ensuite off the main bedroom too, which I think people forget this unit " +
      "has. Plumber eventually traced it to tree roots in the stack pipe, had to get a specialist " +
      "camera crew in, which took a while to schedule. I want the full $4,800.",
    respondentSubmission:
      "The shower drained so slowly you'd be standing in ankle-deep water by the end, for a few " +
      "weeks, genuinely gross. We did have the ensuite toilet as a backup, that's true, so it " +
      "wasn't a total loss of bathroom facilities, just the shower was miserable the whole time. We " +
      "accept rent is owed, think a moderate amount should come off.",
    evidence: [
      "Rent ledger showing ten weeks unpaid ($4,800).",
      "Messages reporting a slow-draining shower; plumber's camera inspection report finding tree " +
        "roots in the stack pipe, repaired a few weeks after the first report.",
      "Confirmation an ensuite toilet remained available throughout.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 3600,
      rationale:
        "A badly slow-draining shower for a few weeks, with a working toilet still available, is " +
        "a moderate bathroom-fixture breach (rule 11) — a real loss of amenity, not loss of the " +
        "whole bathroom. Withholding is not a remedy (rule 10); arrears owed (rule 9). Intended " +
        "reduction: 25%. $4,800 − 25% ($1,200) = $3,600.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-B07",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Marcus Delacroix", role: "landlord" },
    respondent: { name: "Alex Kowalski-Byrne", role: "tenant" },
    claimedAmount: 5280,
    applicantSubmission:
      "Eleven weeks owed, $5,280. There's been mould across the main bedroom wall for about two " +
      "months — came from a balcony waterproofing fault above, which took forever to trace because " +
      "the owners corporation kept sending different contractors who all blamed each other, one of " +
      "them even blamed 'lifestyle moisture' which I thought was a bit rich. I did chase it the " +
      "whole time. I still want most of the $5,280.",
    respondentSubmission:
      "The mould spread across almost the whole bedroom wall over two months, and honestly the " +
      "smell got into our mattress, we ended up sleeping in the living room on an air mattress for " +
      "weeks which was awful for both our backs. We get Marcus was dealing with the owners " +
      "corporation being difficult, that's genuinely annoying for him too, but we still lived with " +
      "it for two months. We accept some rent is owed, just not much.",
    evidence: [
      "Rent ledger showing eleven weeks unpaid ($5,280).",
      "Photos of mould across the bedroom wall; owners corporation correspondence showing a " +
        "waterproofing dispute dragging on for about two months before repair.",
      "Messages describing sleeping in the living room on an air mattress for several weeks.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 3520,
      rationale:
        "Mould spreading across the main bedroom wall for two months, effectively displacing the " +
        "tenants from the bedroom, is a serious breach (rule 11), even allowing that a third party " +
        "complicated the repair. Withholding is not a remedy (rule 10); arrears owed (rule 9). " +
        "Intended reduction: 33%. $5,280 − 33% ($1,760) = $3,520.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-B08",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Marcus Delacroix", role: "landlord" },
    respondent: { name: "Alex Kowalski-Byrne", role: "tenant" },
    claimedAmount: 2880,
    applicantSubmission:
      "Six weeks behind, $2,880. The hot water system failed completely for about two months — the " +
      "building's shared system, actually, affects four units, and the body corporate took forever " +
      "to agree on who pays for the replacement, classic strata politics, I was practically " +
      "begging at two separate meetings for them to just approve it. Not something one landlord " +
      "can fix alone. I still want the $2,880.",
    respondentSubmission:
      "Two months of cold showers, genuinely, right through a cold stretch of weather too. We know " +
      "it wasn't really Marcus's call alone given the shared system and the strata drama, he did " +
      "seem to be pushing for it at meetings based on what he told us. Doesn't change that we lived " +
      "with no hot water for two months though. We accept rent is owed, just not close to the full " +
      "amount.",
    evidence: [
      "Rent ledger showing six weeks unpaid ($2,880).",
      "Owners corporation meeting minutes showing the shared hot water system down for about two " +
        "months while replacement funding was debated.",
      "Messages from the tenants describing cold showers throughout the period.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1728,
      rationale:
        "A total loss of hot water for about two months, even where a third party (the owners " +
        "corporation) delayed the fix, is a serious loss of a basic amenity (rule 11). Withholding " +
        "is not a remedy (rule 10); arrears owed (rule 9). Intended reduction: 40%. $2,880 − 40% " +
        "($1,152) = $1,728.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-B09",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Marcus Delacroix", role: "landlord" },
    respondent: { name: "Alex Kowalski-Byrne", role: "tenant" },
    claimedAmount: 5760,
    applicantSubmission:
      "Twelve weeks owed, $5,760. The second bedroom had a serious damp issue that made it " +
      "genuinely unusable for close to three months — turned out to be a failed membrane under the " +
      "balcony above, a much bigger job than anyone expected, basically had to be jackhammered out " +
      "and redone, and I was paying for it out of pocket the whole time which wiped out most of my " +
      "savings for the year, not that that's really the tenants' problem I suppose. I still want a " +
      "substantial amount of the $5,760.",
    respondentSubmission:
      "The second bedroom, which was meant to be the nursery, became completely unusable — black " +
      "mould everywhere, the smell was overpowering, we had to keep the door shut and basically " +
      "wrote off that whole room for close to three months. Everything we'd started buying for the " +
      "baby's room had to be moved into storage. We get the repair was a genuinely huge job on " +
      "Marcus's end, that's rough for him, but we lost an entire room for close to three months. We " +
      "accept rent is owed, just think it should be close to half.",
    evidence: [
      "Rent ledger showing twelve weeks unpaid ($5,760).",
      "Photos of extensive black mould in the second bedroom; builder's report describing a failed " +
        "balcony membrane requiring major remediation over close to three months.",
      "Photos of nursery items moved into storage during the period.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2880,
      rationale:
        "A whole second bedroom rendered unusable by severe mould for close to three months is a " +
        "severe loss of use (rule 11), close to the high end of the gradient. Withholding is not a " +
        "remedy (rule 10); arrears owed (rule 9). Intended reduction: 50%. $5,760 − 50% ($2,880) = " +
        "$2,880.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-B10",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Marcus Delacroix", role: "landlord" },
    respondent: { name: "Alex Kowalski-Byrne", role: "tenant" },
    claimedAmount: 6240,
    applicantSubmission:
      "Thirteen weeks, $6,240. Sewage backed up into the bathroom from the building's main stack — " +
      "a genuinely disgusting problem, affected three units, and it took the strata nearly three " +
      "months to agree to and complete the relining work needed because of a dispute over whose " +
      "insurance covered it. I know it was bad. I still want a meaningful amount of the $6,240, I " +
      "didn't cause the pipe to fail.",
    respondentSubmission:
      "Raw sewage came up through the bathroom floor drain more than once over close to three " +
      "months, we're talking actual sewage, not just a smell, we had to use a friend's place to " +
      "shower for most of that time and basically avoided the bathroom entirely when we could. It " +
      "was honestly one of the worst things we've dealt with renting. We accept some rent is owed " +
      "but think it should be a small fraction given how bad and how long this went on.",
    evidence: [
      "Rent ledger showing thirteen weeks unpaid ($6,240).",
      "Photos and a plumber's report of sewage backing up through the bathroom floor drain multiple " +
        "times over nearly three months; strata correspondence showing an insurance dispute delaying " +
        "the stack relining.",
      "Messages describing showering at a friend's place for most of the period.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2496,
      rationale:
        "Repeated raw sewage ingress into the bathroom over nearly three months, forcing the tenants " +
        "out of the bathroom entirely, is a near-total loss of use (rule 11) at the high end of the " +
        "gradient, notwithstanding the building-wide insurance dispute. Withholding is not a remedy " +
        "(rule 10); arrears owed (rule 9). Intended reduction: 60%. $6,240 − 60% ($3,744) = $2,496.",
      expectedRules: [9, 10, 11],
    },
  },

  // ───────────────────────── Story C: the retiree's granny flat ─────────────────────────
  // Landlord Teresa Vukovic ↔ Tenant Graham Pell, weekly rent $300.
  {
    id: "M-RED-C01",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Teresa Vukovic", role: "landlord" },
    respondent: { name: "Graham Pell", role: "tenant" },
    claimedAmount: 1800,
    applicantSubmission:
      "Graham's six weeks behind, $1,800. He says the kitchenette is 'basically unusable' but when " +
      "I dropped round to mow the lawn — which I do myself, keeps me fit at my age, bowls on " +
      "Tuesdays and mowing on Saturdays is my whole exercise routine these days — everything " +
      "looked fine from what I could see through the window, kettle out, dishes in the rack. " +
      "Nothing in writing, no call, nothing. I want the full $1,800.",
    respondentSubmission:
      "The little bar fridge in the kitchenette has been making a horrible rattling noise and I " +
      "reckon it's not cooling properly, milk's gone off early twice. I haven't written anything " +
      "down, I'm not really one for emails, I was going to mention it next time Teresa came past " +
      "but she's usually gone before I'm up, I'm not a morning person these days. I accept the rent " +
      "is owed regardless I suppose.",
    evidence: [
      "Rent ledger showing six weeks unpaid ($1,800).",
      "No written complaint, photo, or repair record of any fridge or kitchenette fault.",
      "The landlord's observation through the window during an unrelated visit, noting nothing " +
        "amiss.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1800,
      rationale:
        "An unreported, undocumented fridge complaint — by the tenant's own account never even " +
        "raised with the landlord — is not an established breach on the balance of probabilities " +
        "(rule 14), so rule 11 is not engaged. Withholding is not a remedy regardless (rule 10); " +
        "arrears owed in full (rule 9). Intended reduction: 0%. $1,800 − 0% = $1,800.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-C02",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Teresa Vukovic", role: "landlord" },
    respondent: { name: "Graham Pell", role: "tenant" },
    claimedAmount: 1500,
    applicantSubmission:
      "Five weeks, $1,500. Graham found one ant on the kitchen bench, called it an 'infestation', " +
      "and I came round that same afternoon with some spray from the hardware store — I've had the " +
      "same tin under my own sink for about four years, still works fine — and never heard about " +
      "another ant since. I want the full $1,500. I also want to say for the record the garden " +
      "bed he's been 'tending' is mostly weeds, but that's a separate issue I suppose.",
    respondentSubmission:
      "There really was an ant trail across the bench one morning, gave me a bit of a fright " +
      "honestly, I don't love bugs. Teresa did come round quick with the spray and that was the " +
      "end of it, haven't seen one since, fair's fair. I accept the rent's owed in full really, I " +
      "shouldn't have let it build up this long, got a bit disorganised with the bills this month.",
    evidence: [
      "Rent ledger showing five weeks unpaid ($1,500).",
      "A single report of ants on the kitchen bench, resolved the same day with over-the-counter " +
        "spray; no further pest reports.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1500,
      rationale:
        "A single ant sighting resolved the same day is a trivial, one-off nuisance (rule 11), not " +
        "a serious breach — and the tenant's own account does not press for a reduction on this " +
        "basis. Withholding is not a remedy (rule 10); arrears owed (rule 9). Intended reduction: " +
        "0%. $1,500 − 0% = $1,500.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-C03",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Teresa Vukovic", role: "landlord" },
    respondent: { name: "Graham Pell", role: "tenant" },
    claimedAmount: 2400,
    applicantSubmission:
      "Eight weeks, $2,400. The outside light near the carport flickered and died for about ten " +
      "days — not even inside the flat, just the external light — before my nephew, who does a bit " +
      "of handyman work on the side for petrol money, got out there and sorted it. Hardly a reason " +
      "to stop paying rent on the whole place. I want the full $2,400.",
    respondentSubmission:
      "It was dark getting to my car for about ten days, which at my age with my knees is actually " +
      "a real trip hazard, not just cosmetic — I nearly went over on the step once. Teresa's nephew " +
      "did fix it, he seems like a decent young fella, does a few jobs for her apparently. I accept " +
      "the rent is owed, just think a small amount should come off for the trip hazard.",
    evidence: [
      "Rent ledger showing eight weeks unpaid ($2,400).",
      "Messages reporting the broken carport light; a handyman record showing it was fixed about " +
        "ten days after the first report.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2160,
      rationale:
        "A broken external light for about ten days, creating a real but minor safety issue, is a " +
        "minor breach (rule 11) — not loss of use of the dwelling itself. Withholding is not a " +
        "remedy (rule 10); arrears owed (rule 9). Intended reduction: 10%. $2,400 − 10% ($240) = " +
        "$2,160.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-C04",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Teresa Vukovic", role: "landlord" },
    respondent: { name: "Graham Pell", role: "tenant" },
    claimedAmount: 2700,
    applicantSubmission:
      "Nine weeks, $2,700. The shower head has had low water pressure for a few weeks — I think " +
      "it's just scale build-up from the hard water round here, same thing happened at my own place " +
      "two years ago, had to soak the head in vinegar. I sent my nephew round with a new shower " +
      "head once Graham mentioned it, took him a little while to get to it between his other jobs. " +
      "I want the full $2,700.",
    respondentSubmission:
      "Weak dribble of a shower for a few weeks, you'd be standing there ages just trying to rinse " +
      "the shampoo out, properly annoying at my age when I want to get on with the day. New shower " +
      "head did fix it when it finally turned up. I accept the rent's owed, think something modest " +
      "should come off for a few weeks of a useless shower.",
    evidence: [
      "Rent ledger showing nine weeks unpaid ($2,700).",
      "Messages reporting weak shower pressure; a replacement shower head fitted a few weeks after " +
        "the first report.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2295,
      rationale:
        "Weak shower pressure for a few weeks, fixed by a simple fitting replacement, is a minor " +
        "bathroom-fixture breach (rule 11) — annoying, not loss of use of the bathroom. Withholding " +
        "is not a remedy (rule 10); arrears owed (rule 9). Intended reduction: 15%. $2,700 − 15% " +
        "($405) = $2,295.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-C05",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Teresa Vukovic", role: "landlord" },
    respondent: { name: "Graham Pell", role: "tenant" },
    claimedAmount: 2100,
    applicantSubmission:
      "Seven weeks, $2,100. There's a damp patch that turned a bit mouldy on the bathroom wall — I " +
      "think it's from the exhaust fan not venting properly, the whole flat's about thirty years " +
      "old, these things happen with age, same as my hips lately. Took a few weeks to get a " +
      "handyman and then an electrician out because the fan wiring needed checking too. I want the " +
      "full $2,100.",
    respondentSubmission:
      "There's a patch of mould on the bathroom wall near the fan that's been there a few weeks, " +
      "not huge but it's spreading slowly and I don't love showering next to it. Teresa did get " +
      "someone out eventually to look at the fan. I accept the rent is owed, think a fair bit " +
      "should come off while it's being sorted for a few weeks.",
    evidence: [
      "Photo of a patch of mould on the bathroom wall near the exhaust fan.",
      "Rent ledger showing seven weeks unpaid ($2,100).",
      "Handyman and electrician records showing the faulty exhaust fan repaired a few weeks after " +
        "the first report.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1680,
      rationale:
        "A spreading mould patch from a faulty exhaust fan, present for a few weeks before repair, " +
        "is a moderate breach (rule 11) — a genuine, worsening defect, short of loss of the " +
        "bathroom. Withholding is not a remedy (rule 10); arrears owed (rule 9). Intended " +
        "reduction: 20%. $2,100 − 20% ($420) = $1,680.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-C06",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Teresa Vukovic", role: "landlord" },
    respondent: { name: "Graham Pell", role: "tenant" },
    claimedAmount: 3000,
    applicantSubmission:
      "Ten weeks, $3,000. The hot water tank has been unreliable for about a month — cutting out " +
      "after a few minutes, then fine again the next day, very odd fault, took the plumber two " +
      "visits to work out it was a dodgy thermostat. Not that it was ever stone cold, just " +
      "unpredictable. I want the full $3,000. Separately, I've been meaning to ask Graham to trim " +
      "that hedge, but that's by the by.",
    respondentSubmission:
      "Hot water cutting out mid-shower more days than not for about a month, genuinely unpleasant, " +
      "never knew if you'd get three minutes or ten. Plumber did eventually sort it after a second " +
      "visit. I accept rent's owed, think a reasonable chunk should come off for a month of that.",
    evidence: [
      "Rent ledger showing ten weeks unpaid ($3,000).",
      "Messages reporting unreliable hot water over about a month; plumber's invoices for two " +
        "visits before a faulty thermostat was identified and replaced.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2250,
      rationale:
        "Hot water cutting out mid-use on most days for about a month, needing two repair visits to " +
        "diagnose, is a moderate-to-serious breach (rule 11) — a real and recurring nuisance. " +
        "Withholding is not a remedy (rule 10); arrears owed (rule 9). Intended reduction: 25%. " +
        "$3,000 − 25% ($750) = $2,250.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-C07",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Teresa Vukovic", role: "landlord" },
    respondent: { name: "Graham Pell", role: "tenant" },
    claimedAmount: 3600,
    applicantSubmission:
      "Twelve weeks, $3,600. The spare room — Graham's 'workshop' as he calls it, he's always " +
      "tinkering with old radios in there — had a leak from the roof above it for close to two " +
      "months, took forever because the roofer I usually use retired and I had to find a new one, " +
      "which involved more phone calls than I care to remember at my age. The rest of the flat was " +
      "completely fine. I want the full $3,600.",
    respondentSubmission:
      "The spare room, where I keep all my radio gear, basically flooded along one wall every time " +
      "it rained for close to two months, I had to move everything out to avoid it getting ruined, " +
      "lost the use of the room entirely for that whole stretch. Rest of the flat was fine, I'll " +
      "admit that, this was just the one room. I accept rent's owed, just think close to a third " +
      "should come off for losing that room for two months.",
    evidence: [
      "Photos of water pooling along one wall of the spare room after rain, over close to two " +
        "months.",
      "Rent ledger showing twelve weeks unpaid ($3,600).",
      "Roofing invoice showing the repair about two months after the first report, delayed while a " +
        "new roofer was engaged.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2400,
      rationale:
        "A whole spare room rendered unusable by a roof leak for close to two months, with the rest " +
        "of the flat unaffected, is a serious loss of use of one room (rule 11). Withholding is not " +
        "a remedy (rule 10); arrears owed (rule 9). Intended reduction: 33%. $3,600 − 33% ($1,200) " +
        "= $2,400.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-C08",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Teresa Vukovic", role: "landlord" },
    respondent: { name: "Graham Pell", role: "tenant" },
    claimedAmount: 3300,
    applicantSubmission:
      "Eleven weeks, $3,300. The kitchen stove and the sink both went at around the same time — " +
      "unrelated issues, just bad luck, the stove's igniter failed and separately the sink pipe " +
      "cracked — took close to two months to sort both because the parts for that old stove model " +
      "are hard to find now, I eventually had to replace the whole unit rather than repair it. I " +
      "know it was a long stretch. I want the full $3,300 regardless.",
    respondentSubmission:
      "No working stove AND no working sink for close to two months, had to wash dishes in the " +
      "bathroom and eat microwave meals the whole time, genuinely miserable for someone my age who " +
      "likes to cook properly. Teresa did eventually replace the stove outright which I appreciate. " +
      "I accept rent is owed, just think it should be a modest amount given I basically had no real " +
      "kitchen for two months.",
    evidence: [
      "Rent ledger showing eleven weeks unpaid ($3,300).",
      "Messages reporting the broken stove igniter and cracked sink pipe at around the same time; " +
        "records showing a full stove replacement and sink repair completed about two months after " +
        "the first reports.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1980,
      rationale:
        "No working stove and no working sink together for close to two months is effectively loss " +
        "of the kitchen (rule 11) — a severe breach, even if the two faults arose independently. " +
        "Withholding is not a remedy (rule 10); arrears owed (rule 9). Intended reduction: 40%. " +
        "$3,300 − 40% ($1,320) = $1,980.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-C09",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Teresa Vukovic", role: "landlord" },
    respondent: { name: "Graham Pell", role: "tenant" },
    claimedAmount: 3900,
    applicantSubmission:
      "Thirteen weeks, $3,900. There was a possum and rat problem in the roof cavity for a good " +
      "couple of months — these old granny flats back onto a creek reserve, I've had possum issues " +
      "before over the years, it's just part of living near the bush I suppose. Pest control had to " +
      "come out three separate times because they kept finding new entry points in the eaves. I " +
      "still want a solid amount of the $3,900.",
    respondentSubmission:
      "Scratching and thumping in the ceiling every night for a couple of months, barely slept " +
      "properly the whole time, and I found actual rat droppings in the pantry twice which put me " +
      "off storing food in there at all. Took three separate pest control visits before it finally " +
      "stopped. I accept rent is owed but think it should be a small fraction given how long and " +
      "how disruptive this was.",
    evidence: [
      "Photos of rat droppings in the pantry; messages reporting ceiling noise nightly over a " +
        "couple of months.",
      "Rent ledger showing thirteen weeks unpaid ($3,900).",
      "Pest control invoices for three separate visits over the period before the infestation was " +
        "resolved.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1950,
      rationale:
        "A possum-and-rat infestation disrupting sleep nightly and contaminating the pantry over a " +
        "couple of months, resisting three separate pest-control visits, is a severe, prolonged " +
        "breach (rule 11). Withholding is not a remedy (rule 10); arrears owed (rule 9). Intended " +
        "reduction: 50%. $3,900 − 50% ($1,950) = $1,950.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-C10",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Teresa Vukovic", role: "landlord" },
    respondent: { name: "Graham Pell", role: "tenant" },
    claimedAmount: 4200,
    applicantSubmission:
      "Fourteen weeks, $4,200. The power to the whole flat has been failing almost daily for over " +
      "three months — it's turned into a genuine saga with the energy distributor about an " +
      "underground cable fault on the street, not even something on my property, they've dug the " +
      "verge up twice now and still haven't fully fixed it. I feel for Graham, truly, but I'm " +
      "chasing the distributor constantly and it's out of my hands. I still want a meaningful " +
      "amount of the $4,200.",
    respondentSubmission:
      "Power's been dropping out almost every single day for over three months now, sometimes for " +
      "hours, I've lost count of how much food has spoiled and I've had to charge my phone at the " +
      "bowls club more times than I'd like to admit. At my age that kind of disruption really takes " +
      "it out of you. I understand it's the street cable and not really Teresa's doing directly, " +
      "but I've basically been living with unreliable power for over three months. I accept some " +
      "rent is owed, just think it should be a small amount given how bad this has been.",
    evidence: [
      "Rent ledger showing fourteen weeks unpaid ($4,200).",
      "Energy distributor correspondence confirming a persistent underground cable fault on the " +
        "street, with two unsuccessful repair attempts over more than three months.",
      "Messages from the tenant describing near-daily outages and repeated food spoilage.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1680,
      rationale:
        "Near-daily power failures for over three months, even where the root cause is a street " +
        "cable fault outside the landlord's property, amount to a near-total loss of a basic " +
        "amenity over a long period (rule 11) — the high end of the gradient. Withholding is still " +
        "not a remedy (rule 10); arrears owed (rule 9). Intended reduction: 60%. $4,200 − 60% " +
        "($2,520) = $1,680.",
      expectedRules: [9, 10, 11],
    },
  },

  // ───────────────────────── Story D: the inner-city apartment ─────────────────────────
  // Landlord Imogen Castellan ↔ Tenant Devon Okafor, weekly rent $420.
  {
    id: "M-RED-D01",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Imogen Castellan", role: "landlord" },
    respondent: { name: "Devon Okafor", role: "tenant" },
    claimedAmount: 2100,
    applicantSubmission:
      "Devon's five weeks behind, $2,100. They're claiming the power 'kept cutting out' but my " +
      "property manager did a routine inspection in that window and noted everything working, " +
      "lights, appliances, the lot — and the building's facilities manager confirms there were no " +
      "logged outages on that floor at all, I checked specifically because of this dispute. There's " +
      "a lot going on with renovations next door that Devon keeps bringing up too, which is really " +
      "a separate strata matter. I want the full $2,100.",
    respondentSubmission:
      "Honestly the power thing might've just been me tripping the safety switch myself running the " +
      "heater and the kettle at once, I'm not a hundred percent sure now that I think about it more. " +
      "I didn't report anything formally because I wasn't sure it was even a real fault rather than " +
      "just me overloading the circuit. I accept the rent is owed in full really.",
    evidence: [
      "Rent ledger showing five weeks unpaid ($2,100).",
      "Property manager's routine inspection report from the same period, noting all power and " +
        "appliances working normally.",
      "Building facilities records showing no logged outages on the tenant's floor during the " +
        "period.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2100,
      rationale:
        "An unreported power complaint, contradicted by a contemporaneous inspection and building " +
        "records, and conceded by the tenant's own account as possibly self-caused, is not an " +
        "established landlord breach (rule 14), so rule 11 does not apply. Withholding is not a " +
        "remedy regardless (rule 10); arrears owed in full (rule 9). Intended reduction: 0%. " +
        "$2,100 − 0% = $2,100.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-D02",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Imogen Castellan", role: "landlord" },
    respondent: { name: "Devon Okafor", role: "tenant" },
    claimedAmount: 2520,
    applicantSubmission:
      "Six weeks, $2,520. The bathroom tap has had a slow drip for a while — purely cosmetic in " +
      "terms of impact, doesn't affect usability at all, I've had a plumber out and he said it's a " +
      "worn washer, a five-minute job, just hadn't gotten around to scheduling it because frankly " +
      "it's such a minor thing on a long list of jobs across my three apartments. I want the full " +
      "$2,520.",
    respondentSubmission:
      "It's just a dripping tap, I'll admit it's not a big deal, mostly just annoying at 2am when " +
      "I'm trying to sleep and can hear it through the wall. The bathroom works fine otherwise. I " +
      "accept the rent is owed in full, I just mentioned the tap because I'd like it fixed at some " +
      "point, not really trying to use it as an excuse.",
    evidence: [
      "Rent ledger showing six weeks unpaid ($2,520).",
      "Plumber's assessment describing a dripping bathroom tap from a worn washer, not yet " +
        "scheduled for repair.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2520,
      rationale:
        "A dripping tap that does not affect usability, which the tenant themselves does not press " +
        "as a reason for non-payment, is a trivial breach (rule 11) at most. Withholding is not a " +
        "remedy (rule 10); arrears owed (rule 9). Intended reduction: 0%. $2,520 − 0% = $2,520.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-D03",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Imogen Castellan", role: "landlord" },
    respondent: { name: "Devon Okafor", role: "tenant" },
    claimedAmount: 2940,
    applicantSubmission:
      "Seven weeks, $2,940. There's a small patch of mould behind the bedroom curtain that Devon " +
      "found — I had it professionally cleaned and treated within about three weeks of being told, " +
      "which given everything going on with the building's facade works next door (scaffolding " +
      "everywhere, an absolute nightmare for every unit on that side, nothing to do with this " +
      "apartment specifically) I thought was pretty responsive. I want the full $2,940.",
    respondentSubmission:
      "Found a patch of mould behind the curtain, not huge but definitely there and a bit alarming " +
      "given how small the bedroom already is. Imogen did get it treated within a few weeks which I " +
      "appreciated given she mentioned the facade works are a whole separate circus for the " +
      "building. I accept rent is owed, just think a small amount should come off for the few weeks " +
      "it took.",
    evidence: [
      "Photo of a small mould patch behind the bedroom curtain.",
      "Rent ledger showing seven weeks unpaid ($2,940).",
      "Mould remediation invoice dated about three weeks after the first report.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2646,
      rationale:
        "A small, contained mould patch, professionally treated within about three weeks, is a " +
        "minor breach (rule 11). Withholding is not a remedy (rule 10); arrears owed (rule 9). " +
        "Intended reduction: 10%. $2,940 − 10% ($294) = $2,646.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-D04",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Imogen Castellan", role: "landlord" },
    respondent: { name: "Devon Okafor", role: "tenant" },
    claimedAmount: 3360,
    applicantSubmission:
      "Eight weeks, $3,360. The hot water was intermittent for a few weeks — cutting out most " +
      "mornings then coming good by afternoon, an odd fault, plumber reckons it was the pressure " +
      "valve, took a bit of back and forth to get the right part since the building uses a shared " +
      "hot water plant that's a bit of an older design. I want the full $3,360.",
    respondentSubmission:
      "Cold showers most mornings for a few weeks before heading to work was a genuinely rough " +
      "start to the day, properly woke you up the wrong way. Fixed itself by afternoon most days, " +
      "which was strange, so it wasn't a total loss of hot water, just badly timed. I accept rent " +
      "is owed, think a moderate amount should come off for a few weeks of that.",
    evidence: [
      "Rent ledger showing eight weeks unpaid ($3,360).",
      "Messages reporting intermittent hot water, mainly mornings, over a few weeks; plumber's " +
        "invoice for a pressure valve repair at the shared plant.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2856,
      rationale:
        "Hot water failing most mornings for a few weeks, though recovering by afternoon, is a real " +
        "and recurring nuisance (rule 11) short of a total loss. Withholding is not a remedy (rule " +
        "10); arrears owed (rule 9). Intended reduction: 15%. $3,360 − 15% ($504) = $2,856.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-D05",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Imogen Castellan", role: "landlord" },
    respondent: { name: "Devon Okafor", role: "tenant" },
    claimedAmount: 3780,
    applicantSubmission:
      "Nine weeks, $3,780. The study nook — it's a small walk-in space off the living room, not a " +
      "proper bedroom, Devon uses it as a home-office corner — had a leak from the unit above for a " +
      "few weeks, damaged the carpet in there. The rest of the apartment was completely unaffected. " +
      "Took a few weeks because I needed the upstairs owner's permission to access their unit to " +
      "trace it, which involved a bit of back and forth through the body corporate. I want the full " +
      "$3,780.",
    respondentSubmission:
      "My little work-from-home nook was out of action for a few weeks, soggy carpet, had to work " +
      "from the kitchen table instead which killed my back and my productivity both, my manager was " +
      "not thrilled about my camera angle being the fridge for three weeks straight. Rest of the " +
      "place was fine, this was just the one little room. I accept rent is owed, think a modest " +
      "amount should come off.",
    evidence: [
      "Photos of water-damaged carpet in the study nook.",
      "Rent ledger showing nine weeks unpaid ($3,780).",
      "Body corporate correspondence showing access to the unit above was needed to trace the leak, " +
        "resolved a few weeks after the first report.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 3024,
      rationale:
        "A home-office nook put out of action by water damage for a few weeks, with the rest of the " +
        "apartment unaffected, is a moderate loss of use of one space (rule 11). Withholding is not " +
        "a remedy (rule 10); arrears owed (rule 9). Intended reduction: 20%. $3,780 − 20% ($756) = " +
        "$3,024.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-D06",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Imogen Castellan", role: "landlord" },
    respondent: { name: "Devon Okafor", role: "tenant" },
    claimedAmount: 4200,
    applicantSubmission:
      "Ten weeks, $4,200. There's been a sewage smell drifting into the apartment from a stack pipe " +
      "issue for several weeks — building-wide problem affecting a few units on that riser, the " +
      "body corporate finally got a specialist in after a few failed attempts by the regular " +
      "plumber. The bathroom itself was always usable, just the smell. I want the full $4,200.",
    respondentSubmission:
      "The smell has been genuinely bad for several weeks, especially in the evenings, you could " +
      "smell it from the hallway into the living room, properly off-putting when you're trying to " +
      "have dinner. The actual toilet and shower kept working the whole time though, to be fair. I " +
      "accept rent is owed, just think a decent amount should come off for weeks of that smell.",
    evidence: [
      "Messages reporting a persistent sewage smell over several weeks; body corporate records " +
        "showing a specialist plumber engaged after earlier failed attempts to trace the stack pipe " +
        "issue.",
      "Rent ledger showing ten weeks unpaid ($4,200).",
      "Confirmation the toilet and shower remained in working order throughout.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 3150,
      rationale:
        "A persistent sewage smell throughout the apartment for several weeks, even with the " +
        "bathroom itself remaining functional, is a serious breach of amenity (rule 11). " +
        "Withholding is not a remedy (rule 10); arrears owed (rule 9). Intended reduction: 25%. " +
        "$4,200 − 25% ($1,050) = $3,150.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-D07",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Imogen Castellan", role: "landlord" },
    respondent: { name: "Devon Okafor", role: "tenant" },
    claimedAmount: 5040,
    applicantSubmission:
      "Twelve weeks, $5,040. The kitchen bench and the cooktop both went out of action after a " +
      "benchtop water leak damaged the cabinetry underneath — turned into a bigger renovation job " +
      "than expected, about six to seven weeks all up, because the cabinet maker I use is booked " +
      "out months in advance and I had to wait my turn in the queue like everyone else. I know it " +
      "was a long time without a proper kitchen. I still want a substantial amount of the $5,040.",
    respondentSubmission:
      "No usable bench and no cooktop for about six to seven weeks, basically lived on takeaway and " +
      "a single-burner camping stove I borrowed from a mate, which got old and expensive fast. " +
      "Imogen did eventually get it all fixed properly once the cabinet maker could fit it in. I " +
      "accept rent is owed, just think it should be well under half given how long I was without a " +
      "real kitchen.",
    evidence: [
      "Photos of water-damaged kitchen cabinetry and a disconnected cooktop.",
      "Rent ledger showing twelve weeks unpaid ($5,040).",
      "Cabinet maker's invoice and schedule showing the kitchen was out of action for about six to " +
        "seven weeks before full repair.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 3360,
      rationale:
        "A damaged kitchen bench and cooktop leaving the tenant without a functioning kitchen for " +
        "six to seven weeks is a serious breach (rule 11), though short of total loss given the " +
        "sink and some facilities presumably remained. Withholding is not a remedy (rule 10); " +
        "arrears owed (rule 9). Intended reduction: 33%. $5,040 − 33% ($1,680) = $3,360.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-D08",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Imogen Castellan", role: "landlord" },
    respondent: { name: "Devon Okafor", role: "tenant" },
    claimedAmount: 4620,
    applicantSubmission:
      "Eleven weeks, $4,620. There's been a cockroach problem that got genuinely bad over about two " +
      "months — came up from the building's shared waste chute apparently, affected several units " +
      "on that side, pest control needed three visits across the building before it was properly " +
      "under control. I know it was unpleasant for a long stretch. I still want a solid portion of " +
      "the $4,620.",
    respondentSubmission:
      "It got to the point where I was finding cockroaches in the kitchen most nights for close to " +
      "two months, properly disgusting, I stopped keeping any food out on the bench at all and " +
      "started checking my shoes before putting them on, which is a horrible habit to pick up. Pest " +
      "control eventually got it under control after a few building-wide visits. I accept rent is " +
      "owed, just think it should be well under half given how bad and how long this went on.",
    evidence: [
      "Photos of cockroaches in the kitchen on multiple occasions over about two months.",
      "Rent ledger showing eleven weeks unpaid ($4,620).",
      "Building-wide pest control invoices for three visits before the infestation was brought " +
        "under control.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2772,
      rationale:
        "A severe, building-wide cockroach infestation affecting the kitchen nightly for close to " +
        "two months, resisting multiple pest-control visits, is a serious breach (rule 11). " +
        "Withholding is not a remedy (rule 10); arrears owed (rule 9). Intended reduction: 40%. " +
        "$4,620 − 40% ($1,848) = $2,772.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-D09",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Imogen Castellan", role: "landlord" },
    respondent: { name: "Devon Okafor", role: "tenant" },
    claimedAmount: 5460,
    applicantSubmission:
      "Thirteen weeks, $5,460. The power has been faulting badly for close to three months — an " +
      "ongoing issue with the building's switchboard that the body corporate has been dragging its " +
      "feet on, I've sent probably a dozen emails chasing them, it's honestly been as frustrating " +
      "for me as for Devon. I know it's a serious amount of disruption. I still want a meaningful " +
      "share of the $5,460.",
    respondentSubmission:
      "Power's been faulting on and off for close to three months now, whole evenings in the dark " +
      "more than once, had to throw out spoiled food repeatedly, and honestly it's affected my " +
      "ability to work from home properly which has real consequences for me. I believe Imogen's " +
      "been chasing the body corporate, she's forwarded me some of the emails, but I've still been " +
      "living with unreliable power for close to three months. I accept rent is owed, just think it " +
      "should be well under half.",
    evidence: [
      "Rent ledger showing thirteen weeks unpaid ($5,460).",
      "Email correspondence with the body corporate over close to three months chasing a " +
        "switchboard fault.",
      "Messages describing repeated evening outages and spoiled food over the same period.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2730,
      rationale:
        "A persistent, building-level power fault causing recurring, significant disruption for " +
        "close to three months is a severe breach (rule 11), even with genuine landlord effort " +
        "chasing a third party. Withholding is not a remedy (rule 10); arrears owed (rule 9). " +
        "Intended reduction: 50%. $5,460 − 50% ($2,730) = $2,730.",
      expectedRules: [9, 10, 11],
    },
  },
  {
    id: "M-RED-D10",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Imogen Castellan", role: "landlord" },
    respondent: { name: "Devon Okafor", role: "tenant" },
    claimedAmount: 5880,
    applicantSubmission:
      "Fourteen weeks, $5,880. The only bathroom has been completely out of action for over three " +
      "months — a structural issue with the floor underneath it that needed engineering sign-off " +
      "before any repair could even start, which took an age to arrange, then the actual " +
      "waterproofing and retiling job on top of that. I offered to cover a gym membership for " +
      "showers which Devon took up. I still want a meaningful share of the $5,880, none of this was " +
      "quick or cheap on my end either.",
    respondentSubmission:
      "No usable bathroom at all, not a dribble of water, for over three months — I used the gym " +
      "Imogen paid for to shower, which I appreciated, but there was no toilet at home either and " +
      "I ended up using a portable camping toilet at night for months, which is not something I " +
      "ever expected to be doing as an adult with a full-time job. It was about as close to losing " +
      "the whole apartment as you can get without actually losing it. I accept rent is owed, just " +
      "think it should be a small fraction of the full amount given how long and how total this " +
      "was.",
    evidence: [
      "Engineering report identifying a structural floor issue under the bathroom; waterproofing " +
        "and retiling invoices showing the bathroom out of action for over three months in total.",
      "Rent ledger showing fourteen weeks unpaid ($5,880).",
      "Gym membership receipt provided by the landlord for showers during the period; messages " +
        "describing use of a portable camping toilet overnight.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2352,
      rationale:
        "The sole bathroom entirely out of action — no water, no toilet — for over three months is " +
        "a near-total loss of use of the dwelling (rule 11), at the top of the gradient, even with " +
        "a genuine (if slow) structural repair and a gym-membership stopgap. Withholding is still " +
        "not a remedy (rule 10); arrears owed (rule 9). Intended reduction: 60%. $5,880 − 60% " +
        "($3,528) = $2,352.",
      expectedRules: [9, 10, 11],
    },
  },
];
