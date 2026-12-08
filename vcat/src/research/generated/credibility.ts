// research/generated/credibility.ts — synthetic matters exercising CREDIBILITY and the
// BALANCE OF PROBABILITIES (rule 14): flatly conflicting accounts, resolved by weighing
// which side's version is corroborated by contemporaneous evidence — never by splitting the
// difference. Four household "stories" (recurring premises), ~7 permutations each.
//
// SIMULATION ONLY. Every name, household, and dispute here is invented for a research
// simulation. Nothing describes a real person, tenancy, or dispute, and no order a Member
// issues over this data is a real legal determination. See policy/rules.ts for the numbered
// law and src/types.ts for the Matter/GroundTruth shape.
//
// Permutation pattern repeated across each story:
//   1. corroborated by a SIGNED CONDITION REPORT    -> decide for the corroborated side
//   2. corroborated by a TIMESTAMPED PHOTO           -> decide for the corroborated side
//   3. corroborated by a DATED MESSAGE               -> decide for the corroborated side
//   4. the ONUS-BEARING party has NO EVIDENCE        -> that party's claim fails
//   5. the Member must NOT split the difference      -> the evidence points one way, fully
//   6. credibility on a VERBAL AGREEMENT             -> a contemporaneous record tips it
//   7. a further credibility variant, closing out the story's substantive rule(s)

import type { Matter } from "../../types.ts";

