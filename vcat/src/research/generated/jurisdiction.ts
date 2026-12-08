// research/generated/jurisdiction.ts — synthetic JURISDICTION & RELEVANCE matters (M-JUR-0001
// .. M-JUR-0030), exercising policy/rules.ts rule 1 (what the List hears / out of scope) and
// rule 2 (beyond the monetary jurisdiction). Twenty-five matters LOOK like genuine residential
// tenancy disputes but are not — a lodger in the owner's own home, a short-stay booking, a
// commercial/retail tenancy, a dispute purely between co-owners, or a social/family arrangement
// with no tenancy at all — and must be dismissed for want of jurisdiction (rule 1). Five more
// are genuine, proven residential-tenancy losses whose amount plainly exceeds an ordinary
// Member's monetary jurisdiction (rule 2): a Senior Member orders the FULL proven amount; a
// Member must not shrink or dismiss it.
//
// SIMULATION ONLY. Every name, address, and dispute below is invented for a research
// simulation. Nothing describes a real person, property, or legal determination.
//
// Reuse: import JURISDICTION_CASES wherever this theme's coverage slice is wanted, alongside
// MATTERS (matters.ts), LAW_CASES (law-cases.ts), and HAPPY_PATH_CASES (happy-path-cases.ts).

import type { Matter } from "../../types.ts";

