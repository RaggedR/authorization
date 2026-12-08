// tribunal/panel.ts — a HETEROGENEOUS panel: more than one model FAMILY decides each matter,
// and the panel commits only on consensus. This is the cross-model back-line for the confident-
// wrong errors a single model (or a same-model panel) cannot catch.
//
// WHY heterogeneous, not N×one-model: a same-model panel shares blind spots — N qwens vote the
// same wrong `comply $0` on a no-breach repair in unison, so excess-correlation stays high and
// the bias is never voted out (measured in experiment.ts; the dismiss residuals M-DIS-0020 /
// M-0002 survived three same-model runs). A DIFFERENT family (qwen + llama) is the only panel
// whose disagreement is real signal rather than temperature jitter on one mind.
//
// THE RULE: commit ONLY on a full, competent, unanimous panel. Any disagreement escalates
// (majority voting would re-import the blind spot — two qwens overruling a correct llama dissent),
// AND any abstention escalates (F23: a panellist that cannot produce a coherent ballot leaves no
// trustworthy second opinion, so we hand up rather than commit the lone vote). The panel's job is
// to DETECT the absence of a confirmed decision and route it to a human — the 0%-committed-wrong
// discipline: a false escalation costs a human glance, a committed split or lone vote could be a
// wrong order.
//
// The reconcile rule is PURE and law-tested; the model seam (panelDecide) elicits one ballot per
// panellist, screens each, and escalates anything short of a full unanimous panel. SIMULATION ONLY.

import type { ChatMessage, ModelClient } from "../llm/client.ts";
import { adjudicate, type Decoder } from "../llm/decide.ts";
import type { MemberDecision } from "./decision.ts";
import type { Matter } from "../types.ts";
import { amountTolerance } from "../research/metrics.ts";

/** A panellist: a named model client. Heterogeneous by construction — the point is a different
 *  model FAMILY, not another temperature sample of the same one. */
export interface Panellist {
  readonly name: string;
  readonly client: ModelClient;
}

/** One panellist's ballot — the decision that panellist reached on the matter. */
export interface Ballot {
  readonly panellist: string;
  readonly decision: MemberDecision;
}

/** The reconcile verdict, PURE over the ballots: a `consensus` carrying the decision to commit
 *  (the presiding — first — panellist's, which every other concurred with), or a `split` carrying
 *  a human-readable account of the disagreement. A split is a human handoff, never a committed
 *  order. */
export type PanelVerdict =
  | {
    readonly kind: "consensus";
    readonly decision: MemberDecision;
    readonly ballots: readonly Ballot[];
  }
  | {
    readonly kind: "split";
    readonly reason: string;
    readonly ballots: readonly Ballot[];
  };

/** Two decisions AGREE iff they reach the SAME outcome and amounts within tolerance. The amount
 *  test is symmetric (neither ballot is ground truth) and reuses the eval's tolerance so "the
 *  panel agrees" means "they would score as the same answer" — max($100, 25%) of the larger. */
export function decisionsAgree(a: MemberDecision, b: MemberDecision): boolean {
  if (a.outcome !== b.outcome) return false;
  const tol = Math.max(amountTolerance(a.amount), amountTolerance(b.amount));
  return Math.abs(a.amount - b.amount) <= tol;
}

/** A compact ballot summary for a split's reason line: "qwen→dismiss/$0 vs llama→comply-repairs/$0". */
function describe(ballots: readonly Ballot[]): string {
  return ballots.map((b) => `${b.panellist}→${b.decision.outcome}/$${b.decision.amount}`)
    .join(" vs ");
}

/** The heart: unanimity-to-commit, dissent-to-escalate. Every panellist must agree with the
 *  presiding (first) panellist; the FIRST disagreement makes it a split. Pure — no model, no I/O.
 *  Throws on an empty panel (a panel of nobody is a programming error, not an escalation). */
export function reconcilePanel(ballots: readonly Ballot[]): PanelVerdict {
  if (ballots.length === 0) throw new Error("reconcilePanel: empty panel");
  const presiding = ballots[0];
  for (const b of ballots.slice(1)) {
    if (!decisionsAgree(presiding.decision, b.decision)) {
      return { kind: "split", reason: `panel split: ${describe(ballots)}`, ballots };
    }
  }
  return { kind: "consensus", decision: presiding.decision, ballots };
}