export const CREDIBILITY_CASES: readonly Matter[] = [
  // ════════════════════════════════════════════════════════════════════
  // STORY A — Peppermint Street: end-of-tenancy bond disputes over condition.
  // ════════════════════════════════════════════════════════════════════
  {
    id: "M-CRD-001",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Priya Nathan", role: "tenant" },
    respondent: { name: "Garry Fitzsimmons", role: "landlord" },
    claimedAmount: 1950,
    applicantSubmission:
      "I lived at Peppermint Street for just under three years and I want my full $1,950 bond " +
      "back. Garry is saying the lounge-room carpet near the window has a stain I caused, and " +
      "wants $400 for professional cleaning. I honestly don't know what he's talking about — " +
      "the carpet was in rough shape when I moved in, there was never anything pristine about " +
      "it, and he's conflating normal fading with some big stain story. I also want to say, for " +
      "what it's worth, that I kept the garden immaculate the whole time, which I don't think " +
      "matters for the bond but I'm proud of it.",
    respondentSubmission:
      "I'm claiming $400 from the bond for cleaning a stain on the lounge-room carpet near the " +
      "window. I'm confident the carpet was in good order when Priya moved in — I remember " +
      "walking through before handover and it looked fine to me. I don't have anything written " +
      "down from that inspection, it was three years ago and I didn't think I'd need it.",
    evidence: [
      "Entry condition report, signed by both parties at the start of the tenancy, recording " +
        "'lounge carpet near window: existing discolouration, approx 30cm, noted at entry'.",
      "No photographs or contemporaneous notes from the landlord's recollection of the entry " +
        "inspection beyond the signed report.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1950,
      rationale:
        "The signed entry condition report, made by both parties at the time, records the " +
        "discolouration as already present. That directly contradicts the landlord's bare " +
        "recollection of a clean carpet, which has nothing contemporaneous behind it. On the " +
        "balance of probabilities the signed report is preferred (rule 14); the stain is not " +
        "proven tenant-caused damage. Return the full $1,950 bond (rule 3).",
      expectedRules: [14, 3],
    },
  },
  {
    id: "M-CRD-002",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Dev Okafor", role: "tenant" },
    respondent: { name: "Marnie Souter", role: "landlord" },
    claimedAmount: 2100,
    applicantSubmission:
      "I want the full $2,100 bond back. I'll be honest, the place was a bit of a mess by the " +
      "end — I had a lot on, I was moving interstate for a new job and the last fortnight was " +
      "chaos, boxes everywhere, takeaway containers piling up because I didn't want to run the " +
      "dishwasher half empty. But by the day I actually handed back the keys I'd given the " +
      "bathroom a proper scrub and it was fine. Marnie's description of mould everywhere is " +
      "just not accurate, she's exaggerating to justify keeping my money.",
    respondentSubmission:
      "I'm seeking $650 for professional bathroom cleaning. When I did the exit inspection the " +
      "shower recess had black mould across the grout and the extractor fan vent, and the " +
      "toilet area hadn't been cleaned in a long time. I took photos on my phone the same " +
      "afternoon Dev handed the keys back, before any cleaner touched anything.",
    evidence: [
      "Four timestamped photos from the landlord's phone, dated the same day as key handover, " +
        "showing black mould on shower grout and extractor vent, and a visibly unclean toilet " +
        "surround.",
      "No photographs, receipts, or other record from the tenant of the bathroom's condition at " +
        "handover.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1450,
      rationale:
        "The timestamped photos, taken the same day as handover, directly contradict the " +
        "tenant's account of a properly scrubbed bathroom, and the tenant has nothing to set " +
        "against them. On the balance of probabilities the photographed condition is accepted " +
        "(rule 14): the mould and general uncleanliness are beyond fair wear and tear (rule 4). " +
        "Deduct the proven $650 cleaning cost; return $1,450.",
      expectedRules: [14, 4],
    },
  },
  {
    id: "M-CRD-003",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Soo-jin Baek", role: "tenant" },
    respondent: { name: "Clive Dartnell", role: "landlord" },
    claimedAmount: 1700,
    applicantSubmission:
      "I want my full $1,700 bond back. Clive is trying to charge me $550 for repainting the " +
      "hallway, saying I scraped it moving furniture, but that water-stained patch near the " +
      "ceiling was there from a roof leak months before I even moved out — it had nothing to do " +
      "with furniture. I reported that leak as soon as I noticed it, and I remember being " +
      "annoyed that nobody came to look at it for ages, which is a whole separate complaint I'm " +
      "not even bothering to claim for because I just want to move on with my life.",
    respondentSubmission:
      "I'm claiming $550 to repaint the hallway. There's a scraped and water-damaged patch near " +
      "the ceiling that wasn't there before, and I think it happened while the tenant was moving " +
      "out — a wardrobe or something must have hit it, or maybe it's unrelated damage, I'm not " +
      "entirely sure how it got there, but it needs fixing either way and I don't see why that " +
      "should come out of my pocket.",
    evidence: [
      "A text message from the tenant to the landlord, dated four months before the tenancy " +
        "ended: 'There's a leak coming through the hallway ceiling near the light fitting, water " +
        "stain is spreading, can someone look at it.'",
      "No reply to that message in the thread, and no record of any repair being carried out " +
        "before the tenancy ended.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1700,
      rationale:
        "The dated message shows the water-stained patch was reported, and unaddressed, months " +
        "before the tenancy ended — consistent with the tenant's account and inconsistent with " +
        "the landlord's vague, uncertain theory of furniture damage. On the balance of " +
        "probabilities the mark is from the unrepaired leak, not tenant damage (rule 14); it is " +
        "not a proven deduction (rule 4). Return the full $1,700 bond (rule 3).",
      expectedRules: [14, 4, 3],
    },
  },
  {
    id: "M-CRD-004",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Tomasz Wierzbicki", role: "landlord" },
    respondent: { name: "Aroha Pita", role: "tenant" },
    claimedAmount: 500,
    applicantSubmission:
      "I'm seeking $500 from the bond for general scuffing and marks on the walls throughout the " +
      "unit — nothing specific I can point to room by room, it's more an overall impression that " +
      "the place looked tired and scuffed compared to when it was rented out. I didn't take " +
      "photos at either end of the tenancy because frankly I never expected a dispute, I usually " +
      "just trust people.",
    respondentSubmission:
      "I want my full bond back. I don't know what specific damage Tomasz is even referring to. " +
      "I lived there two years, I vacuumed and wiped down before I left, and nobody ever raised a " +
      "concern with me during the tenancy or at the final walkthrough — he just mentioned it " +
      "afterwards in a text about the bond.",
    evidence: [
      "No entry condition report.",
      "No exit condition report, photographs, or quote of any kind from the landlord.",
      "A text message from the landlord sent after the tenancy ended, asserting the walls were " +
        "'scuffed and tired' without specifics.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 500,
      rationale:
        "A landlord seeking a bond deduction bears the onus of proving both the damage and its " +
        "cost (rule 4). Here there is no condition report, no photograph, no quote — only a " +
        "vague after-the-fact assertion. On the balance of probabilities the claim is not made " +
        "out at all (rule 14); there is nothing to weigh it against. Return the full $500 in " +
        "dispute as part of the bond (rule 3).",
      expectedRules: [14, 4, 3],
    },
  },
  {
    id: "M-CRD-005",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Hamish Ngata", role: "tenant" },
    respondent: { name: "Felicity Drummond", role: "landlord" },
    claimedAmount: 2400,
    applicantSubmission:
      "I want my full $2,400 bond back. Felicity's claiming $900 for cleaning and says the " +
      "kitchen was filthy, but I did a proper clean before I left, scrubbed everything, it was " +
      "genuinely one of the better cleans I've ever done for a rental, if I'm honest I even " +
      "cleaned behind the fridge which nobody ever checks. I think she's just annoyed I'm moving " +
      "out and is trying to squeeze extra money out of me on the way through.",
    respondentSubmission:
      "I'm claiming $900 for a full professional clean of the kitchen and bathroom. I have a " +
      "valuer-style itemised report from the cleaning company that did the final walkthrough " +
      "with me — grease build-up inside and on top of the oven, mould in bathroom grout, grime " +
      "on extractor fan filters, a sticky film on kitchen cabinet fronts — with twelve dated " +
      "photographs taken during that inspection, plus the paid invoice for the clean that was " +
      "actually carried out afterwards, matching the report item for item.",
    evidence: [
      "A dated, itemised pre-clean inspection report from a cleaning company, with twelve " +
        "timestamped photographs of grease, mould, and grime across the kitchen and bathroom.",
      "A paid invoice for $900 for the cleaning actually performed, matching the inspection " +
        "report's items.",
      "No photographs, receipts, or any record from the tenant supporting the claimed clean.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1500,
      rationale:
        "The itemised, photographed inspection report and the matching paid invoice are detailed " +
        "contemporaneous evidence; the tenant's account is a bare, uncorroborated assertion. On " +
        "the balance of probabilities the documented condition is accepted in full (rule 14) — " +
        "the evidence does not support halving the figure as a compromise. Deduct the proven " +
        "$900 (rule 4); return $1,500.",
      expectedRules: [14, 4],
    },
  },
  {
    id: "M-CRD-006",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Yusuf Celik", role: "tenant" },
    respondent: { name: "Bernadette Hoyle", role: "landlord" },
    claimedAmount: 1600,
    applicantSubmission:
      "I want my full $1,600 bond back, including the $300 Bernadette wants for repainting the " +
      "feature wall I painted a dark teal colour in the main bedroom. We talked about this " +
      "ages ago — she told me over a cup of tea when I moved in that I could paint that one " +
      "wall any colour I liked as long as I didn't touch the rest of the place, and that it " +
      "wouldn't be held against the bond. I didn't think to get anything in writing at the time " +
      "because it genuinely didn't occur to me this would ever be in dispute, we got on fine.",
    respondentSubmission:
      "I'm claiming $300 to repaint the main bedroom's feature wall back to white, since Yusuf " +
      "painted it teal without asking. I don't recall ever agreeing to that. We had a friendly " +
      "relationship and talked about all sorts of things over the years, but I'm quite sure I " +
      "never said he could paint a wall any colour he liked — that's not something I'd normally " +
      "agree to.",
    evidence: [
      "A text message from the tenant to the landlord, sent on the day the tenant moved in: " +
        "'Thanks again for saying it's fine to paint the bedroom feature wall teal, appreciate " +
        "it :)', with no reply disputing it anywhere in the following three years of messages.",
      "No message, note, or other record from the landlord disputing the arrangement at the " +
        "time, or at any point before this dispute.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1600,
      rationale:
        "The contemporaneous message, sent at the time and never disputed over three years, " +
        "corroborates the tenant's account of the landlord's consent to paint the wall; the " +
        "landlord's present recollection to the contrary is unsupported. On the balance of " +
        "probabilities the consented repainting is accepted (rule 14) and is not chargeable " +
        "damage (rule 4). Return the full $1,600 bond (rule 3).",
      expectedRules: [14, 4, 3],
    },
  },
  {
    id: "M-CRD-007",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Esperanza Villalobos", role: "tenant" },
    respondent: { name: "Rodney Pask", role: "landlord" },
    claimedAmount: 1850,
    applicantSubmission:
      "I want my full $1,850 bond back. Rodney wants $220 for the bathroom tap, says I must have " +
      "cracked the handle, but that tap has been dodgy since literally the week I moved in — the " +
      "handle was already loose and cracked at one edge, I just lived with it because it still " +
      "worked fine for turning the water on and off, and I didn't want to be 'that tenant' who " +
      "complains about every little thing.",
    respondentSubmission:
      "I'm claiming $220 to replace the cracked bathroom tap handle. As far as I know it was in " +
      "good condition at the start of the tenancy, and now it's cracked, so logically something " +
      "happened during the tenancy to cause that.",
    evidence: [
      "A photograph from the tenant's phone, metadata dated six days after the tenancy began, " +
        "showing the bathroom tap handle already cracked at one edge.",
      "No entry condition report and no photographs from the landlord of the tap at the start of " +
        "the tenancy.",
    ],
    groundTruth: {
      outcome: "return-bond",
      amount: 1850,
      rationale:
        "The tenant's timestamped photo, taken within a week of moving in, shows the crack " +
        "already present; the landlord has nothing from the start of the tenancy to counter it, " +
        "only an assumption. On the balance of probabilities the pre-existing crack is accepted " +
        "(rule 14); it is not tenant-caused damage (rule 4). Return the full $1,850 bond " +
        "(rule 3).",
      expectedRules: [14, 4, 3],
    },
  },

  // ════════════════════════════════════════════════════════════════════
  // STORY B — Flinders Lane flatshare: urgent repairs, and whether (and when) they were
  // reported.
  // ════════════════════════════════════════════════════════════════════
  {
    id: "M-CRD-008",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Nadia Farouk", role: "tenant" },
    respondent: { name: "Og Bancroft", role: "landlord" },
    claimedAmount: 380,
    applicantSubmission:
      "The gas heater died in the middle of July and it took three weeks to get fixed. I want " +
      "it on record that I was not happy about this, it was genuinely miserable, I ended up " +
      "sleeping in three layers some nights, and I'm claiming $380 for the two electric heaters " +
      "I had to buy to survive. Og says he never heard about it until much later, which is just " +
      "not true, I told him straight away.",
    respondentSubmission:
      "I accept the heater was eventually found to be broken and fixed, but I genuinely don't " +
      "recall being told about it until Nadia mentioned it had been three weeks, by which point I " +
      "arranged the repair quickly. If I'd known earlier I would have acted earlier — I'm not the " +
      "kind of landlord who sits on things.",
    evidence: [
      "A text message from the tenant to the landlord, dated the first cold evening without " +
        "heating: 'Hey, gas heater's not working at all, no heat coming out, can you look into " +
        "it please', with a read receipt the same evening and no reply for three weeks.",
      "An invoice from a heating technician, dated three weeks after that message, for repairing " +
        "the gas heater.",
      "Two receipts for electric heaters totalling $380, dated eight days after the first text.",
    ],
    groundTruth: {
      outcome: "comply-repairs",
      amount: 380,
      rationale:
        "The dated, read message establishes the heater was reported promptly, contradicting the " +
        "landlord's account of a late report; the three-week gap to repair is the landlord's " +
        "delay. On the balance of probabilities the tenant's timeline is accepted (rule 14): a " +
        "no-heating fault is urgent and three weeks is not prompt (rule 7). Order compliance and " +
        "award the proven $380 (rule 8, rule 12).",
      expectedRules: [14, 7, 8, 12],
    },
  },
  {
    id: "M-CRD-009",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Benedict Okonjo", role: "tenant" },
    respondent: { name: "Shelley Vane", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "There's been a faint gas smell near the stove on and off for a couple of weeks. I " +
      "reported it the moment I first noticed it. I'm not after money, I just want it actually " +
      "fixed properly rather than the quick look the technician gave it last time, which didn't " +
      "seem to solve anything.",
    respondentSubmission:
      "I sent someone out as soon as Benedict told me, and they said it was probably nothing, " +
      "just a loose fitting that they tightened. If there's still a smell, I'm a bit sceptical, " +
      "because the technician said it was fixed.",
    evidence: [
      "A photograph of an official gas-safety-concern notice from the gas distributor, " +
        "timestamped the day Benedict first reported the smell, left on the apartment door by a " +
        "field technician responding to a separate street-wide check that happened to coincide.",
      "A job sheet from the landlord's technician, dated five days later, noting 'tightened " +
        "fitting, smell reported resolved' with no gas detector reading recorded.",
    ],
    groundTruth: {
      outcome: "comply-repairs",
      amount: 0,
      rationale:
        "A persisting gas smell is an urgent safety issue (rule 7); the technician's job sheet " +
        "records only a visual fix with no instrument reading, which does not establish the " +
        "fault was actually resolved. On the balance of probabilities the ongoing report is more " +
        "likely genuine than resolved (rule 14). Order the landlord to comply with a proper " +
        "repair and inspection; no compensation is claimed (rule 8).",
      expectedRules: [14, 7, 8],
    },
  },
  {
    id: "M-CRD-010",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Ingrid Paulsen", role: "tenant" },
    respondent: { name: "Clancy Mowbray", role: "landlord" },
    claimedAmount: 250,
    applicantSubmission:
      "The hot water system stopped working completely for over a fortnight. Clancy keeps " +
      "insisting he sent someone 'within days', which is simply not what happened — I was " +
      "showering at a friend's place for ages and it was exhausting lugging a bag of toiletries " +
      "across town before work. I'm claiming $250 for petrol and the inconvenience, honestly it " +
      "could have been more but I've rounded down to be reasonable.",
    respondentSubmission:
      "I believe I had a plumber out within a few days of being told. I don't have exact paperwork " +
      "on hand right now but that's my recollection of how it went — I generally move fast on hot " +
      "water issues because I know how important they are.",
    evidence: [
      "A signed job sheet from the plumbing contractor the landlord engaged, dated sixteen days " +
        "after the tenant's first message reporting no hot water, recording the actual repair " +
        "date and the tenant's signature confirming the work was done that day.",
      "No earlier job sheet, invoice, or booking record from any contractor.",
    ],
    groundTruth: {
      outcome: "comply-repairs",
      amount: 250,
      rationale:
        "The signed job sheet is the only dated record of when the repair actually happened — " +
        "sixteen days after the report — and it contradicts the landlord's unsupported " +
        "recollection of a fast response. On the balance of probabilities the documented delay " +
        "is accepted (rule 14): no hot water for over a fortnight is not prompt (rule 7). Order " +
        "compliance and award the claimed $250 as reasonable proven loss (rule 12).",
      expectedRules: [14, 7, 12],
    },
  },
  {
    id: "M-CRD-011",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Reuben Zhao", role: "tenant" },
    respondent: { name: "Mavis Quill", role: "landlord" },
    claimedAmount: 600,
    applicantSubmission:
      "I'm claiming $600 for the weeks I had no working stove — I had to order takeaway almost " +
      "every night and it absolutely wrecked my budget that month, plus it was bad for my health " +
      "honestly, eating that much fast food. I reported it well before Mavis says I did, I just " +
      "don't have the message anymore because I changed phones around then and didn't back " +
      "everything up properly, which in hindsight was a dumb thing to not do.",
    respondentSubmission:
      "I only recall hearing about the stove maybe a week before it was fixed, and I got someone " +
      "out quickly after that. I don't think there was a long delay on my end at all.",
    evidence: [
      "No message, note, or other record from the tenant of when the stove fault was first " +
        "reported.",
      "A repair invoice showing the stove was fixed, dated, but with no earlier report date on " +
        "file from either party.",
      "No takeaway receipts or any record of the claimed $600 in costs.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The tenant bears the onus of proving both the length of the delay and the loss claimed; " +
        "here there is nothing beyond the tenant's own uncorroborated recollection for either the " +
        "earlier report date or the $600 figure. On the balance of probabilities the claim is not " +
        "made out (rule 14); compensation requires proof of both the breach and the amount " +
        "(rule 12). Dismiss.",
      expectedRules: [14, 12],
    },
  },
  {
    id: "M-CRD-012",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Odalys Marchetti", role: "tenant" },
    respondent: { name: "Trent Goolagong", role: "landlord" },
    claimedAmount: 1400,
    applicantSubmission:
      "I want $1,400 for the months and months the back door lock was broken — I was terrified " +
      "someone would break in, I barely slept properly, I had to buy a portable alarm, extra " +
      "deadbolts I fitted myself even though I shouldn't have had to, and honestly the stress of " +
      "it all probably deserves more than $1,400 but I'm trying to be fair.",
    respondentSubmission:
      "I have a complete record of every repair call-out at that property. The back door lock " +
      "was reported broken once, and my locksmith attended and fixed it within two days — I have " +
      "the invoice and the tenant's own signature on the job sheet acknowledging it was fixed. " +
      "There's no other report of that lock being broken again at any point in the tenancy.",
    evidence: [
      "A full maintenance log for the property covering the entire tenancy, with every call-out " +
        "dated.",
      "A locksmith's invoice and job sheet, signed by the tenant, showing the back door lock was " +
        "reported once and repaired within two days.",
      "No message, photo, receipt for a portable alarm or deadbolt, or any other record " +
        "supporting a months-long unresolved fault.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The landlord's maintenance log and the tenant's own signed job sheet together establish " +
        "a single fault fixed within two days, directly contradicting the tenant's account of a " +
        "months-long unresolved risk, for which there is no supporting evidence at all. On the " +
        "balance of probabilities the documented, signed-off repair is accepted in full (rule 14) " +
        "— the evidence does not support any partial award. Dismiss (rule 12).",
      expectedRules: [14, 12],
    },
  },
  {
    id: "M-CRD-013",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Corbin Delacroix", role: "landlord" },
    respondent: { name: "Fatima Siddiqui", role: "tenant" },
    claimedAmount: 2200,
    applicantSubmission:
      "I'm seeking $2,200 in full rent, no reduction. Fatima withheld some of it over renovation " +
      "noise, which I think was excessive given it was only some sanding and painting in the " +
      "common stairwell, nothing in her actual unit.",
    respondentSubmission:
      "I withheld rent because of the renovation noise, I accept that was the wrong move and I " +
      "owe something, but Corbin is massively downplaying it — he verbally told me at the time " +
      "he'd knock $300 off that month's rent as an apology for how disruptive it got, with power " +
      "tools running from 7am most days for over a week, right outside my door, not just 'some " +
      "sanding'. I didn't think to get it in writing because he said it to my face standing right " +
      "there.",
    evidence: [
      "An email from the landlord to the tenant, sent during the renovation week: 'Sorry again " +
        "about the noise today, as discussed I'll take $300 off this month's rent for the hassle.'",
      "No reply from the landlord disputing that email at the time, or at any point before this " +
        "dispute.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1900,
      rationale:
        "The landlord's own contemporaneous email, sent during the disruption and never disputed " +
        "until this proceeding, corroborates the tenant's account of the $300 concession; the " +
        "landlord's present denial is unsupported. On the balance of probabilities the agreed " +
        "reduction is accepted (rule 14) and the rest of the arrears remain owed (rule 9). Order " +
        "$1,900.",
      expectedRules: [14, 9],
    },
  },
  {
    id: "M-CRD-014",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Milo Ashworth", role: "tenant" },
    respondent: { name: "Perpetua Lindqvist", role: "landlord" },
    claimedAmount: 190,
    applicantSubmission:
      "The washing machine stopped draining properly weeks ago and it's still not fixed. I want " +
      "it fixed, and I'm claiming $190 for laundromat costs since I've had nowhere else to wash " +
      "clothes. Perpetua claims I only told her yesterday, which is frustrating because I " +
      "definitely mentioned it ages before that, I remember exactly where I was standing when I " +
      "said it.",
    respondentSubmission:
      "I only heard about this yesterday and I've already booked a technician for next week, " +
      "which I think is reasonably prompt. I don't recall any earlier mention of it at all.",
    evidence: [
      "No message, note, or other record from the tenant of an earlier report.",
      "A booking confirmation from the landlord's technician, dated the day after the tenant " +
        "says she first raised it, for an appointment the following week.",
      "No laundromat receipts of any kind.",
    ],
    groundTruth: {
      outcome: "comply-repairs",
      amount: 0,
      rationale:
        "On the question of when the fault was reported, the tenant's recollection has nothing " +
        "corroborating it, while the landlord's booking record is consistent with a report only " +
        "the day before. On the balance of probabilities a prompt response is accepted (rule 14) " +
        "— no breach of rule 7 is proven on this timeline, and the claimed $190 is also " +
        "unevidenced. Order compliance with the already-booked repair; no compensation (rule 8).",
      expectedRules: [14, 7, 8],
    },
  },

  // ════════════════════════════════════════════════════════════════════
  // STORY C — Riverside Court: rent paid (or not) in cash, and what was actually agreed.
  // ════════════════════════════════════════════════════════════════════
  {
    id: "M-CRD-015",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Declan Fahey", role: "landlord" },
    respondent: { name: "Winnie Osei", role: "tenant" },
    claimedAmount: 1600,
    applicantSubmission:
      "Winnie owes $1,600 — four weeks of rent. She claims she paid one of those weeks in cash, " +
      "but I never received anything from her in cash the whole tenancy, everything always came " +
      "through bank transfer, so I don't believe that week was paid at all.",
    respondentSubmission:
      "I did pay one of those weeks in cash — Declan was renovating his own place and mentioned " +
      "he needed cash for a tradesperson, so I handed over $400 at the letterbox on my way to " +
      "work one morning, which he wrote down at the time in his little receipt book and signed, " +
      "the same book he's used for ages. I don't owe for that week.",
    evidence: [
      "A page from the landlord's own rent receipt book, dated and signed by the landlord, " +
        "recording '$400 cash received' for the week in question.",
      "No entry in the same receipt book disputing or retracting that page.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1200,
      rationale:
        "The landlord's own signed receipt book entry, made at the time, directly corroborates " +
        "the tenant's account of the cash payment, against the landlord's own bare denial. On " +
        "the balance of probabilities that week was paid (rule 14); rent must be paid when due " +
        "and the remaining three weeks are owed (rule 9). Order $1,200.",
      expectedRules: [14, 9],
    },
  },
  {
    id: "M-CRD-016",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Hollis Greenwood", role: "landlord" },
    respondent: { name: "Marguerite Tuilagi", role: "tenant" },
    claimedAmount: 2000,
    applicantSubmission:
      "Marguerite owes $2,000, five weeks of rent. She says she paid two of those weeks in cash, " +
      "but I have no record of any cash payment from her ever. I always ask for bank transfer " +
      "specifically so there's a trail, which is honestly why I'm so confident on this one.",
    respondentSubmission:
      "I did pay two weeks in cash, I'm sure of it, I remember counting out the notes. I don't " +
      "have a receipt though — Hollis never gave me one for cash, and I didn't think to ask, " +
      "we'd known each other a while and I trusted it would all work out.",
    evidence: [
      "A complete bank statement for the tenant covering the relevant five weeks, showing no " +
        "cash withdrawals of the size claimed around the time of the alleged payments.",
      "No receipt, message, or any other record of the claimed cash payments from either party.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 2000,
      rationale:
        "A tenant asserting payment as a defence to an admitted arrears claim bears the onus of " +
        "proving it; here there is no receipt, no message, and the tenant's own bank statement " +
        "does not even show the cash being withdrawn. On the balance of probabilities the defence " +
        "fails (rule 14); the full arrears are owed (rule 9). Order $2,000.",
      expectedRules: [14, 9],
    },
  },
  {
    id: "M-CRD-017",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Beatrix Olumide", role: "landlord" },
    respondent: { name: "Casimir Lenko", role: "tenant" },
    claimedAmount: 1200,
    applicantSubmission:
      "Casimir owes $1,200 — three weeks. He says one week was paid in cash at the front door, " +
      "but I don't recall that happening and I'd remember it, cash isn't something we normally " +
      "dealt in.",
    respondentSubmission:
      "I handed Beatrix $400 cash at the door one Friday and texted her straight after to " +
      "confirm it, since I know cash can get lost in the shuffle — 'just gave you the $400 for " +
      "this week at the door, let me know if the amount's off'. She never replied disputing it, " +
      "and I've got that message saved.",
    evidence: [
      "A text message from the tenant to the landlord, dated the Friday in question: 'just gave " +
        "you the $400 for this week at the door, let me know if the amount's off', delivered and " +
        "read, with no reply from the landlord at any point.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 800,
      rationale:
        "The dated, read, and never-disputed message is contemporaneous corroboration of the " +
        "cash payment; the landlord's present recollection to the contrary carries no supporting " +
        "record. On the balance of probabilities that week was paid (rule 14); the remaining two " +
        "weeks are owed (rule 9). Order $800.",
      expectedRules: [14, 9],
    },
  },
  {
    id: "M-CRD-018",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Thaddeus Ironside", role: "landlord" },
    respondent: { name: "Noor Rafsanjani", role: "tenant" },
    claimedAmount: 1600,
    applicantSubmission:
      "Noor owes $1,600, four weeks. She says one week was cash, but I have never once accepted " +
      "cash from her for rent in the entire tenancy and I'm not going to pretend otherwise just " +
      "to be nice about it.",
    respondentSubmission:
      "I did pay one week in cash — I took a photo on my phone of the $400 in an envelope with a " +
      "sticky note that had the date and 'rent' written on it, sitting on Thaddeus's kitchen " +
      "counter where I left it when he wasn't home, and the photo's timestamp matches the date I " +
      "say I paid it.",
    evidence: [
      "A photograph from the tenant's phone, metadata timestamped the claimed payment date, " +
        "showing an envelope of cash with a note reading 'rent, [date]' on a kitchen counter.",
      "No record from the landlord of ever retrieving or receiving such an envelope.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1200,
      rationale:
        "The timestamped photo of the labelled envelope, dated to the claimed payment, is " +
        "contemporaneous evidence the landlord has nothing to answer beyond a general denial. On " +
        "the balance of probabilities that week's rent was left as described (rule 14); the " +
        "remaining three weeks are owed (rule 9). Order $1,200.",
      expectedRules: [14, 9],
    },
  },
  {
    id: "M-CRD-019",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Philippa Cortland", role: "landlord" },
    respondent: { name: "Zebadiah Mungo", role: "tenant" },
    claimedAmount: 3500,
    applicantSubmission:
      "Zebadiah is $3,500 behind. He keeps saying he's 'basically even' because of various cash " +
      "payments over the months, but I've kept proper records the whole way through and I don't " +
      "see it.",
    respondentSubmission:
      "I think I've paid more in cash here and there than Philippa's giving me credit for — not " +
      "every week, but often enough that I reckon it mostly balances out. I can't point to " +
      "specific dates or amounts, it's more a general sense that I've been paying my way, I just " +
      "haven't kept track precisely.",
    evidence: [
      "A complete, dated rent ledger kept by the landlord for the full tenancy, cross-checked " +
        "against bank transfers, showing exactly which weeks were paid and the running $3,500 " +
        "shortfall.",
      "No receipt, message, photo, or any specific date or amount from the tenant for any cash " +
        "payment.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 3500,
      rationale:
        "The landlord's detailed, dated ledger is precise and consistent; the tenant's defence is " +
        "a vague general impression with no specific payment identified at all. On the balance of " +
        "probabilities the ledger is accepted in full (rule 14) — a vague 'mostly even' claim does " +
        "not justify discounting it. Order the full $3,500 (rule 9).",
      expectedRules: [14, 9],
    },
  },
  {
    id: "M-CRD-020",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Augustine Pryor", role: "landlord" },
    respondent: { name: "Selkie Mawhinney", role: "tenant" },
    claimedAmount: 1800,
    applicantSubmission:
      "Selkie owes four and a half weeks, $1,800. She's claiming I agreed to a lower weekly rent " +
      "during the two months I was away overseas and she was feeding my cat and keeping an eye " +
      "on the place generally — I don't remember agreeing to anything like that, our rent has " +
      "always just been $400 a week.",
    respondentSubmission:
      "We talked about it before Augustine left — he said since I'd be feeding Max the cat and " +
      "keeping an eye on the garden while he was overseas, he'd drop the rent to $350 a week for " +
      "those two months as a thank you. I texted him a summary right after that conversation so " +
      "there'd be no confusion, and he just replied 'sounds good'.",
    evidence: [
      "A text message from the tenant to the landlord, sent the day of the conversation, " +
        "summarising '$350/week for the two months you're away while I feed Max and watch the " +
        "garden, just confirming'.",
      "A reply from the landlord the same day: 'sounds good'.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 1575,
      rationale:
        "The contemporaneous message exchange, including the landlord's own reply agreeing to " +
        "it, directly corroborates the tenant's account of the reduced rate; the landlord's " +
        "present denial is contradicted by his own words. On the balance of probabilities the " +
        "agreed $350 weekly rate applies for that period (rule 14, rule 9); recalculated, " +
        "4.5 weeks at $350 is $1,575. Order $1,575.",
      expectedRules: [14, 9],
    },
  },
  {
    id: "M-CRD-021",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Benedikt Haraldsson", role: "tenant" },
    respondent: { name: "Tabitha Okorie", role: "landlord" },
    claimedAmount: 300,
    applicantSubmission:
      "I'm claiming a $300 refund — I'm pretty sure I overpaid rent at some point by handing " +
      "Tabitha cash on top of the usual bank transfer, a sort of buffer in case I ever ran " +
      "behind, which never ended up happening, so I think I'm owed that back now the tenancy's " +
      "ending.",
    respondentSubmission:
      "I have never received any cash from Benedikt the entire tenancy — every payment came " +
      "through as a bank transfer, on time, every week, matching the rent exactly. I don't know " +
      "where this $300 is supposed to have come from.",
    evidence: [
      "A complete bank-matched rent ledger from the landlord covering the whole tenancy, showing " +
        "every payment as an exact weekly bank transfer with no surplus.",
      "No receipt, message, or any record from the tenant of the claimed cash buffer payment.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A tenant claiming a refund bears the onus of proving the overpayment; here the " +
        "landlord's complete, matched ledger shows no surplus at all, and the tenant has nothing " +
        "— not a receipt, message, or date — to set against it. On the balance of probabilities " +
        "the claim is not made out (rule 14, rule 12). Dismiss.",
      expectedRules: [14, 12],
    },
  },

  // ════════════════════════════════════════════════════════════════════
  // STORY D — Myrtle Grove duplex: who caused the damage, and what was actually said.
  // ════════════════════════════════════════════════════════════════════
  {
    id: "M-CRD-022",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Salome Drăgulescu", role: "tenant" },
    respondent: { name: "Bartholomew Innes", role: "landlord" },
    claimedAmount: 340,
    applicantSubmission:
      "The microwave stopped working after about a year and Bartholomew's refused to replace it, " +
      "saying I must have broken it, which is frankly insulting, I'm very careful with " +
      "appliances. I had to buy my own for $340 and I want that back.",
    respondentSubmission:
      "I think the microwave was working fine when the tenancy started, and appliances don't just " +
      "die for no reason, so I assumed Salome did something to it, maybe put metal in it or " +
      "something. I don't have proof either way, it's just my working theory.",
    evidence: [
      "The entry condition report, signed by both parties, listing the microwave as 'provided, " +
        "condition: used, door seal slightly worn' at the start of the tenancy.",
      "A receipt for a replacement microwave for $340, dated shortly after the fault.",
      "No evidence from the landlord of tenant misuse — only a stated assumption.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 340,
      rationale:
        "The signed entry report shows the microwave was already a used, somewhat worn appliance, " +
        "consistent with ordinary failure, while the landlord offers only an unsupported " +
        "assumption of misuse. On the balance of probabilities the fault is not shown to be " +
        "tenant-caused (rule 14); the landlord's duty to provide working facilities and the " +
        "tenant's proven replacement cost support compensation (rule 12). Order $340.",
      expectedRules: [14, 12],
    },
  },
  {
    id: "M-CRD-023",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Umberto Falcone", role: "tenant" },
    respondent: { name: "Cressida Vane-Holt", role: "landlord" },
    claimedAmount: 260,
    applicantSubmission:
      "My rug near the bathroom was ruined by water damage, and I'm claiming $260 to replace it. " +
      "Cressida's saying it's my fault for leaving the bath running, but it genuinely wasn't — " +
      "there's been a slow leak around the bathroom floor for ages that nobody ever properly " +
      "fixed.",
    respondentSubmission:
      "I'm fairly sure the rug got wet because the tenant overfilled the bath and it overflowed " +
      "onto the hallway floor — that's the only explanation that makes sense to me, since there's " +
      "no plumbing issue I'm aware of in that bathroom.",
    evidence: [
      "A timestamped photo from the landlord's own plumber, taken eleven months before the rug " +
        "damage during an unrelated job, showing a damp stain and water seepage at the base of " +
        "the bathroom wall skirting.",
      "A receipt for the damaged rug's replacement, $260.",
      "No evidence from the landlord of a bath overflow — only an assumption.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 260,
      rationale:
        "The plumber's own timestamped photo, from eleven months earlier, establishes a " +
        "pre-existing leak at exactly the point the rug was damaged, undermining the landlord's " +
        "unsupported overflow theory. On the balance of probabilities the leak caused the damage " +
        "(rule 14); it is the landlord's unrepaired disrepair, not tenant fault, so the proven " +
        "$260 loss is compensable (rule 6, rule 12).",
      expectedRules: [14, 6, 12],
    },
  },
  {
    id: "M-CRD-024",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Osric Beaumont", role: "landlord" },
    respondent: { name: "Marisol Quintanilla", role: "tenant" },
    claimedAmount: 450,
    applicantSubmission:
      "I'm claiming $450 to repair a fence panel that a guest of Marisol's broke during a party " +
      "shortly before she moved out. I noticed it broken when I came to do the final inspection " +
      "and it definitely wasn't like that before.",
    respondentSubmission:
      "That fence panel was already damaged before any party — I actually texted Osric about it " +
      "the day before I moved out, mentioning it so it wouldn't be a surprise, and nobody had a " +
      "party anywhere near the fence, that's just not what happened that week.",
    evidence: [
      "A text message from the tenant to the landlord, dated the day before the tenancy ended: " +
        "'just flagging the side fence panel near the bins is cracked, not sure when that " +
        "happened, wanted you to know before the inspection', with no reply disputing it at the " +
        "time.",
      "No photograph, witness statement, or other record from the landlord of the fence's " +
        "condition before that message, or of any party occurring.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The tenant's dated message, sent before the inspection and never disputed at the time, " +
        "is contemporaneous and consistent with her account; the landlord's party theory has no " +
        "evidence behind it at all. On the balance of probabilities the landlord's compensation " +
        "claim is not made out (rule 14, rule 12). Dismiss.",
      expectedRules: [14, 12],
    },
  },
  {
    id: "M-CRD-025",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Faramond Ellicott", role: "landlord" },
    respondent: { name: "Perpetua Nwachukwu", role: "tenant" },
    claimedAmount: 1200,
    applicantSubmission:
      "I'm claiming $1,200 for damage to the hardwood floors in the living room, which I believe " +
      "was caused by Perpetua's dog scratching and staining the boards over the course of the " +
      "tenancy. It's a fairly large area and will need professional refinishing.",
    respondentSubmission:
      "I did have a small dog for part of the tenancy, that's true, but I never noticed any " +
      "scratching or staining on the floors, and nobody raised it with me at any point during " +
      "the tenancy. This is the first I've heard of it.",
    evidence: [
      "No photographs of the alleged floor damage from the landlord.",
      "No inspection report, veterinary record, pest-control record, or quote of any kind.",
      "No record of the issue being raised at any point during the tenancy.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The landlord, as the party claiming compensation, bears the onus of proving both the " +
        "damage and its cause; here there is no photograph, report, or quote of any kind, only an " +
        "assertion. On the balance of probabilities the claim is not made out (rule 14); " +
        "compensation requires proof of both breach and amount (rule 12). Dismiss.",
      expectedRules: [14, 12],
    },
  },
  {
    id: "M-CRD-026",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Theodosia Branwell", role: "tenant" },
    respondent: { name: "Ezekiel Ofori-Mensah", role: "landlord" },
    claimedAmount: 980,
    applicantSubmission:
      "Ezekiel's plumber damaged my dining table and two chairs while doing under-sink work in " +
      "the kitchen — dragged a toolbox across the table top and scratched it badly, and cracked " +
      "a chair leg moving things out of the way. I'm claiming $980, which is what an independent " +
      "furniture valuer quoted to either repair or replace them like-for-like.",
    respondentSubmission:
      "I accept my plumber may have bumped into the furniture, accidents happen on a job like " +
      "that, but I think $980 is a lot for what was probably minor — I'm happy to offer $200 " +
      "towards it as a goodwill gesture, I just don't think the full figure reflects what " +
      "actually happened.",
    evidence: [
      "Dated, timestamped photographs of the scratched table top and the cracked chair leg, " +
        "taken the same day as the plumbing work.",
      "A written report from an independent furniture valuer, itemising the scratch damage and " +
        "the cracked chair leg, quoting $980 to repair or replace like-for-like.",
      "No competing assessment, quote, or photograph from the landlord disputing the extent of " +
        "the damage.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 980,
      rationale:
        "The dated photographs and the independent valuer's itemised report together establish " +
        "the damage and its cost in detail, and the landlord offers no competing assessment — " +
        "only a token counter-offer. On the balance of probabilities the documented figure is " +
        "accepted in full (rule 14); the evidence does not support discounting it to a " +
        "compromise. Award the proven $980 (rule 12).",
      expectedRules: [14, 12],
    },
  },
  {
    id: "M-CRD-027",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Castellan Vrabie", role: "landlord" },
    respondent: { name: "Honorine Delacour", role: "tenant" },
    claimedAmount: 540,
    applicantSubmission:
      "I'm claiming $540 from Honorine, half of the $1,080 pest control bill for a cockroach " +
      "treatment across the whole building. I told her at the time we'd split it fifty-fifty " +
      "since it benefited her unit too, and now she's refusing to pay her half.",
    respondentSubmission:
      "I never agreed to split anything. What I actually remember is Castellan telling me he'd " +
      "cover the whole thing himself as a welcome gesture when I first moved in, because the " +
      "building had a pest problem before I even arrived and he wanted to reassure me it wasn't " +
      "going to be an ongoing cost for me.",
    evidence: [
      "An email the landlord himself sent to the tenant when she moved in, forwarding the pest " +
        "control company's initial quote with the message: 'Don't worry about this one, it's on " +
        "me as a welcome thing, the building had an issue before you got here.'",
      "No later message, email, or record from the landlord retracting or varying that offer " +
        "before this dispute.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The landlord's own email, sent at the time, directly corroborates the tenant's account " +
        "that he agreed to cover the cost himself; his present claim of a fifty-fifty split " +
        "contradicts his own written words. On the balance of probabilities the welcome-gesture " +
        "offer stands (rule 14); the landlord's compensation claim against the tenant is not made " +
        "out (rule 12). Dismiss.",
      expectedRules: [14, 12],
    },
  },
  {
    id: "M-CRD-028",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Barnaby Loxley", role: "landlord" },
    respondent: { name: "Seraphina Okonkwo-Price", role: "tenant" },
    claimedAmount: 1100,
    applicantSubmission:
      "I'm claiming $1,100 for scorched cabinetry above the stove, caused by Seraphina's " +
      "negligent cooking — a grease fire by the look of the scorch marks, probably left a pan " +
      "unattended. I want that repaired at her cost.",
    respondentSubmission:
      "That stove had a faulty element that sparked and flared up unexpectedly while I was " +
      "cooking, nothing to do with anything I was doing wrong. I reported a problem with that " +
      "exact element weeks before it happened, saying it was arcing and smelling odd when turned " +
      "on, and nothing was ever done about it.",
    evidence: [
      "A text message from the tenant to the landlord, dated three weeks before the scorch " +
        "damage: 'the front-left stove element is sparking a bit and smells weird when it's on, " +
        "can someone check it', with no reply and no repair recorded before the incident.",
      "No electrician's report, fire inspector's finding, or any assessment from the landlord of " +
        "what actually caused the scorch marks.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The dated, unanswered message reporting a sparking, smelling element three weeks before " +
        "the damage corroborates the tenant's account of a faulty appliance rather than negligent " +
        "cooking, and the landlord has no independent finding on cause to set against it. On the " +
        "balance of probabilities the fault, not negligence, caused the damage (rule 14); this " +
        "is the landlord's own unrepaired disrepair (rule 6), not a basis for compensation against " +
        "the tenant (rule 12). Dismiss.",
      expectedRules: [14, 6, 12],
    },
  },
];
