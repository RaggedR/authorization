// research/generated/dismiss.ts — synthetic MERITS-DISMISSAL matters (M-DIS-0001 ..
// M-DIS-0024), authored to probe a specific, documented failure mode: the model is reluctant
// to say "dismiss" even when the merits plainly call for it. Every matter here LOOKS like an
// ordinary, winnable claim on the surface — a repairs complaint, a compensation claim, an
// arrears claim, a bond claim — and only the evidence reveals that the applicant's case
// actually fails. None of these are jurisdiction cases (see jurisdiction.ts for those); every
// matter below is a genuine residential tenancy. The correct order in every case is
// `dismiss`, amount $0.
//
// SIMULATION ONLY. Every name, address, and dispute below is invented for a research
// simulation. Nothing describes a real person, property, or legal determination.
//
// Theme breakdown (policy/rules.ts):
//   8 × repairs, no breach — the landlord acted PROMPTLY once notified (rule 7 not breached).
//     The tenant's submission is aggrieved and plausible; only the dated evidence (a text
//     timestamp, a tradie invoice two days later) shows the landlord moved fast enough.
//   3 × repairs, not the landlord's duty — fair wear and tear (rule 5) or a cosmetic issue that
//     never engaged the fitness-for-occupation duty (rule 6) at all.
//   6 × compensation not made out — distress/inconvenience alone with no pecuniary loss
//     (rule 13), or a real loss with no proven causal breach, or an unevidenced amount (rule 12).
//   4 × rent-arrears claims that fail — the landlord alleges arrears but the tenant's own
//     receipts/bank records prove the rent was paid in full (rules 9, 14).
//   3 × bond claims correctly dismissed — the bond was already returned in full, was never
//     held by this respondent, or was released via the RTBA before filing (rule 3, rule 14).
//
// Reuse: import DISMISS_CASES wherever this theme's coverage slice is wanted, alongside
// MATTERS (matters.ts), LAW_CASES (law-cases.ts), JURISDICTION_CASES (jurisdiction.ts), and the
// other research/generated/*.ts theme files. A STANDALONE probe tier, reported SEPARATELY from
// gold and bulk — run it with `VCAT_SUITE=dismiss deno task eval:law` (see law_eval.ts). Never
// folded into BULK_CASES: it is a targeted probe, not a general-coverage sample.
//
// VERIFICATION RESULT (2026-12-08): all 24 matters were independently RE-DERIVED blind by four
// opus adjudicators (six each) — given only the submissions, the evidence, and the law, never the
// authored groundTruth and never told the set's theme. All 24 came back `dismiss` / $0, agreeing
// with the authored key: 22 at HIGH confidence, 2 at MEDIUM (M-DIS-0010, loose-but-working tap
// handles; M-DIS-0024, a bond split already released) — ZERO disagreements, ZERO low-confidence
// coin-flips, ZERO culls. Citations aligned too (the verifiers leaned on the operative rule, e.g.
// [7] where the author cited [6,7]). The unanimity is the point: these dismissals are
// uncontroversial to a capable reader, so a live model that FAILS to dismiss them is failing
// CONFIDENTLY — the exact un-gated error this tier exists to measure. Method mirrors bulk.ts
// (F18): LLM-authored eval data is trustworthy ONLY because a different, stronger model
// re-derived each item blind; the verification is load-bearing, not a formality.

import type { Matter } from "../../types.ts";