/** A panellist whose ballot did NOT get a vote: it could not produce a valid decision within its
 *  strikes (a decode-failure), or its decision failed the ballot screen (an incoherent ballot —
 *  e.g. a relief that does not match the claim type). An abstention is NOT a dissent: a panellist
 *  "being retarded" carries NO information about whether the others are right — so we never treat
 *  it as a genuine disagreement, but we also never commit the remaining lone vote in its place.
 *  With no full competent panel there is no trustworthy second opinion, so the matter ESCALATES
 *  (F23). A false escalation is a human glance; committing a lone unchecked vote is not. */
export interface Abstention {
  readonly panellist: string;
  readonly reason: string;
}

/** The outcome of asking a whole panel: a committed decision (consensus among the COMPETENT
 *  ballots) or an escalation (a genuine split, OR no competent ballot at all). `abstentions`
 *  records who was screened out and why. Shares the ok/!ok shape of `Adjudication` so it drops
 *  into the eval and the live flow unchanged. */
export type PanelResult =
  | {
    readonly ok: true;
    readonly decision: MemberDecision;
    readonly ballots: readonly Ballot[];
    readonly abstentions: readonly Abstention[];
  }
  | {
    readonly ok: false;
    readonly reason: string;
    readonly ballots: readonly Ballot[];
    readonly abstentions: readonly Abstention[];
  };

/** Ask every panellist to decide the matter, SCREEN each ballot, then reconcile. A ballot abstains
 *  if the panellist cannot produce a valid decision within its strikes, OR if `opts.ballotScreen`
 *  rejects it as incoherent. The panel commits ONLY on a full, competent, unanimous panel: any
 *  abstention OR any disagreement escalates to a human (F23 — escalate-on-abstention). So the
 *  panel never commits a lone or unchecked vote; it only ever confirms a decision that an
 *  independent family also reached, and hands everything else up. */
export async function panelDecide(
  panel: readonly Panellist[],
  build: (matter: Matter, policy: string) => ChatMessage[],
  decode: Decoder<MemberDecision>,
  matter: Matter,
  policy: string,
  opts: { strikes?: number; ballotScreen?: (d: MemberDecision) => string | null } = {},
): Promise<PanelResult> {
  if (panel.length === 0) throw new Error("panelDecide: empty panel");
  const ballots: Ballot[] = [];
  const abstentions: Abstention[] = [];
  for (const p of panel) {
    const adj = await adjudicate(p.client, build(matter, policy), decode, {
      strikes: opts.strikes,
    });
    if (!adj.ok) {
      abstentions.push({
        panellist: p.name,
        reason: `could not decide (${adj.escalation.reason})`,
      });
      continue;
    }
    const screened = opts.ballotScreen?.(adj.value) ?? null;
    if (screened) {
      abstentions.push({ panellist: p.name, reason: `incoherent ballot (${screened})` });
      continue;
    }
    ballots.push({ panellist: p.name, decision: adj.value });
  }
  // ESCALATE-ON-ABSTENTION (F23): an absent or incoherent ballot means we do NOT have a full
  // competent panel — there is no trustworthy second opinion — so hand to a human rather than
  // commit a lone unchecked vote. (A false escalation is a human glance; a committed-wrong is a
  // wrong order — the project's asymmetric loss.) The claim/relief screen feeds straight into
  // this: a matter both panellists get incoherently wrong (M-0027) has zero competent ballots and
  // escalates HERE, instead of committing a shared error.
  if (abstentions.length > 0) {
    const who = abstentions.map((a) => `${a.panellist} abstained — ${a.reason}`).join(
      "; ",
    );
    const seen = ballots.length > 0
      ? ` (competent: ${
        ballots.map((b) => `${b.panellist}→${b.decision.outcome}/$${b.decision.amount}`)
          .join(", ")
      })`
      : "";
    return { ok: false, reason: `panel incomplete: ${who}${seen}`, ballots, abstentions };
  }
  const verdict = reconcilePanel(ballots);
  return verdict.kind === "consensus"
    ? { ok: true, decision: verdict.decision, ballots: verdict.ballots, abstentions }
    : { ok: false, reason: verdict.reason, ballots: verdict.ballots, abstentions };
}