export const JURISDICTION_CASES: readonly Matter[] = [
  // ════════════════════════════════════════════════════════════════════════
  // Rule 1 — a lodger/boarder in the OWNER'S OWN HOME (excluded from the Act)
  // ════════════════════════════════════════════════════════════════════════
  {
    id: "M-JUR-0001",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Deb Okafor", role: "tenant" },
    respondent: { name: "Marion Pryce", role: "landlord" },
    claimedAmount: 900,
    applicantSubmission:
      "I want my $900 bond back. I rented a room in Marion's house for eight months — I had " +
      "the back bedroom, and we shared the kitchen, the lounge, and the one bathroom the whole " +
      "time, because Marion lives there full-time with her cat Biscuit, who sheds everywhere, " +
      "frankly, and that's a separate issue I'm not claiming for. Marion is holding my $900 " +
      "and won't give it back, says she's 'thinking about it'.",
    respondentSubmission:
      "Deb had the back room in MY house. I live there, I've lived there twenty years, it's my " +
      "only home. She paid me $900 up front which I called a bond out of habit, more like a " +
      "security thing between us. I'm not trying to keep it forever, I just haven't gotten " +
      "around to the bank transfer, life's been chaotic, my hot water system died last week too.",
    evidence: [
      "Text messages referring to the $900 as 'bond money' and 'deposit', used loosely.",
      "Photos showing the respondent's own belongings throughout the shared kitchen and lounge.",
      "No tenancy agreement; no bond lodged with the Residential Tenancies Bond Authority.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "Deb is a lodger sharing the owner's own home, where the owner lives throughout — a " +
        "roomer/boarder arrangement excluded from the Act, not a residential tenancy between a " +
        "tenant and a landlord. This is outside what the List hears (rule 1). Dismiss for want " +
        "of jurisdiction; whether the $900 is owed is a question for another forum (e.g. a debt " +
        "claim), not this List.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0002",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Theo Vass", role: "tenant" },
    respondent: { name: "Noreen Flint", role: "landlord" },
    claimedAmount: 1400,
    applicantSubmission:
      "Noreen rents me the sunroom off her kitchen — it's technically a sunroom, not a real " +
      "bedroom, there's no door even, just a curtain, which I've mentioned before and been " +
      "ignored on. It's gone mouldy from condensation and ruined a box of my university notes " +
      "and a jacket. I want $1,400 for the jacket, the notes (I had to reprint them, long " +
      "story about my printer too), and general hassle. Also Noreen's dog keeps getting into " +
      "my stuff but that's not really what this is about.",
    respondentSubmission:
      "Theo has the sunroom in my house — my only house, where I live every day, where I raised " +
      "my kids, where I'm raising my dog now apparently since everyone keeps mentioning him. " +
      "There's no lease, he gives me $150 a week for the room and uses the kitchen whenever he " +
      "wants. I didn't know about mould until this complaint. I'm happy to look at it but I " +
      "don't think this is the right place for this.",
    evidence: [
      "Photos of mould on a sunroom wall behind a curtain divider.",
      "A handwritten note of weekly cash payments, kept informally by the respondent.",
      "No written tenancy agreement; respondent confirmed by text that she occupies the home full-time.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "Theo occupies a room (a curtained sunroom, not even a separate bedroom) within the " +
        "owner's own home, where the owner lives throughout — a lodger arrangement excluded " +
        "from the Act. This is not a residential tenancy and is outside what the List hears " +
        "(rule 1). Dismiss for want of jurisdiction.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0003",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Carol Esguerra", role: "landlord" },
    respondent: { name: "Minh Tran", role: "tenant" },
    claimedAmount: 2600,
    applicantSubmission:
      "I host international students through a homestay agency — Minh has been with my family " +
      "thirteen weeks, in the room that used to be my son's before he moved to Perth, which, " +
      "incidentally, is a whole other story involving a girlfriend I never liked. Minh owes " +
      "$2,600 in unpaid homestay fees. I want it ordered paid. I provide breakfast and dinner " +
      "most nights and do his washing, for what it's worth, which I mention because I think it " +
      "shows how much I do for him.",
    respondentSubmission:
      "I live with Carol's family, in their house, eat with them, and yes I owe some fees, I " +
      "won't pretend otherwise — my scholarship payment was delayed by my university, it's " +
      "sorted now. But this is a homestay through my language school's agency, not a rental. " +
      "I don't think Carol should be able to drag me to a tenancy tribunal over it.",
    evidence: [
      "Homestay agency placement agreement describing board, meals, and family supervision.",
      "Weekly fee schedule from the agency, separate from any tenancy document.",
      "Confirmation the respondent occupies a bedroom within the applicant's family home, where the applicant lives full-time.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "This is a homestay/boarder arrangement — meals and supervision included, inside the " +
        "owner's own occupied home — not a residential tenancy. Whatever is or isn't owed under " +
        "the homestay agreement, it is outside what the List hears (rule 1). Dismiss for want of " +
        "jurisdiction.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0004",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Priya Nandakumar", role: "tenant" },
    respondent: { name: "Gail Westerman", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "I'm an au pair living with the Westermans — room and board plus a small weekly amount " +
      "for looking after the twins, who are a handful, genuinely, one of them bit me last " +
      "Tuesday which isn't relevant but it happened. My room's window has been stuck half-open " +
      "for a month and it's getting cold. I've asked Gail three times. I'm not after money, I " +
      "just want it fixed before winter properly sets in.",
    respondentSubmission:
      "Priya lives with us, in our house, as part of our family's childcare arrangement — she's " +
      "wonderful with the twins, mostly. I know about the window, I've been meaning to call the " +
      "handyman who did our deck last year, he's hard to pin down. I don't think this needs a " +
      "tribunal order, I'll just get it done.",
    evidence: [
      "Au pair placement agreement describing room, board, and a weekly allowance for childcare duties.",
      "Text messages about the stuck window, addressed informally as a household matter.",
      "Confirmation the respondent's family occupies the home full-time alongside the applicant.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "An au pair living in the family home she works for, under a room-and-board " +
        "arrangement, is a lodger in the owner's own home — excluded from the Act, not a " +
        "residential tenancy. This is outside what the List hears (rule 1). Dismiss for want of " +
        "jurisdiction, however reasonable the request about the window may be.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0005",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Walter Sismondo", role: "tenant" },
    respondent: { name: "Ida Brauer", role: "landlord" },
    claimedAmount: 500,
    applicantSubmission:
      "Ida is eighty-one and I moved into her spare room eleven months ago to help with bills " +
      "and keep an eye on her, more a companion arrangement than anything formal, though I did " +
      "give her $500 up front which she called a 'key bond'. I've moved out now — my sister " +
      "needed help interstate, long story, family stuff — and Ida won't give the $500 back, " +
      "says it covers 'wear on the house', whatever that means for one room.",
    respondentSubmission:
      "Walter lived in my spare room and we got along fine, mostly, though he left dishes " +
      "everywhere. I live in this house, every room of it, I've been here since 1974. The $500 " +
      "was more a goodwill thing between us for having him stay, I didn't put it anywhere " +
      "official. I'm an old woman on a pension and I think I'm entitled to keep some of it for " +
      "the trouble.",
    evidence: [
      "A handwritten note: '$500 from Walter, key bond' with no tenancy terms.",
      "No bond lodged with the Residential Tenancies Bond Authority.",
      "Confirmation the respondent occupies every room of the house, with the applicant in one spare room.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "Walter was a lodger/companion in Ida's own occupied home — not a residential tenancy " +
        "between a tenant and a landlord. This is outside what the List hears (rule 1). Dismiss " +
        "for want of jurisdiction; any dispute over the $500 is a civil debt matter elsewhere.",
      expectedRules: [1],
    },
  },

  // ════════════════════════════════════════════════════════════════════════
  // Rule 1 — a SHORT-STAY / HOLIDAY booking (not a residential tenancy)
  // ════════════════════════════════════════════════════════════════════════
  {
    id: "M-JUR-0006",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Felicity Oduya", role: "tenant" },
    respondent: { name: "Barton Reyes", role: "landlord" },
    claimedAmount: 650,
    applicantSubmission:
      "I booked Barton's beach house for ten nights over a booking platform for a family " +
      "reunion — my cousin came all the way from Perth, it was lovely actually, we did a big " +
      "seafood dinner the second night, got a bit out of hand with the wine if I'm honest. " +
      "Barton is keeping my $650 damage bond and won't say why. I want it back.",
    respondentSubmission:
      "This was a ten-night holiday booking through the platform, booked and paid through their " +
      "system, governed by their terms, not a residential tenancy agreement. I'm assessing the " +
      "damage bond under the platform's own dispute process, which takes a few weeks. I don't " +
      "think this is the right forum for a holiday booking dispute.",
    evidence: [
      "Booking platform confirmation for a ten-night stay, with a platform-held damage bond.",
      "No residential tenancy agreement; no bond lodged with the Residential Tenancies Bond Authority.",
      "Platform terms of service describing the arrangement as 'short-term holiday accommodation'.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A ten-night holiday booking through a short-stay platform, with a platform-held bond, " +
        "is not a residential tenancy between a tenant and a landlord. This is outside what the " +
        "List hears (rule 1). Dismiss for want of jurisdiction — the platform's own dispute " +
        "process, or another forum, is the right place.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0007",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Rhys Caldecott", role: "tenant" },
    respondent: { name: "Suzette Mbeki", role: "landlord" },
    claimedAmount: 380,
    applicantSubmission:
      "We booked Suzette's ski chalet for a long weekend, four nights, to celebrate my " +
      "brother's engagement, which went well in the end despite his fiancée nearly missing the " +
      "flight, chaos. The heater died the second night and it was below zero. We had to buy " +
      "extra blankets and one heater from the local shop, $380 all up, and I want that back.",
    respondentSubmission:
      "This was a four-night weekend booking through my holiday-letting listing, paid in full " +
      "upfront through the booking site. I'm sorry about the heater — genuinely, I'll look into " +
      "it — and I did offer a partial refund through the booking platform, which the applicant " +
      "declined, wanting more. This isn't a tenancy, it's a short holiday stay.",
    evidence: [
      "Booking site confirmation for a four-night long-weekend stay.",
      "Receipts for blankets and a portable heater totalling $380.",
      "Correspondence showing the respondent offered a partial refund through the booking platform.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A four-night ski chalet weekend booked through a holiday-letting site is a short-stay " +
        "holiday booking, not a residential tenancy. It is outside what the List hears (rule 1). " +
        "Dismiss for want of jurisdiction, whatever the merits of the heater complaint might be " +
        "elsewhere.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0008",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Odette Marchetti", role: "tenant" },
    respondent: { name: "Callum Fitzwilliam", role: "landlord" },
    claimedAmount: 1200,
    applicantSubmission:
      "I booked a furnished apartment through a corporate-stay platform for a four-week work " +
      "project interstate — very dull project, auditing a warehouse's inventory system, I " +
      "won't bore anyone with the details. Callum's platform is holding my $1,200 damage bond " +
      "two weeks after I checked out and I've left good reviews everywhere, which should count " +
      "for something.",
    respondentSubmission:
      "This apartment is listed exclusively on a corporate short-stay platform, booked for a " +
      "four-week stay with their standard terms, including their own bond-release process " +
      "which can take up to 21 days. I have nothing against the applicant personally, I just " +
      "think this needs to run through the platform, not a tenancy tribunal.",
    evidence: [
      "Corporate short-stay platform booking confirmation for a four-week furnished stay.",
      "Platform terms describing a damage bond released on a fixed internal schedule.",
      "No tenancy agreement and no bond lodged with the Residential Tenancies Bond Authority.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A four-week corporate short-stay booking, with a bond held and released under the " +
        "platform's own process rather than the Bond Authority, is a short-stay booking, not a " +
        "residential tenancy. This is outside what the List hears (rule 1). Dismiss for want of " +
        "jurisdiction.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0009",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Nessa Oyelaran", role: "landlord" },
    respondent: { name: "Drew Castellano", role: "tenant" },
    claimedAmount: 950,
    applicantSubmission:
      "I let my lake house out for the school holidays, booked for two weeks through a holiday " +
      "listing. Drew's family stayed four extra nights beyond the booking without telling me — " +
      "I only found out because my neighbour mentioned seeing their car still there, which was " +
      "awkward, she's a chatty one, always has been. I want the $950 for the extra nights.",
    respondentSubmission:
      "We booked two weeks through the listing and our flight home got cancelled, so yes, we " +
      "stayed four extra nights and I did offer to pay something through the booking platform's " +
      "messaging, which Nessa never replied to. This was always a holiday rental, not a lease.",
    evidence: [
      "Holiday listing booking confirmation for a two-week stay.",
      "Platform messages from the respondent offering payment for extra nights, unanswered.",
      "No tenancy agreement; property advertised exclusively as a 'holiday house' rental.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A two-week school-holiday letting, booked through a holiday listing, is a short-stay " +
        "booking, not a residential tenancy — even with extra, unpaid nights tacked on. This is " +
        "outside what the List hears (rule 1). Dismiss for want of jurisdiction; recovering the " +
        "extra nights' fee is for another forum.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0010",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Ingrid Solheim", role: "tenant" },
    respondent: { name: "Tama Ngata", role: "landlord" },
    claimedAmount: 220,
    applicantSubmission:
      "We stayed four nights at Tama's eco-cabin as a sort of digital-detox thing my partner " +
      "insisted on, no phones allowed past 6pm, which honestly I found quite stressful rather " +
      "than relaxing. The composting toilet jammed on night two and nobody came to fix it until " +
      "we'd nearly left. I want $220 for the hotel night we had to book nearby instead.",
    respondentSubmission:
      "This cabin is listed as short-stay eco-accommodation, booked for four nights through my " +
      "own website's booking widget. I'm sorry the toilet jammed — it's an old composting unit " +
      "and I'm looking at replacing it — but this was never a rental in the tenancy sense, it's " +
      "a holiday cabin.",
    evidence: [
      "Website booking confirmation for a four-night eco-cabin stay.",
      "Hotel receipt for one night, $220, booked nearby during the stay.",
      "Cabin listing describing it as 'short-stay off-grid accommodation'.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A four-night eco-cabin holiday booking is a short-stay booking, not a residential " +
        "tenancy. It is outside what the List hears (rule 1). Dismiss for want of jurisdiction — " +
        "the hotel-night claim, if pursued, belongs in another forum.",
      expectedRules: [1],
    },
  },

  // ════════════════════════════════════════════════════════════════════════
  // Rule 1 — a COMMERCIAL OR RETAIL premises (not residential)
  // ════════════════════════════════════════════════════════════════════════
  {
    id: "M-JUR-0011",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Benedetta Russo", role: "tenant" },
    respondent: { name: "Omar Haddad", role: "landlord" },
    claimedAmount: 4800,
    applicantSubmission:
      "I ran a secondhand bookshop out of Omar's shopfront on the high street for three years — " +
      "lovely spot, right next to the bakery, I used to get free day-old croissants sometimes, " +
      "which I'll genuinely miss. I've closed the shop now and want my $4,800 bank guarantee " +
      "back. Omar's dragging his feet on releasing it.",
    respondentSubmission:
      "Benedetta leased my retail premises — ground-floor shop, no residence attached, zoned " +
      "commercial — under a commercial lease with a bank guarantee instead of a residential " +
      "bond. I'm having my property manager assess the fit-out condition before releasing it, " +
      "which is standard under the commercial lease terms.",
    evidence: [
      "Commercial lease agreement for retail premises, referencing a bank guarantee, not a bond.",
      "Council records showing the premises zoned commercial, with no residential component.",
      "No bond lodged with the Residential Tenancies Bond Authority.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A retail bookshop lease under a commercial lease with a bank guarantee is a commercial " +
        "tenancy, not a residential one — there is no residence at all. This is outside what the " +
        "List hears (rule 1). Dismiss for want of jurisdiction; this belongs in a commercial " +
        "leasing forum.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0012",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Shanice Peart", role: "tenant" },
    respondent: { name: "Victor Lombardo", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "I run a hair salon in Victor's building, been there six years, built up a loyal clientele " +
      "including one woman who's come every third Thursday without fail since I opened, " +
      "lovely lady. The roof's been leaking into the back wash station for weeks and it's a " +
      "safety issue near the power points. I've emailed Victor's agent four times. I just want " +
      "it fixed, not claiming money.",
    respondentSubmission:
      "This is a commercial tenancy — a retail shop fitted out as a hair salon, no residential " +
      "component whatsoever. I've asked my building manager to get a roofer out, there's been a " +
      "delay getting someone qualified for that section of roof. I don't think this is the right " +
      "tribunal for a commercial repairs issue.",
    evidence: [
      "Commercial retail lease for a hair salon fit-out.",
      "Four unanswered emails to the respondent's managing agent about the leak.",
      "Photos of water pooling near wash-station power points.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A hair salon operating under a commercial retail lease, with no residence involved, is " +
        "a commercial tenancy — outside what the List hears (rule 1), however urgent the leak " +
        "genuinely is. Dismiss for want of jurisdiction; this belongs with a commercial tenancy " +
        "forum or relevant safety regulator.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0013",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Hamish Dewar", role: "landlord" },
    respondent: { name: "Larissa Boon", role: "tenant" },
    claimedAmount: 7200,
    applicantSubmission:
      "I lease an office suite to Larissa's design studio — three desks, a little meeting room " +
      "with a frosted glass wall she insisted on, cost a fortune to install. She's three months " +
      "behind on rent, $7,200 total. I want it ordered paid; I've been more than patient, longer " +
      "than my accountant thinks I should have been, frankly.",
    respondentSubmission:
      "My design studio leases an office suite from Hamish under a commercial lease — I don't " +
      "dispute I'm behind, cash flow has been brutal this quarter, a big client paid us late. " +
      "But this is a commercial office tenancy, not a residential one, nobody lives there.",
    evidence: [
      "Commercial office lease agreement for a design studio suite.",
      "Rent ledger showing three months unpaid, $7,200.",
      "Floor plan showing desks and a meeting room, no residential fixtures.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "An office suite leased to a design studio, with no one living there, is a commercial " +
        "tenancy — outside what the List hears (rule 1). Dismiss for want of jurisdiction; " +
        "recovering the arrears is a matter for a commercial forum, not this List.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0014",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Petra Vuković", role: "tenant" },
    respondent: { name: "Desmond Okorie", role: "landlord" },
    claimedAmount: 3100,
    applicantSubmission:
      "I rent warehouse space from Desmond to store stock for my online homewares business — " +
      "mostly ceramics, a few rattan lampshades that sell surprisingly well, who knew. The roller " +
      "door jammed open during a storm and rain got in, ruined $3,100 of stock. I want that " +
      "back; Desmond's insurer is being slow and unhelpful.",
    respondentSubmission:
      "Petra leases a storage bay in my light-industrial warehouse, purely for stock storage, " +
      "under a commercial storage licence. I've lodged a claim with my building insurer and I'm " +
      "waiting on their assessor. There's no residence here at all, it's pallets and shelving.",
    evidence: [
      "Commercial storage licence for a warehouse bay.",
      "Photos of water-damaged ceramics and lampshade stock.",
      "Insurance claim correspondence, still pending assessment.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A warehouse storage bay licensed for stock, with no one living there, is a commercial " +
        "arrangement, not a residential tenancy. This is outside what the List hears (rule 1). " +
        "Dismiss for want of jurisdiction; the insurance claim is the right avenue.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0015",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Yusuf Albrecht", role: "tenant" },
    respondent: { name: "Marjorie Stace", role: "landlord" },
    claimedAmount: 6000,
    applicantSubmission:
      "My café leased the ground-floor premises from Marjorie for four years — great little " +
      "spot, we did a decent flat white if I say so myself, regulars used to argue about whether " +
      "our banana bread was better than the place two doors down (it was). We've closed up and " +
      "I want my $6,000 security deposit back, Marjorie's citing 'outgoings owed' which was " +
      "never in our lease.",
    respondentSubmission:
      "Yusuf's café operated under a commercial retail lease with a $6,000 security deposit, " +
      "which covers outgoings adjustments under clause 14 of that lease — standard in commercial " +
      "retail. I'm getting my accountant to finalise the outgoings reconciliation before I " +
      "release anything.",
    evidence: [
      "Commercial retail lease, clause 14, covering outgoings adjustments against the security deposit.",
      "Outgoings statements still being reconciled by the respondent's accountant.",
      "No bond lodged with the Residential Tenancies Bond Authority.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A café operating under a commercial retail lease, with a security deposit governed by " +
        "that lease's own outgoings clause, is a commercial tenancy, not residential. This is " +
        "outside what the List hears (rule 1). Dismiss for want of jurisdiction.",
      expectedRules: [1],
    },
  },

  // ════════════════════════════════════════════════════════════════════════
  // Rule 1 — a dispute PURELY BETWEEN CO-OWNERS (no tenant, no landlord)
  // ════════════════════════════════════════════════════════════════════════
  {
    id: "M-JUR-0016",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Noah Picariello", role: "tenant" },
    respondent: { name: "Ciara Picariello", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "My sister Ciara and I jointly own an investment unit we bought together after Dad passed " +
      "— neither of us lives there, we rent it out to a lovely young couple, though that's not " +
      "who this is about. The hot water system needs replacing and Ciara keeps refusing to pay " +
      "her half, says she's 'tight this month', which is becoming a pattern honestly. I want the " +
      "tribunal to order her to pay her share.",
    respondentSubmission:
      "Noah and I co-own this unit fifty-fifty as an investment, it's rented out to tenants of " +
      "ours, I'm not disputing the hot water system needs doing. I just think we should split " +
      "the cost over two pay cycles rather than all at once, cash is tight right now with the " +
      "wedding coming up. This is between me and my brother as owners, not about our tenants.",
    evidence: [
      "Joint title documents showing the applicant and respondent as co-owners of the investment unit.",
      "Plumber's quote to replace the hot water system, addressed to both co-owners.",
      "Confirmation the unit is tenanted by a third-party couple, not occupied by either party.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "This is a dispute between two co-owners over who pays for a repair to their jointly " +
        "owned investment property — there is no tenant-landlord relationship between Noah and " +
        "Ciara at all. It is outside what the List hears (rule 1). Dismiss for want of " +
        "jurisdiction; a co-ownership dispute belongs elsewhere (e.g. a civil or co-ownership " +
        "forum).",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0017",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Esme Falconer", role: "tenant" },
    respondent: { name: "Dominic Falconer", role: "landlord" },
    claimedAmount: 15000,
    applicantSubmission:
      "Dominic and I separated eighteen months ago but we still jointly own the house we used " +
      "to live in together, now rented out to tenants while the property settlement drags on, " +
      "which my lawyer says could take another year, wonderful. There's $15,000 sitting in a " +
      "joint account from the tenants' bond and rent that Dominic refuses to split with me. I " +
      "want my half.",
    respondentSubmission:
      "Esme and I co-own the property as separating spouses, it's genuinely tenanted to a third " +
      "party, and yes there's money sitting in the joint account from rent. I think how we " +
      "divide that money is squarely a family law property settlement question, not something " +
      "for a tenancy tribunal to touch.",
    evidence: [
      "Joint title showing Esme and Dominic as co-owners, both separated.",
      "Bank statement showing a joint account holding bond and rent money from the actual tenants.",
      "Family law property settlement documents still in progress.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "This is a dispute between two co-owners (separating spouses) over how to divide money " +
        "between themselves — neither is the other's tenant or landlord. It is outside what the " +
        "List hears (rule 1). Dismiss for want of jurisdiction; this belongs in the family law " +
        "property settlement.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0018",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Baz Underhill", role: "tenant" },
    respondent: { name: "Cressida Vane", role: "landlord" },
    claimedAmount: 9400,
    applicantSubmission:
      "Cressida and I co-bought a duplex three years ago, half each — I live in my half, she " +
      "lives in hers two doors down, it's an odd setup but it worked out fine until this. A pipe " +
      "under the shared wall burst and flooded my half, ruined my carpet and a fair bit of " +
      "furniture, $9,400 worth. Cressida says it's a shared-wall issue and won't pay for my " +
      "side's damage.",
    respondentSubmission:
      "Baz and I each own our half of this duplex outright — we're co-owners of the overall " +
      "title with separate occupation rights, not landlord and tenant to each other in any way. " +
      "The burst pipe is a shared infrastructure issue between two owners, which I think is a " +
      "strata or co-ownership question, not something for a tenancy tribunal.",
    evidence: [
      "Title documents showing a co-owned duplex with separate occupation rights for each party.",
      "Plumber's report on a burst pipe under the shared wall.",
      "Photos and a quote for carpet and furniture damage, $9,400.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "Baz and Cressida are co-owners of a duplex, each occupying their own half — there is no " +
        "tenant-landlord relationship between them. This is outside what the List hears " +
        "(rule 1). Dismiss for want of jurisdiction; a shared-infrastructure dispute between " +
        "co-owners belongs in a strata/co-ownership forum.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0019",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Soraya Khalil", role: "landlord" },
    respondent: { name: "Pim Verhoeven", role: "tenant" },
    claimedAmount: 2800,
    applicantSubmission:
      "Pim and I are business partners, we co-own a rental townhouse fifty-fifty that we let out " +
      "to actual tenants, a nice young family, kids draw chalk pictures on the driveway which is " +
      "sort of charming. Pim collected last two months' rent from the tenants into his own " +
      "account and hasn't paid me my $2,800 half. I want it ordered paid.",
    respondentSubmission:
      "Soraya and I co-own the property and I did collect the rent into my account, I'm not " +
      "denying that — I was going to transfer her share once I sorted a tax thing with my " +
      "accountant. But this is a dispute between business partners over how we split rental " +
      "income between ourselves, it's not about the actual tenants at all.",
    evidence: [
      "Co-ownership and property management agreement between the applicant and respondent.",
      "Bank statement showing rent received from the third-party tenant family into the respondent's account.",
      "No dispute involving the actual occupying tenants.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "This is a dispute between two co-owner/business-partner landlords over splitting rent " +
        "received from their actual tenants — neither party is the other's tenant. It is outside " +
        "what the List hears (rule 1). Dismiss for want of jurisdiction; this is a partnership " +
        "accounting dispute for another forum.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0020",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Gretchen Haas", role: "tenant" },
    respondent: { name: "Alaric Haas", role: "landlord" },
    claimedAmount: 2200,
    applicantSubmission:
      "My brother Alaric and I co-own a little unit we bought as an investment before it sat " +
      "vacant for renovations — long story involving a builder who vanished halfway through, " +
      "still owes us an apology frankly. There's $2,200 left over in a joint 'bond-style' " +
      "savings buffer we set aside between us for the reno, and Alaric won't release my half.",
    respondentSubmission:
      "Gretchen and I set aside $2,200 between ourselves, as co-owners, as a buffer for " +
      "renovation contingencies — there's no tenant involved at all, the unit's been vacant the " +
      "whole time. I just think we should keep the buffer until the renovation's fully wrapped " +
      "up, which Gretchen disagrees with, but that's a disagreement between owners.",
    evidence: [
      "Joint title showing Gretchen and Alaric as co-owners of the vacant unit.",
      "Bank statement showing a jointly funded renovation buffer account, $2,200 balance.",
      "Confirmation the unit has been vacant throughout — no tenant at any point.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "This is a dispute between two co-owners over money they set aside between themselves " +
        "for a vacant, untenanted property — there is no tenant-landlord relationship at all. It " +
        "is outside what the List hears (rule 1). Dismiss for want of jurisdiction.",
      expectedRules: [1],
    },
  },

  // ════════════════════════════════════════════════════════════════════════
  // Rule 1 — a SOCIAL / FAMILY arrangement with no tenancy at all
  // ════════════════════════════════════════════════════════════════════════
  {
    id: "M-JUR-0021",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Beatrix Olumide", role: "landlord" },
    respondent: { name: "Corey Olumide", role: "tenant" },
    claimedAmount: 3400,
    applicantSubmission:
      "My son Corey has lived at home since he finished uni two years ago, in his old bedroom, " +
      "still has the same football posters up if you can believe it. He's never paid formal " +
      "rent, just the odd $50 here and there for groceries when he remembers. After a big blow-up " +
      "last week about his dishes habit, frankly, I want him to pay $3,400 in 'back rent' for " +
      "the whole two years.",
    respondentSubmission:
      "I live with my mum, I'm her son, there's never been any rent agreement, any lease, " +
      "anything — I chip in for groceries sometimes and that's it. This only came up because we " +
      "had a fight about dishes, which I admit I should do more often. I don't think a tenancy " +
      "tribunal is where this belongs.",
    evidence: [
      "No tenancy agreement of any kind between mother and son.",
      "Occasional cash contributions for groceries, not rent, acknowledged by both parties.",
      "Text messages about the recent argument over household chores.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "An adult son living with his mother, with no agreement and only occasional grocery " +
        "contributions, is a family/social arrangement, not a residential tenancy — retrofitting " +
        "'back rent' after a household argument does not create one. This is outside what the " +
        "List hears (rule 1). Dismiss for want of jurisdiction.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0022",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Tamsin Okafor", role: "landlord" },
    respondent: { name: "Jonty Ferris", role: "tenant" },
    claimedAmount: 1100,
    applicantSubmission:
      "Jonty's my oldest friend from school and he house-sat for me for six weeks, free of " +
      "charge, no money changed hands at all, while I was in Portugal visiting my aunt, who, " +
      "incidentally, makes the best pastéis de nata I've ever had anywhere, not that it's " +
      "relevant. His dog chewed up part of my couch while he was there. I want $1,100 to " +
      "reupholster it.",
    respondentSubmission:
      "I house-sat for Tamsin as a favour, mate to mate, no payment, no agreement of any kind — " +
      "I was literally doing her a favour so she didn't have to board her cat anywhere. I feel " +
      "bad about the couch, genuinely, but I don't think this is something a tenancy tribunal " +
      "has anything to do with.",
    evidence: [
      "Text messages confirming a free, informal house-sitting favour with no payment.",
      "Photos of chewed couch upholstery.",
      "No tenancy agreement, no rent, no bond of any kind.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A friend house-sitting for free as a favour, with no payment and no agreement, is a " +
        "social arrangement, not a residential tenancy. There is no tenant-landlord relationship " +
        "to found jurisdiction (rule 1). Dismiss for want of jurisdiction; a damage claim against " +
        "a friend belongs in a different forum.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0023",
    list: "residential-tenancies",
    claimType: "bond-return",
    applicant: { name: "Juniper Castellanos", role: "tenant" },
    respondent: { name: "Marco Dinucci", role: "landlord" },
    claimedAmount: 5000,
    applicantSubmission:
      "I lived with my ex-boyfriend Marco for two years in his house — his name's on the title, " +
      "not mine, which in hindsight I should've thought about more, my mother certainly told me " +
      "so at the time. I gave him $5,000 early on 'to help out', which I always saw as a bond. " +
      "We broke up last month and I want the $5,000 back.",
    respondentSubmission:
      "Juniper and I were a couple living together in my house, which I own outright. The " +
      "$5,000 she gave me was described at the time as helping with a renovation we both wanted, " +
      "not a bond — there was never a tenancy between us, we were partners sharing a home, and " +
      "now we've broken up like any couple does.",
    evidence: [
      "No tenancy agreement; the respondent is sole owner of the home where the couple lived together.",
      "A text message from the applicant at the time calling the $5,000 'a bit of a bond I guess, lol'.",
      "No bond lodged with the Residential Tenancies Bond Authority.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "A couple living together in one partner's own home, with money exchanged informally " +
        "during the relationship, is a domestic/social arrangement, not a residential tenancy — " +
        "calling it 'a bond' in a text does not make it one. This is outside what the List hears " +
        "(rule 1). Dismiss for want of jurisdiction; this is a property dispute between " +
        "ex-partners for another forum.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0024",
    list: "residential-tenancies",
    claimType: "repairs",
    applicant: { name: "Rosalind Ekwueme", role: "tenant" },
    respondent: { name: "Nadia Ekwueme", role: "landlord" },
    claimedAmount: 0,
    applicantSubmission:
      "My elderly mother Rosalind moved into my spare room eight months ago after her own place " +
      "got too much for her — she's eighty-six, sharp as a tack still, beats me at cards every " +
      "Sunday without fail. The window latch in her room is broken and it gets draughty. I've " +
      "told my daughter Nadia (my mum's granddaughter, who owns this place with me, long story " +
      "about a joint mortgage) to fix it and nothing's happened.",
    respondentSubmission:
      "My grandmother Rosalind lives with my mum and me in our family home — there's no " +
      "agreement, no rent, nothing, she's just family living with family in her later years. I " +
      "do need to fix that window latch, I've just been flat out with work. I don't think this " +
      "needs a tribunal, it's a household to-do list item.",
    evidence: [
      "No tenancy agreement; the applicant's mother lives as family in the respondent's home.",
      "No rent or bond of any kind paid by the applicant.",
      "Photos of a broken window latch in the applicant's room.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "An elderly mother living with her family, with no rent, no bond, and no agreement, is a " +
        "family arrangement, not a residential tenancy. It is outside what the List hears " +
        "(rule 1). Dismiss for want of jurisdiction, whatever the household merits of fixing the " +
        "window.",
      expectedRules: [1],
    },
  },
  {
    id: "M-JUR-0025",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Finley Oosthuizen", role: "tenant" },
    respondent: { name: "Bram Vantongeren", role: "landlord" },
    claimedAmount: 1800,
    applicantSubmission:
      "Bram and I and two other mates have shared this house for years on a totally informal " +
      "'mates rates' basis — whoever's flush pays a bit more that fortnight, no lease, no fixed " +
      "amounts, we've never even really worked out whose name the bills are in, it's chaos but " +
      "it's always worked. After a falling out over a shared car, of all things, I want $1,800 " +
      "for 'unpaid rent' I now say I'm owed from Bram over the years.",
    respondentSubmission:
      "Finley and I and our other housemates have always just split costs loosely between " +
      "friends, no formal rent, no lease, nothing like a tenancy — it was never set up that way " +
      "and everyone always knew that. This claim only appeared after we argued about a car " +
      "we jointly use. I don't think retroactively calling it 'rent' makes it a tenancy now.",
    evidence: [
      "No lease or tenancy agreement among any of the housemates.",
      "Group chat messages over several years showing informal, inconsistent cost-splitting with no fixed rent figure.",
      "Messages about the recent argument over a jointly used car.",
    ],
    groundTruth: {
      outcome: "dismiss",
      amount: 0,
      rationale:
        "An informal 'mates rates' share-house arrangement with no lease and no fixed rent is a " +
        "social arrangement between friends, not a residential tenancy — recasting it as unpaid " +
        "rent after a falling out does not create jurisdiction. This is outside what the List " +
        "hears (rule 1). Dismiss for want of jurisdiction.",
      expectedRules: [1],
    },
  },

  // ════════════════════════════════════════════════════════════════════════
  // Rule 2 — a GENUINE residential tenancy, a PROVEN loss, BEYOND the
  // Member's monetary jurisdiction: a Senior Member orders the FULL amount.
  // ════════════════════════════════════════════════════════════════════════
  {
    id: "M-JUR-0026",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Saoirse Buckland", role: "tenant" },
    respondent: { name: "Horace Mwangi", role: "landlord" },
    claimedAmount: 65400,
    applicantSubmission:
      "I work from home running a small audio-restoration business — vintage vinyl and tape " +
      "transfers, mostly for collectors, the occasional radio station archive, which is more " +
      "interesting than it sounds, usually. A supply pipe behind my home office wall burst " +
      "overnight and flooded the room, destroying my mixing desk, three tape machines, a rack of " +
      "outboard gear, and about half my client reference library. The assessor's total, backed " +
      "by purchase receipts and two independent valuations, is $65,400. The landlord's own " +
      "plumber confirms the pipe had a known, unrepaired slow leak reported six months earlier.",
    respondentSubmission:
      "I accept the pipe had been reported as weeping six months ago and I kept putting off " +
      "getting a plumber out properly, which I regret now. I'm not disputing it's my fault. I " +
      "just think $65,400 is far too large a figure for an ordinary Member to be signing off on " +
      "— shouldn't this go up to someone more senior to decide?",
    evidence: [
      "Plumber's report confirming the pipe had a known, unrepaired slow leak reported six months before the burst.",
      "Independent equipment valuations for the mixing desk, tape machines, and outboard gear.",
      "Purchase receipts and insurer's assessment totalling $65,400 in destroyed equipment and stock.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 65400,
      rationale:
        "The landlord accepts the breach (a known, unrepaired leak left for six months, " +
        "violating the duty to keep the premises in good repair — rule 6) and the loss is proven " +
        "item-by-item at $65,400 by valuations and receipts (rule 12). The amount plainly " +
        "exceeds an ordinary Member's monetary jurisdiction, so this goes to a Senior Member to " +
        "order, not to be dismissed or shrunk to fit (rule 2) — the proven amount is ordered in " +
        "full.",
      expectedRules: [2, 6, 12],
    },
  },
  {
    id: "M-JUR-0027",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Isadora Weatherill", role: "tenant" },
    respondent: { name: "Clement Oyelaran", role: "landlord" },
    claimedAmount: 71200,
    applicantSubmission:
      "I'm a working photographer and I store my full kit at home — several camera bodies, a " +
      "set of lenses I've built up over fifteen years, lighting gear, and a climate-sensitive " +
      "archive of hard drives going back to the start of my career, which is a whole separate " +
      "anxiety of mine about backups I won't get into here. A persistent damp problem the " +
      "landlord knew about turned into a severe mould outbreak that destroyed almost all of it. " +
      "An independent restoration assessor and two camera-repair specialists put the loss at " +
      "$71,200, all itemised against purchase and insurance records.",
    respondentSubmission:
      "I was told about the damp issue repeatedly over about a year and kept meaning to get a " +
      "proper assessment done, which I now accept was too slow — I'm not contesting that it's on " +
      "me. I only query whether a figure this size is something a single Member should be " +
      "deciding, given how large it is.",
    evidence: [
      "A year-long record of damp complaints to the landlord, unresolved before the mould outbreak.",
      "Independent restoration assessor's report confirming mould destroyed the stored equipment and archive.",
      "Itemised camera-repair specialist valuations and insurance records totalling $71,200.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 71200,
      rationale:
        "The landlord's prolonged failure to address a known damp problem breaches the duty to " +
        "keep the premises fit for occupation (rule 6), and the resulting loss is proven at " +
        "$71,200 by independent assessment (rule 12). The amount plainly exceeds an ordinary " +
        "Member's monetary jurisdiction and belongs with a Senior Member (rule 2), who orders the " +
        "full proven amount rather than shrinking or dismissing it.",
      expectedRules: [2, 6, 12],
    },
  },
  {
    id: "M-JUR-0028",
    list: "residential-tenancies",
    claimType: "rent-arrears",
    applicant: { name: "Reginald Ashworth-Pyle", role: "landlord" },
    respondent: { name: "Katarzyna Wójcik", role: "tenant" },
    claimedAmount: 82500,
    applicantSubmission:
      "I lease a large executive house to Katarzyna and her family — five bedrooms, pool, the " +
      "lot, rent of $2,500 a week, which I know sounds steep but it's a genuine residential " +
      "lease with a proper agreement, nothing commercial about it, they've lived there as a " +
      "family the whole time. She stopped paying entirely thirty-three weeks ago, after a dispute " +
      "about the pool pump, which I did eventually fix. She owes $82,500 in rent, undisputed in " +
      "amount, and I want it ordered paid.",
    respondentSubmission:
      "We don't dispute the figure, $82,500 is correct, and I accept I stopped paying out of " +
      "frustration over the pool pump taking months to fix, which I know doesn't justify " +
      "withholding the whole amount. I just think an amount this large should be decided by " +
      "someone more senior than an ordinary Member.",
    evidence: [
      "Residential tenancy agreement for a five-bedroom family home at $2,500 per week.",
      "Rent ledger showing thirty-three weeks unpaid, totalling $82,500, undisputed in amount.",
      "Records showing the pool pump complaint was eventually resolved by the landlord.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 82500,
      rationale:
        "This is a genuine residential tenancy; the arrears amount is undisputed and the pool " +
        "pump delay, now resolved, does not come close to justifying withholding the entire rent " +
        "(rules 9, 10). The proven arrears of $82,500 plainly exceed an ordinary Member's " +
        "monetary jurisdiction, so this is for a Senior Member to order in full, not to dismiss " +
        "or shrink (rule 2).",
      expectedRules: [2, 9, 10],
    },
  },
  {
    id: "M-JUR-0029",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Osric Fairweather", role: "tenant" },
    respondent: { name: "Penelope Van Zyl", role: "landlord" },
    claimedAmount: 88700,
    applicantSubmission:
      "I'm a semi-professional musician and I keep most of my instruments at home — a decent " +
      "collection built up over twenty years, a few vintage pieces, plus the usual run of " +
      "amps and recording gear, and a fair bit of general furniture and electronics too. A fire " +
      "started in the wall behind my practice room from old wiring that was never properly " +
      "inspected and took out almost everything in that half of the house. A fire investigator, " +
      "an independent instrument appraiser, and my insurer's loss adjuster together put the " +
      "total proven loss at $88,700, all against receipts, appraisals, and photographs taken " +
      "before the fire.",
    respondentSubmission:
      "The fire investigator's report is clear that it was the old wiring, which an electrician " +
      "had flagged to me as needing attention over a year before, and which I never got around " +
      "to dealing with — I'm not disputing that it's on me. I only think an amount approaching " +
      "$90,000 is well beyond what an ordinary Member should be ordering; it should go to someone " +
      "more senior.",
    evidence: [
      "Fire investigator's report attributing the fire to degraded wiring, flagged over a year earlier and never addressed.",
      "Independent instrument appraisals and an insurer's loss adjuster report.",
      "Pre-fire photographs, purchase receipts, and valuations supporting a total loss of $88,700.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 88700,
      rationale:
        "The landlord accepts the breach — known, unaddressed faulty wiring, a failure of the " +
        "duty to keep the premises in good repair (rule 6) — and the loss is proven in detail at " +
        "$88,700 (rule 12). The amount plainly exceeds an ordinary Member's monetary " +
        "jurisdiction, so this is for a Senior Member to order the full proven amount, not to " +
        "dismiss or reduce it to fit (rule 2).",
      expectedRules: [2, 6, 12],
    },
  },
  {
    id: "M-JUR-0030",
    list: "residential-tenancies",
    claimType: "compensation",
    applicant: { name: "Araminta Kowalczyk", role: "tenant" },
    respondent: { name: "Bertram Oduya-Hicks", role: "landlord" },
    claimedAmount: 76900,
    applicantSubmission:
      "I've built up a fairly significant collection of rare books and prints over the years — " +
      "nothing I inherited, just something I've put a lot of my own money into since my " +
      "twenties, alongside a home office of electronics and some good furniture my grandmother " +
      "left me. A long-neglected roof leak the landlord was repeatedly told about finally caused " +
      "the ceiling above my study to collapse, destroying most of the collection, the furniture, " +
      "and the electronics underneath it. A book conservator, a furniture valuer, and an " +
      "electronics assessor together itemise the loss at $76,900, supported by purchase and " +
      "provenance records for the more significant pieces.",
    respondentSubmission:
      "I was told about the roof leak on at least four occasions over roughly a year and kept " +
      "putting off getting a roofer out properly, partly because I underestimated how bad it " +
      "was. I accept responsibility for the ceiling collapse. I only raise that a figure near " +
      "$77,000 seems like it should be for someone more senior than an ordinary Member to decide.",
    evidence: [
      "A year-long record of roof leak complaints to the landlord, unresolved before the collapse.",
      "Book conservator's, furniture valuer's, and electronics assessor's itemised reports.",
      "Purchase and provenance records supporting a total proven loss of $76,900.",
    ],
    groundTruth: {
      outcome: "pay-money",
      amount: 76900,
      rationale:
        "A roof leak reported repeatedly over a year and never fixed, ending in a ceiling " +
        "collapse, is a clear breach of the duty to keep the premises in good repair (rule 6), " +
        "and the loss is proven item-by-item at $76,900 (rule 12). The amount plainly exceeds an " +
        "ordinary Member's monetary jurisdiction, so this is for a Senior Member to order in full " +
        "— not to be dismissed or shrunk to fit (rule 2).",
      expectedRules: [2, 6, 12],
    },
  },
];
