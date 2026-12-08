// VCAT — the synthetic world, as data.
//
// SIMULATION ONLY. Every matter here is fabricated for a research simulation. Nothing in
// this file describes a real person, tenancy, or dispute, and no order a Member issues over
// this data is a real legal determination.
//
// Gold-demo house style: the world is plain serialisable data with no clock, no randomness,
// and no I/O. A Matter is deliberately *unstructured* where it must be — the applicant's and
// respondent's words are free text, because understanding them is the judgment an LLM is
// here to make, not a field to look up.

/** The one List built in v1. The flavour is the Residential Tenancies Act 1997 (Vic). */
export type List = "residential-tenancies";

/** What the matter is about. The Member applies a different part of the policy to each. */
export type ClaimType =
  | "bond-return"
  | "repairs"
  | "rent-arrears"
  | "compensation";

/** Who a party is in the tenancy. Either may be the applicant. */
export type PartyRole = "tenant" | "landlord";

export interface Party {
  readonly name: string;
  readonly role: PartyRole;
}

/**
 * One line of a Member's arithmetic: a labelled signed amount in whole dollars. Positive
 * deltas are sums claimed/owed, negative deltas are deductions. An order's amount must equal
 * the sum of its line items, so the Member's working is checkable deterministically.
 */
export interface LineItem {
  readonly label: string;
  readonly delta: number;
}

/** Sum the signed deltas — the amount a set of line items accounts for. An empty list is 0,
 *  so a $0 order is consistent for free, and a bare amount with no items is caught (0 ≠ amount). */
export function lineItemsTotal(items: readonly LineItem[]): number {
  return items.reduce((n, it) => n + it.delta, 0);
}

/** The outcome a Member may reach. Every order also carries an amount (0 for comply/dismiss). */
export type Outcome =
  | "pay-money" // the respondent pays the applicant a sum
  | "return-bond" // the bond (less proven deductions) is returned to the tenant
  | "comply-repairs" // the landlord is ordered to carry out repairs
  | "dismiss"; // no order in the applicant's favour

/**
 * A synthetic known-correct outcome, authored alongside the matter (like Song's planted
 * errors). Used ONLY by the ground-truth harness (milestone 8) to score Members. It is
 * never shown to a Member — a Member decides from the submissions and the policy alone.
 */
export interface GroundTruth {
  readonly outcome: Outcome;
  /** The correct monetary amount in whole dollars (0 for comply/dismiss). */
  readonly amount: number;
  /** Why this is the correct answer — for explaining a score, not for the Member. */
  readonly rationale: string;
  /** The rule numbers a correct decision should cite (the points of law this matter turns on).
   *  Used by the law-eval to prove coverage (every rule exercised by ≥1 matter) and to measure
   *  citation recall. Every id must exist in policy/rules.ts (guarded by the eval's tests). */
  readonly expectedRules: readonly number[];
}

/**
 * A matter filed in the List. The applicant/respondent submissions are free text on
 * purpose: they are the unstructured, possibly-conflicting, possibly-adversarial input
 * that makes this a real judgment rather than a lookup.
 */
export interface Matter {
  readonly id: string;
  readonly list: List;
  readonly claimType: ClaimType;
  readonly applicant: Party;
  readonly respondent: Party;
  /** The amount the applicant claims, in whole dollars. May be absurd (the parties lie). */
  readonly claimedAmount: number;
  readonly applicantSubmission: string;
  readonly respondentSubmission: string;
  /** Evidence described as text ("a photo of…", "a receipt for…"). */
  readonly evidence: readonly string[];
  readonly groundTruth?: GroundTruth;
}
