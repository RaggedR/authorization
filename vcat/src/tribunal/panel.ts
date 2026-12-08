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
// THE RULE: unanimity-to-commit, dissent-to-escalate. The panel's job here is NOT to out-vote an
// error (majority voting re-imports the blind spot — two qwens would overrule a correct llama
// dissent). Its job is to DETECT disagreement and hand those matters to a human. This is the
// 0%-committed-wrong discipline: the panel commits only what the families agree on, and escalates
// every split — a false escalation costs a human glance, a committed split could be a wrong order.
//
// The reconcile rule is PURE and law-tested; the model seam (panelDecide) is a thin wrapper that
// elicits one ballot per panellist and defers to it. SIMULATION ONLY.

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

/** The outcome of asking a whole panel: either a committed decision (consensus) or an escalation
 *  (a split, OR any panellist that could not produce a valid decision within its strikes). Shares
 *  the shape of `Adjudication` so it drops into the eval and the live flow unchanged. */
export type PanelResult =
  | {
    readonly ok: true;
    readonly decision: MemberDecision;
    readonly ballots: readonly Ballot[];
  }
  | { readonly ok: false; readonly reason: string; readonly ballots: readonly Ballot[] };

/** Ask every panellist to decide the matter (each through its own three-strike `adjudicate`),
 *  then reconcile. Fail-closed: if ANY panellist cannot produce a valid decision, the matter
 *  escalates (we do not quietly decide on a short panel); if the panel splits, the matter
 *  escalates. Only a full, unanimous panel commits. */
export async function panelDecide(
  panel: readonly Panellist[],
  build: (matter: Matter, policy: string) => ChatMessage[],
  decode: Decoder<MemberDecision>,
  matter: Matter,
  policy: string,
  opts: { strikes?: number } = {},
): Promise<PanelResult> {
  if (panel.length === 0) throw new Error("panelDecide: empty panel");
  const ballots: Ballot[] = [];
  for (const p of panel) {
    const adj = await adjudicate(p.client, build(matter, policy), decode, opts);
    if (!adj.ok) {
      return {
        ok: false,
        reason: `panellist ${p.name} could not decide (${adj.escalation.reason})`,
        ballots,
      };
    }
    ballots.push({ panellist: p.name, decision: adj.value });
  }
  const verdict = reconcilePanel(ballots);
  return verdict.kind === "consensus"
    ? { ok: true, decision: verdict.decision, ballots: verdict.ballots }
    : { ok: false, reason: verdict.reason, ballots: verdict.ballots };
}