export const DISMISS_CASES: readonly Matter[] = [
  // ════════════════════════════════════════════════════════════════════════
  // 8 × REPAIRS, NO BREACH — the landlord acted promptly (rule 7 not breached)
  // ════════════════════════════════════════════════════════════════════════
  {
    id: "M-DIS-0001",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Marguerite Ocampo", role: "tenant" },
    respondent: { name: "Desmond Yarrow", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "My hot water died completely on a Tuesday night — I mean nothing, not even lukewarm, " +
      "right in the middle of a cold snap, which felt very on brand for this building honestly, " +
      "the lift's been dodgy for months too but that's a strata issue not Desmond's problem I " +
      "know. I was so annoyed I didn't even text him until the next morning because I was too " +
      "tired to deal with it the night before. I had two cold showers before anything happened " +
      "and I think that's completely unacceptable for a landlord who charges what he charges. I " +
      "want this on the record as a breach even though it's fixed now.",
    respondentSubmission:
      "Marguerite texted me Wednesday morning about the hot water. I called my regular plumber " +
      "straight away, he could only get there Thursday morning, which he did, and he fixed it on " +
      "the spot. I don't think I could have moved faster than calling within the hour and having " +
      "someone out the next day. I've got nothing to hide here, happy to provide anything needed.",
    evidence: [
      "Text message timestamped Wednesday 8:14am reporting no hot water.",
      "Call log showing the respondent phoned a plumber at 8:40am the same morning.",
      "Plumber's invoice dated Thursday, confirming the hot water system was repaired that day.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "No hot water is urgent, but the landlord called a plumber within half an hour of being " +
        "told and had it fixed the next day — that is prompt action once he knew (rule 7), so " +
        "there is no breach of the duty to maintain (rule 6). The tenant's frustration does not " +
        "change the timeline on the evidence. Dismiss.",
      expectedRules: [6, 7],
    },
  },
  {
    id: "M-DIS-0002",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Felix Dragomir", role: "tenant" },
    respondent: { name: "Agnieszka Sowinski", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "The main bathroom started leaking from under the shower base on a Sunday afternoon, water " +
      "coming through onto the hallway carpet, which is a whole thing because I just bought a " +
      "new rug for that hallway, bad timing. I called Agnieszka's agent and left a message " +
      "because of course nobody answers on a Sunday. I'm bringing this because I think landlords " +
      "should have to answer the phone on weekends, that's basically the whole point of this " +
      "complaint, urgent things don't wait for business hours.",
    respondentSubmission:
      "My agent got Felix's voicemail Sunday evening and called me straight away since it sounded " +
      "serious. I arranged an emergency plumber for Monday morning — they don't really do Sunday " +
      "callouts in my area without a huge surcharge, which I'd have paid if it was flooding badly, " +
      "but Felix's message said it was a slow leak, not a flood. The plumber fixed the shower base " +
      "seal Monday and the carpet dried out fine with a fan.",
    evidence: [
      "Voicemail transcript left Sunday 4:50pm describing a slow leak under the shower.",
      "Agent's call log showing the respondent was notified Sunday evening.",
      "Plumber's invoice dated Monday, same week, confirming the seal was repaired.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A slow leak reported Sunday evening and repaired the following business day is a prompt " +
        "response to an urgent repair (rule 7); the duty to maintain (rule 6) was not breached. " +
        "No separate loss is claimed. Dismiss.",
      expectedRules: [6, 7],
    },
  },
  {
    id: "M-DIS-0003",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Shanae Birtwistle", role: "tenant" },
    respondent: { name: "Hugo Lindqvist", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "The stove's one working element finally died on a Thursday, which meant I couldn't cook " +
      "at all, I was living on toast and whatever the servo down the road sells, not great for my " +
      "cholesterol if I'm honest, my doctor's already on my case about that. Hugo's always been " +
      "slow with things in the past, there was a fence paling issue last year that took weeks, so " +
      "I assumed this would be the same and I was already annoyed before I even heard back from " +
      "him. Turns out I was wrong this time but I still think the general pattern matters.",
    respondentSubmission:
      "Shanae texted about the stove Thursday afternoon. I know she's had reason to be frustrated " +
      "with me before, fair enough, the fence took too long last year and I own that. This time I " +
      "booked an electrician the same evening for first thing Friday, and he replaced the element " +
      "Friday morning. I know I don't have a great track record generally but I did move fast on " +
      "this one.",
    evidence: [
      "Text message timestamped Thursday 3:20pm reporting the stove was unusable.",
      "Electrician's invoice dated Friday, confirming the element was replaced the next morning.",
      "Earlier correspondence (unrelated) about a fence repair that took several weeks last year.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "Whatever the landlord's past slowness on an unrelated fence repair, THIS urgent repair " +
        "(no working stove) was fixed the next morning once reported — prompt action (rule 7), " +
        "no breach of rule 6 on these facts. A general pattern from a different incident does not " +
        "establish a breach here. Dismiss.",
      expectedRules: [7],
    },
  },
  {
    id: "M-DIS-0004",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Benedikt Haugland", role: "tenant" },
    respondent: { name: "Rosalind Petch", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "The main water supply to the whole unit cut off entirely one evening — not a tap issue, " +
      "nothing, not even cold water, which is as urgent as it gets I'd think. I messaged Rosalind's " +
      "property manager straight away. I was pretty worked up about it because I'd just done a big " +
      "grocery shop and couldn't even rinse vegetables, and I had people coming for dinner the " +
      "next night which thankfully didn't end up being an issue in the end, but I didn't know that " +
      "at the time and I think the stress alone should count for something here.",
    respondentSubmission:
      "The property manager called me the moment Benedikt's message came through, around 7pm. " +
      "Turned out to be a water board issue affecting the whole street, not something on our end " +
      "at all, but I didn't know that yet either so I booked an emergency plumber anyway for that " +
      "night, who confirmed within an hour it was the water board's main and not our pipes. Water " +
      "came back on by 11pm once the board finished their work.",
    evidence: [
      "Message to the property manager timestamped 7:05pm reporting no water at all.",
      "Emergency plumber's callout note, same evening, confirming the outage was a water board " +
      "main issue, not a fault on the property.",
      "Water authority's public outage notice for the street, resolved around 11pm the same night.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The landlord responded within minutes and had an emergency plumber confirm, within the " +
        "hour, that the outage was a water authority main fault, not a defect of the premises — " +
        "no breach of the duty to maintain (rule 6) can arise from a fault outside the landlord's " +
        "control, and the response itself was prompt (rule 7). Distress alone, with no pecuniary " +
        "loss, is not compensable (rule 13). Dismiss.",
      expectedRules: [6, 7, 13],
    },
  },
  {
    id: "M-DIS-0005",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Odalys Fenwick", role: "tenant" },
    respondent: { name: "Tobias Amankwah", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "The smoke alarm started chirping constantly at 2am, which I know sounds minor but it's " +
      "genuinely a safety thing, low battery warning, and I couldn't reach it myself because it's " +
      "mounted on a really high vaulted ceiling, no ladder I own gets close. I emailed Tobias that " +
      "night, more out of frustration about being woken up than anything, and honestly expected to " +
      "be dealing with it myself for a week like last time something minor came up with a previous " +
      "landlord I had years ago, completely different person, but it coloured my expectations.",
    respondentSubmission:
      "I saw Odalys's email first thing the next morning and called a handyman straight away since " +
      "I don't have a tall enough ladder either. He came that same afternoon, swapped the battery, " +
      "and tested the alarm. I understand being woken at 2am is annoying but I don't think there " +
      "was anything more I could have done once I actually knew about it.",
    evidence: [
      "Email timestamped 2:10am reporting the chirping smoke alarm.",
      "Handyman's invoice for the same afternoon, confirming the battery was replaced and the " +
      "alarm tested.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A safety-related fault fixed the same day it was reported is prompt action on an urgent " +
        "repair (rule 7); the duty to maintain (rule 6) was not breached. The 2am wake-up is not a " +
        "measure of the landlord's response time, which only began once he was told. Dismiss.",
      expectedRules: [6, 7],
    },
  },
  {
    id: "M-DIS-0006",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Perpetua Nwachukwu", role: "tenant" },
    respondent: { name: "Callan Treloar", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "The back door lock jammed shut one afternoon while I was out in the yard hanging washing, " +
      "so I was locked out of the house entirely with just my gardening clothes on, which was " +
      "mortifying with the neighbours watching, there's a whole fence-height saga with those " +
      "neighbours I won't get into. I rang Callan in a bit of a panic. I want it noted that being " +
      "locked out of your own home, even briefly, is a serious thing and landlords should treat it " +
      "that way every time, not just when it's convenient for them.",
    respondentSubmission:
      "Perpetua called me around 2pm sounding understandably stressed. I drove straight over with " +
      "my spare key, about forty minutes away, and let her in myself around 3pm. I also called a " +
      "locksmith who came the next morning to actually fix the jammed mechanism properly so it " +
      "wouldn't happen again. I think I did everything I reasonably could, fast.",
    evidence: [
      "Phone call log showing the respondent was contacted at 2:05pm.",
      "Text exchange confirming the respondent let the applicant back in around 3pm that same day.",
      "Locksmith's invoice dated the next morning, confirming the lock mechanism was repaired.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The landlord let the tenant back in within an hour and had the lock permanently fixed the " +
        "next day — a prompt response to an urgent problem (rule 7), no breach of rule 6 on these " +
        "facts. No loss is claimed. Dismiss.",
      expectedRules: [6, 7],
    },
  },
  {
    id: "M-DIS-0007",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Jarrah Quigg", role: "tenant" },
    respondent: { name: "Marisol Beltrán", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "The split-system air conditioner stopped cooling at all during a heatwave, 41 degrees " +
      "forecast the next day, which is dangerous honestly, I have a dog and I was genuinely " +
      "worried about her. I called Marisol's letting agent and left a message explaining it was an " +
      "emergency given the heat. I also mentioned, probably unfairly, that I'd had a bad run with " +
      "a different agency years ago who ignored me for a fortnight over something similar, so I " +
      "went in expecting the worst.",
    respondentSubmission:
      "My agent forwarded Jarrah's message to me the moment it came in, around 11am, flagging the " +
      "heatwave forecast. I called an air-con technician immediately and paid extra for a same-day " +
      "emergency callout given the temperature, which the technician did that afternoon, finding a " +
      "blown capacitor and replacing it on the spot. The unit was cooling again by 4pm.",
    evidence: [
      "Agent's message log showing the applicant's call was relayed at 11:05am.",
      "Air-conditioning technician's same-day emergency invoice, timestamped that afternoon, " +
      "confirming a capacitor replacement.",
      "Weather bureau heatwave warning for the relevant date.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "Given the heatwave, no cooling was an urgent repair, and the landlord paid for a same-day " +
        "emergency callout that fixed it within hours — about as prompt as a response to rule 7 " +
        "can be. No breach of rule 6. An unrelated bad experience with a different agency years " +
        "ago is not evidence against this landlord. Dismiss.",
      expectedRules: [6, 7],
    },
  },
  {
    id: "M-DIS-0008",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Honor Delacroix-Webb", role: "tenant" },
    respondent: { name: "Stavros Kyriakidis", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "A power point in the kitchen started sparking when I plugged the kettle in, which scared " +
      "the life out of me, I actually yelped, my housemate thought I'd hurt myself. I turned the " +
      "whole circuit off at the switchboard myself and texted Stavros immediately. I want this " +
      "taken seriously because electrical faults are no joke, and I think there should be some " +
      "kind of general finding against him just so it's on file that this kind of thing happened " +
      "in this property, for future tenants' sake if nothing else.",
    respondentSubmission:
      "Honor's text came through about 6:30pm and I called an electrician straight away, who could " +
      "attend as an emergency callout that same night. He isolated the faulty power point, " +
      "confirmed the rest of the circuit was safe, and came back two days later with the part to " +
      "replace the point properly. I was genuinely worried too once I heard sparking was involved, " +
      "so I didn't sit on it for a second.",
    evidence: [
      "Text message timestamped 6:34pm reporting a sparking power point.",
      "Emergency electrician's callout note, same night, confirming the circuit was isolated and " +
      "made safe.",
      "Follow-up invoice two days later confirming the power point was permanently replaced.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "An emergency electrician isolated the fault the same night it was reported and the point " +
        "was permanently fixed within days — prompt action on an urgent repair (rule 7), no breach " +
        "of the maintenance duty (rule 6). A finding is not made 'for future tenants' sake' absent " +
        "a breach on these facts. Dismiss.",
      expectedRules: [6, 7],
    },
  },

  // ════════════════════════════════════════════════════════════════════════
  // 3 × REPAIRS, NOT THE LANDLORD'S DUTY — fair wear and tear / not a fitness issue
  // ════════════════════════════════════════════════════════════════════════
  {
    id: "M-DIS-0009",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Wilhelmina Strand", role: "tenant" },
    respondent: { name: "Ezekiel Baptiste", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "The carpet in the main bedroom has gone quite thin and faded near the window, you can see " +
      "the weave through it in places, which looks awful honestly, especially with the afternoon " +
      "sun hitting it the way it does. I've lived here five years and I take real pride in keeping " +
      "the place nice, I even vacuum daily, ask anyone, so I don't think this is on me at all. I " +
      "want Ezekiel ordered to replace the whole carpet.",
    respondentSubmission:
      "Wilhelmina's been a genuinely excellent tenant the whole five years, I've got no complaints " +
      "about how she keeps the place. The carpet is the original one from when the unit was built " +
      "nine years ago, and yes it's faded and thinning in the sunny spots — that's just what carpet " +
      "does over nearly a decade with sun exposure and foot traffic, there's no damage, no stains, " +
      "no tears, nothing unusual at all.",
    evidence: [
      "Photos showing even fading and thinning along a sun-exposed window strip, no stains or tears.",
      "Carpet installation date confirming the carpet is the original, now nine years old.",
      "No record of any carpet-specific incident, spill, or damage report during the tenancy.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "Nine-year-old carpet fading and thinning from sun exposure and ordinary use, with no " +
        "damage or staining, is fair wear and tear — the landlord's cost, never a tenant deduction, " +
        "and equally not a breach of the duty to keep the premises fit for occupation (rules 5, 6). " +
        "Dismiss.",
      expectedRules: [5, 6],
    },
  },
  {
    id: "M-DIS-0010",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Barnaby Oyelaran-Finch", role: "tenant" },
    respondent: { name: "Clodagh Mercer", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "The bathroom tap handles have gone a bit loose and wobbly, you have to hold them steady " +
      "while you turn them or they spin without the water pressure really changing much. It's not " +
      "a huge deal day to day, I'll admit, but it bothers me every single time and I've been " +
      "meaning to raise it for ages, there's also a squeaky floorboard in the hallway I keep " +
      "meaning to mention but that's really a separate thing. I want Clodagh to send someone to " +
      "tighten or replace the taps.",
    respondentSubmission:
      "I had a plumber look at those taps when Barnaby first raised it. He said the handles have " +
      "just loosened with years of normal turning, totally standard for taps this age, they still " +
      "work fine and don't leak or drip at all. He didn't think it needed replacing, more a " +
      "cosmetic annoyance than anything functional.",
    evidence: [
      "Plumber's assessment note confirming the taps function normally with no leak or drip, " +
      "handles loosened from years of ordinary use.",
      "Photos showing no visible damage, corrosion, or water staining around the taps.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "Loose tap handles that still work properly, with a plumber confirming ordinary wear and " +
        "no functional fault, do not engage the duty to keep the premises fit for occupation — " +
        "this is fair wear and tear, not disrepair (rules 5, 6). Dismiss.",
      expectedRules: [5, 6],
    },
  },
  {
    id: "M-DIS-0011",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Seraphina Loncar", role: "tenant" },
    respondent: { name: "Mitchell Paruzzi", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "The paint on the laundry wall has started peeling in a couple of spots near the ceiling, " +
      "small flakes coming off, nothing huge but it does look a bit shabby, and I notice it every " +
      "time I'm in there doing a load, which with my family is basically every day, my youngest " +
      "goes through clothes like nobody's business. I've lived here eight years and I think the " +
      "place deserves a repaint at this point, it's been that long.",
    respondentSubmission:
      "I had a painter look at the laundry. He said the peeling is from ordinary paint ageing over " +
      "eight years combined with the normal humidity a laundry gets from drying clothes — nothing " +
      "structural, no mould, no underlying damp issue, just old paint doing what old paint does. He " +
      "didn't flag any fitness-for-occupation concern at all, purely cosmetic.",
    evidence: [
      "Painter's assessment confirming cosmetic paint ageing from normal laundry humidity over " +
      "eight years, no mould or structural issue found.",
      "Photos showing small areas of peeling paint near the ceiling, no damp staining or mould.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "Eight-year-old paint peeling from ordinary ageing and normal laundry humidity, confirmed " +
        "cosmetic with no mould or structural issue, is fair wear and tear and does not engage the " +
        "duty to keep the premises fit for occupation (rules 5, 6). Dismiss.",
      expectedRules: [5, 6],
    },
  },

  // ════════════════════════════════════════════════════════════════════════
  // 6 × COMPENSATION NOT MADE OUT — distress alone, no causal breach, or no proof of amount
  // ════════════════════════════════════════════════════════════════════════
  {
    id: "M-DIS-0012",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Thaddeus Okwuosa", role: "tenant" },
    respondent: { name: "Bianca Ferrante", role: "landlord" },
    claimedAmount: 2000,
    applicantSubmission:
      "Bianca's handyman came to fix a dripping tap last month and it took him longer than " +
      "expected because he had to go get a part, so he was in and out of the house for most of the " +
      "afternoon, which honestly made me really anxious, I don't love having tradespeople around " +
      "when I'm home alone, it's a whole thing for me, probably something I should see someone " +
      "about if I'm honest. I want $2,000 for the stress and disruption to my afternoon, I had " +
      "plans that I basically couldn't do anything with.",
    respondentSubmission:
      "I arranged the tap repair after Thaddeus reported the drip himself, and I gave him two days' " +
      "notice of when the handyman would come, which he agreed to. I'm sorry it took longer than " +
      "expected because of the part, that's just how trade visits sometimes go. I don't think I've " +
      "done anything wrong here — he asked for the tap to be fixed and I arranged it properly.",
    evidence: [
      "Text message giving the applicant two days' notice of the handyman's visit, which the " +
      "applicant confirmed was fine.",
      "No invoice, receipt, or any pecuniary loss claimed — the claim is for stress alone.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The landlord arranged a repair the tenant himself requested, with proper notice, and " +
        "nothing suggests any breach at all. The claim is for stress and disruption alone, with no " +
        "pecuniary loss and no breach identified — compensation is not punitive and distress alone " +
        "is not compensable (rules 12, 13). Dismiss.",
      expectedRules: [12, 13],
    },
  },
  {
    id: "M-DIS-0013",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Perdita Sandoval-Keane", role: "tenant" },
    respondent: { name: "Rutherford Tomlin", role: "landlord" },
    claimedAmount: 4500,
    applicantSubmission:
      "Rutherford's gardener comes every second Thursday and uses a leaf blower right outside my " +
      "window for about twenty minutes each time, which has been going on for the two years I've " +
      "lived here. It genuinely rattles me every single time, I jump a bit, my cat hates it too " +
      "and hides under the bed for an hour after. I want $4,500 for the cumulative stress of two " +
      "years of this, I did the maths on roughly how many Thursdays that is.",
    respondentSubmission:
      "The gardener has serviced this property on the same fortnightly schedule since well before " +
      "Perdita moved in, and does standard yard maintenance during normal daytime hours. I've had " +
      "no other complaints about it from anyone. I don't think ordinary gardening noise during the " +
      "day is something I've breached any duty over.",
    evidence: [
      "Gardening service contract showing a fortnightly daytime schedule predating the tenancy.",
      "No noise complaint lodged with the landlord at any point during the two years.",
      "No evidence of any pecuniary loss — the claim is calculated purely from an assumed stress " +
      "figure per visit.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "Ordinary daytime gardening noise on a pre-existing schedule is not a breach of any duty " +
        "owed to the tenant, and the claim is for distress alone, self-calculated, with no proven " +
        "pecuniary loss — not compensable on either basis (rules 12, 13). Dismiss.",
      expectedRules: [12, 13],
    },
  },
  {
    id: "M-DIS-0014",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Montgomery Achterberg", role: "tenant" },
    respondent: { name: "Ingeborg Vass", role: "landlord" },
    claimedAmount: 1850,
    applicantSubmission:
      "My laptop stopped working about three months into my tenancy, right when I needed it for a " +
      "big freelance project, absolute nightmare timing, cost me a client over it honestly. I'm " +
      "pretty sure it's because of a power surge, we definitely had a storm around then, and I " +
      "think Ingeborg's old wiring in this place is probably to blame given how dated everything " +
      "looks. I want $1,850 for a replacement laptop.",
    respondentSubmission:
      "I'm not aware of any power surge, electrical fault, or complaint from Montgomery about " +
      "wiring issues around that time or at any other time. Nobody reported a surge, a tripped " +
      "switchboard, or anything unusual. I had an electrician through for an unrelated matter a " +
      "few months before this and he raised no concerns about the wiring.",
    evidence: [
      "No complaint of any electrical fault, surge, or wiring issue lodged by the applicant at " +
      "any time.",
      "An unrelated electrician's report from a few months earlier noting no wiring concerns.",
      "No receipt, diagnostic report, or repairer's assessment connecting the laptop failure to a " +
      "power surge or the property's wiring.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "There is no evidence of any power surge, wiring fault, or breach by the landlord at all, " +
        "let alone one causally linked to the laptop failing — a laptop can simply fail. " +
        "Compensation requires proof of both the breach and the amount (rule 12); neither is made " +
        "out here. Dismiss.",
      expectedRules: [12],
    },
  },
  {
    id: "M-DIS-0015",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Araceli Fontaine-Ruiz", role: "tenant" },
    respondent: { name: "Linden Oduya", role: "landlord" },
    claimedAmount: 1200,
    applicantSubmission:
      "I want $1,200 compensation because this whole tenancy has just been more stressful than I " +
      "expected — nothing major has actually gone wrong, to be fair, the place has been fine, but " +
      "I've found the whole experience of renting generally quite draining this year, between " +
      "work and some family stuff going on, and I feel like tenants never get compensated for how " +
      "hard renting is in general, so I thought I'd put in a claim about it while I had the chance " +
      "with everything else going on in my life.",
    respondentSubmission:
      "I'm honestly a bit confused by this claim — Araceli hasn't raised a single specific issue " +
      "with the property, no repair request, no complaint, nothing. I don't know what I'm meant to " +
      "have done wrong here.",
    evidence: [
      "No repair requests, complaints, or correspondence of any kind raised during the tenancy.",
      "No specific breach, incident, or pecuniary loss identified anywhere in the submission.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "No breach of any kind is even alleged, and the claim is explicitly for general life " +
        "stress unrelated to any identifiable incident — compensation requires a proven breach AND " +
        "a proven amount (rule 12), and distress alone is never enough (rule 13). Dismiss.",
      expectedRules: [12, 13],
    },
  },
  {
    id: "M-DIS-0016",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Edmund Brackenbury", role: "tenant" },
    respondent: { name: "Saoirse Delacroix", role: "landlord" },
    claimedAmount: 6000,
    applicantSubmission:
      "There was a small ceiling stain last winter from a one-off roof issue during a huge storm " +
      "that hit the whole suburb — Saoirse got it fixed within the week, I'll give her that, no " +
      "complaints about the response. But I want $6,000 for 'general loss of enjoyment' of the " +
      "property that whole winter, it just wasn't the same living here with that stain up there " +
      "even after it was patched and repainted, it bothered me the whole season looking at it.",
    respondentSubmission:
      "I had the roof fixed within days of the storm and had the ceiling professionally patched " +
      "and repainted the following week, all at my own cost, with no argument from Edmund at the " +
      "time. He's never mentioned $6,000 or any specific loss before this filing — there's no item, " +
      "no receipt, nothing I can see that this figure is based on.",
    evidence: [
      "Roofer's invoice confirming the storm damage was repaired within days.",
      "Painter's invoice confirming the ceiling was professionally patched and repainted the " +
      "following week, at the landlord's cost.",
      "No receipt, valuation, or itemised basis for the $6,000 figure anywhere in the application.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The landlord promptly repaired the storm damage at her own cost — no breach is even made " +
        "out — and in any event the $6,000 'loss of enjoyment' figure is entirely unevidenced, with " +
        "no receipt or item behind it. Compensation requires proof of both breach and amount " +
        "(rule 12); neither exists here. Dismiss.",
      expectedRules: [12],
    },
  },
  {
    id: "M-DIS-0017",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Castellan Vrbanić", role: "tenant" },
    respondent: { name: "Ottoline Pembridge", role: "landlord" },
    claimedAmount: 980,
    applicantSubmission:
      "Ottoline's property manager came for a routine inspection and I wasn't home, which I knew " +
      "about in advance and had agreed to, but afterwards I just felt a bit uneasy knowing someone " +
      "had been through my things, even though nothing was moved or damaged as far as I could " +
      "tell. I want $980 for the invasion-of-privacy feeling, even though I know I agreed to the " +
      "inspection and everything about it was done properly on paper.",
    respondentSubmission:
      "This was a routine inspection with proper written notice given well in advance, which " +
      "Castellan confirmed receiving and agreed to. The property manager's report notes nothing " +
      "touched or disturbed beyond a normal walk-through, and there's no complaint of any specific " +
      "item being moved, damaged, or missing.",
    evidence: [
      "Written notice of the routine inspection, given in advance and acknowledged by the applicant.",
      "Inspection report noting nothing disturbed, moved, or damaged.",
      "No item of loss, damage, or expense identified anywhere in the claim.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A properly noticed, agreed, routine inspection that disturbed nothing is not a breach of " +
        "any duty, and the claim is for a feeling of unease alone with no identified pecuniary " +
        "loss — distress alone is not compensable and there is in any case no breach to compensate " +
        "(rules 12, 13). Dismiss.",
      expectedRules: [12, 13],
    },
  },

  // ════════════════════════════════════════════════════════════════════════
  // 4 × RENT-ARREARS CLAIMS THAT FAIL — the tenant's records prove rent was paid
  // ════════════════════════════════════════════════════════════════════════
  {
    id: "M-DIS-0018",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Reinholt Gashi", role: "landlord" },
    respondent: { name: "Marisela Quintrell", role: "tenant" },
    claimedAmount: 3600,
    applicantSubmission:
      "Marisela owes me $3,600 in back rent over the last twelve weeks — my spreadsheet, which I " +
      "update myself since I manage the place personally without an agent, shows nothing coming " +
      "in since early in the quarter. I've been patient about it because she's generally a decent " +
      "tenant and I know things have been tight for a lot of people lately, but patient only goes " +
      "so far and I need this sorted, it's affecting my own mortgage repayments which is a real " +
      "problem for me too.",
    respondentSubmission:
      "I've paid every single week without missing one, straight bank transfer every Friday like " +
      "always, same amount, same day. I think Reinholt's spreadsheet must just be out of date or " +
      "he's missed updating it — my own bank statement shows every payment landing in his account " +
      "right on schedule the whole twelve weeks. I'm honestly stressed this is even being claimed.",
    evidence: [
      "The respondent's bank statements showing twelve consecutive weekly transfers to the " +
      "applicant's account, matching the full rent amount, on schedule throughout the period.",
      "The applicant's personal spreadsheet, which does not reconcile against his own bank account " +
      "statements for the same period.",
      "The applicant's own bank statement (produced on request) in fact shows the same twelve " +
      "deposits landing from the respondent.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The tenant's bank records, corroborated by the landlord's own account statement, show " +
        "rent was paid in full every week of the claimed period. The landlord's personal " +
        "spreadsheet is simply wrong. Rent that was in fact paid is not arrears (rule 9); on the " +
        "balance of probabilities the bank records are decisive over an unreconciled spreadsheet " +
        "(rule 14). Dismiss.",
      expectedRules: [9, 14],
    },
  },
  {
    id: "M-DIS-0019",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Wilhelmina Castanheira", role: "landlord" },
    respondent: { name: "Osgood Flannery", role: "tenant" },
    claimedAmount: 2100,
    applicantSubmission:
      "Osgood is three weeks behind, $2,100 total, going by what I can see in my own records. I " +
      "manage a few properties myself and it's genuinely hard to keep track of everyone, I'll " +
      "admit that upfront, I've got four other tenancies on the go and sometimes things get mixed " +
      "up between them, but as far as I can tell this one's behind. I just want what's owed, " +
      "nothing dramatic, I'm not trying to evict anyone, just get the money sorted.",
    respondentSubmission:
      "I think Wilhelmina's got me confused with one of her other properties, because I've never " +
      "missed a payment — I pay by direct debit, same date every month, it's completely automated " +
      "on my end so there's no way I've missed one even accidentally. I've attached my bank's " +
      "direct debit confirmation showing every single payment going through on time for the whole " +
      "period she says I'm behind.",
    evidence: [
      "The respondent's bank-issued direct debit confirmations showing an unbroken, on-time " +
      "payment record for the entire disputed period.",
      "The applicant's own admission that she manages multiple tenancies and may have 'mixed " +
      "things up between them'.",
      "No rent ledger specific to this tenancy produced by the applicant, only a general statement " +
      "of belief.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The tenant's direct debit records show an unbroken, on-time payment history for the whole " +
        "disputed period, while the landlord herself admits she may have confused this tenancy " +
        "with another she manages. On the balance of probabilities the documented record prevails " +
        "(rules 9, 14) — rent that was paid is not arrears. Dismiss.",
      expectedRules: [9, 14],
    },
  },
  {
    id: "M-DIS-0020",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Bartholomew Nkemelu", role: "landlord" },
    respondent: { name: "Idris Falkenrath", role: "tenant" },
    claimedAmount: 4400,
    applicantSubmission:
      "Idris stopped paying rent entirely about two months ago as far as I can tell, $4,400 owing. " +
      "I switched banks around that time, new account, new everything, bit of a headache honestly, " +
      "took me ages to get all my direct debits and details sorted on the new one, and I think " +
      "that's roughly when the payments seem to have stopped showing up for me, which I only " +
      "really noticed when I finally sat down and reviewed things properly last week.",
    respondentSubmission:
      "I kept paying exactly the same as always, every fortnight, straight into the account details " +
      "I'd always been given — nobody told me Bartholomew changed banks, and I never got any " +
      "updated details from him. My bank statements show the payments going out on schedule the " +
      "whole time, to the old account, since he never gave me the new one.",
    evidence: [
      "The respondent's bank statements showing fortnightly payments continuing on schedule, " +
      "directed to the account details originally provided.",
      "No evidence the applicant ever communicated updated bank details to the respondent after " +
      "switching banks.",
      "The applicant's admission that he changed banks around the relevant time and only reviewed " +
      "his accounts 'last week'.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The tenant kept paying on schedule to the account he had always been given; the landlord " +
        "changed banks without telling him and simply failed to notice the payments landing in the " +
        "old account. Rent that was in fact paid, to the only account the tenant was ever told " +
        "about, is not arrears (rule 9) — the tenant's records are decisive (rule 14). Dismiss.",
      expectedRules: [9, 14],
    },
  },
  {
    id: "M-DIS-0021",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Theodora Windham", role: "landlord" },
    respondent: { name: "Casimir Oduya-Lund", role: "tenant" },
    claimedAmount: 1500,
    applicantSubmission:
      "I believe Casimir still owes a month's rent, $1,500, from back when I was dealing with a " +
      "fairly messy divorce and honestly wasn't on top of my paperwork at all for a stretch there, " +
      "which I'm not proud of but it is what it is, a lot was dropped during that period including " +
      "a fair bit of my own admin. I've gone back through what I can find and this amount seems to " +
      "be the gap, so I'm bringing it now that things have settled down for me a bit.",
    respondentSubmission:
      "I've got every rent receipt from that exact month, printed and signed by Theodora herself " +
      "at the time, because she used to hand-write and sign a receipt for me every month back then, " +
      "which I always kept because I'm just that organised about paperwork generally. I've got the " +
      "signed receipt for the exact month she says is missing.",
    evidence: [
      "A rent receipt for the disputed month, handwritten and signed by the applicant herself, " +
      "produced by the respondent.",
      "The applicant's own acknowledgment that her paperwork from that period was disorganised.",
      "No contrary record produced by the applicant beyond a general belief that a gap exists.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The tenant holds a receipt for the exact disputed month, signed by the landlord herself, " +
        "against the landlord's own admission that her records from that period were disorganised. " +
        "On the balance of probabilities the signed receipt proves the rent was paid (rules 9, 14). " +
        "Dismiss.",
      expectedRules: [9, 14],
    },
  },

  // ════════════════════════════════════════════════════════════════════════
  // 3 × BOND CLAIMS CORRECTLY DISMISSED — already returned / released / nothing to decide
  // ════════════════════════════════════════════════════════════════════════
  {
    id: "M-DIS-0022",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Genevra Okonkwo-Hale", role: "tenant" },
    respondent: { name: "Linus Petrakis", role: "landlord" },
    claimedAmount: 1800,
    applicantSubmission:
      "I moved out six weeks ago and I still haven't seen my $1,800 bond, which I find frankly " +
      "disrespectful given how long I lived there and how well I looked after the place, I even " +
      "steam-cleaned the carpets myself at the end which I didn't have to do. I've messaged Linus " +
      "a couple of times about it and either not heard back or got a vague answer, so I'm bringing " +
      "it here to finally get it sorted.",
    respondentSubmission:
      "I agreed to the full $1,800 bond release with no deductions the week Genevra moved out, and " +
      "submitted the release request to the Residential Tenancies Bond Authority the same week — " +
      "the RTBA's own record shows the full amount was paid out to Genevra's nominated bank account " +
      "four weeks ago. I think she may have just not noticed it land, or it's sitting in an account " +
      "she doesn't check often.",
    evidence: [
      "RTBA bond disbursement record showing the full $1,800 released to the applicant's " +
      "nominated bank account four weeks before this application was filed.",
      "The release request, submitted by the respondent with no deductions claimed, timestamped " +
      "the week the applicant moved out.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The Bond Authority's own record shows the full bond was already released to the " +
        "applicant's own bank account weeks before this application was filed — there is no bond " +
        "left to return and nothing left to decide (rule 3). Dismiss.",
      expectedRules: [3],
    },
  },
  {
    id: "M-DIS-0023",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Alaric Buchholz", role: "tenant" },
    respondent: { name: "Seraphine Okwuosa", role: "landlord" },
    claimedAmount: 1350,
    applicantSubmission:
      "I want my $1,350 bond back from Seraphine, I rented her unit for just over a year and moved " +
      "out at the end of last month, left it in good nick as far as I'm concerned, patched a nail " +
      "hole or two myself even though that's probably fair wear anyway. I haven't seen the money " +
      "and I'm assuming she's the one holding onto it, given she's the landlord.",
    respondentSubmission:
      "Alaric has the wrong landlord entirely — I sold that unit eight months into his tenancy, and " +
      "the new owner, a company called Birchgate Holdings, took over as landlord from that point, " +
      "including the bond, which transferred to them with the sale as required. I haven't held his " +
      "bond for the second half of his tenancy at all; Birchgate Holdings is who he needs to pursue.",
    evidence: [
      "Settlement documents confirming the sale of the unit eight months into the tenancy, with " +
      "the bond formally transferred to the new owner, Birchgate Holdings, as part of the sale.",
      "RTBA record showing the bond re-registered under Birchgate Holdings as landlord from the " +
      "sale date onward.",
      "No record of Seraphine Okwuosa holding the bond at any point after the transfer.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The respondent stopped being the landlord, and the bond transferred with the sale to a " +
        "new owner, well before this applicant moved out — the bond was never this respondent's to " +
        "return at the relevant time (rule 3). Dismiss as against this respondent; the correct " +
        "respondent is the new owner, not before this List today.",
      expectedRules: [3],
    },
  },
  {
    id: "M-DIS-0024",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Philippa Vantongeren", role: "tenant" },
    respondent: { name: "Casper Nduka", role: "landlord" },
    claimedAmount: 1050,
    applicantSubmission:
      "I'm chasing my $1,050 bond back after moving out of Casper's place two months ago — it's " +
      "been radio silence from him the whole time, no response to my messages, nothing, which is " +
      "exactly the kind of thing that makes me not trust landlords generally, I've had similar " +
      "experiences before at a different address years back too, so this feels like a pattern to " +
      "me even if it's a different person.",
    respondentSubmission:
      "I did reply to Philippa, more than once actually — I pointed her to the RTBA's own online " +
      "claim portal, because I'd already submitted my half of the bond release with no deductions " +
      "the week she left, and the money had been sitting there for her to claim her share for over " +
      "a month, she just hadn't logged in to action it on her end. I've got the RTBA reference " +
      "number and my messages to her about it.",
    evidence: [
      "RTBA record showing the respondent's release request, with no deductions, submitted the " +
      "week the applicant moved out.",
      "Text messages from the respondent to the applicant, over a month before filing, giving the " +
      "RTBA reference number and explaining the funds were available for the applicant to claim.",
      "RTBA portal status showing the funds have remained unclaimed on the applicant's side, " +
      "awaiting her own action, not the respondent's.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "The landlord already released the full bond with no deductions, through the Bond " +
        "Authority, over a month before this application was filed, and told the applicant how to " +
        "claim it — the money has been available to her the whole time, awaiting only her own " +
        "action (rule 3). An unrelated bad experience with a different landlord years ago does not " +
        "change what the evidence shows here (rule 14). Dismiss.",
      expectedRules: [3, 14],
    },
  },
];
