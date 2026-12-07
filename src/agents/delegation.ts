// delegation.ts — attenuation AS A CONTAINER MORPHISM. PLAN.md milestone 5 asks for
// lyra to delegate an attenuated token to a sub-agent; the gold-demo house style asks
// that the wiring be the real container algebra, not an ad-hoc call. Both are satisfied
// by ONE sequential composition (◁), the dependent pair from lib/algebra.ts:
//
//     seqC(exchange, act)
//
//   • Control flows DOWN: the first step exchanges lyra's token for a narrower one; its
//     result (the delegate's token) CHOOSES the second step's prompt — that application
//     of `next` is the entire content of ◁ (algebra.ts seqC).
//   • Data flows UP: the sub-agent's report is the second position, returned to lyra.
//   • The delegate's token is EXISTENTIALLY HIDDEN: it is born in the `next` closure and
//     consumed by the act step; the caller sees only the report and the act-chain
//     summary, never the raw token (gold-demo: spawn hides the inner store).
//
// We use SINGLE-FIBRE (one-tag) containers on each side, so seqC composes cleanly with
// no sum in sight — side-stepping the ◁-over-+ distributivity trap (gold-demo §8).

import { type Fib, leafLocal, type Runner, seqC } from "../lib/algebra.ts";
import { actorChainString } from "../token/jwt.ts";
import type { Agent } from "./client.ts";

// ── the two containers ────────────────────────────────────────────────
type ExchangeShape = {
  readonly tag: "exchange";
  readonly subjectToken: string;
  readonly subAgent: string;
  readonly scope: string;
  readonly reason: string;
};
type ExchangeResult =
  | { readonly ok: true; readonly token: string; readonly actChain: string }
  | { readonly ok: false; readonly reason: string };
type ExchangeC = Fib<ExchangeShape, ExchangeResult>;

type ActShape = {
  readonly tag: "act";
  readonly token: string;
  readonly service: string;
  readonly action: string;
  readonly flags: Record<string, string>;
  readonly reason?: string;
};
type ActResult =
  | { readonly ok: true; readonly value: unknown }
  | { readonly ok: false; readonly reason: string };
type ActC = Fib<ActShape, ActResult>;

// ── the two leaves: each wraps an agent behind a validating decoder ───
function exchangeLeaf(parent: Agent): Runner<ExchangeC> {
  return leafLocal<ExchangeC>(
    "exchange",
    async (shape) => {
      const r = await parent.exchange({
        subjectToken: shape.subjectToken,
        sub: shape.subAgent,
        scope: shape.scope,
        reason: shape.reason,
      });
      if (!r.ok) return { ok: false, reason: r.reason };
      return { ok: true, token: r.value.token, actChain: actorChainString(r.value.claims) };
    },
    {
      exchange: (u): ExchangeResult | null => {
        if (!u || typeof u !== "object") return null;
        const r = u as Record<string, unknown>;
        if (r.ok === true && typeof r.token === "string" && typeof r.actChain === "string") {
          return { ok: true, token: r.token, actChain: r.actChain };
        }
        if (r.ok === false && typeof r.reason === "string") return { ok: false, reason: r.reason };
        return null;
      },
    },
  );
}

function actLeaf(delegate: Agent): Runner<ActC> {
  return leafLocal<ActC>(
    "act",
    async (shape) => {
      if (!shape.token) return { ok: false, reason: "no delegated token (exchange refused)" };
      const r = await delegate.call(shape.service, shape.action, shape.token, shape.flags, shape.reason);
      return r.ok ? { ok: true, value: r.value } : { ok: false, reason: r.reason };
    },
    {
      act: (u): ActResult | null => {
        if (!u || typeof u !== "object") return null;
        const r = u as Record<string, unknown>;
        if (r.ok === true) return { ok: true, value: r.value };
        if (r.ok === false && typeof r.reason === "string") return { ok: false, reason: r.reason };
        return null;
      },
    },
  );
}

/** What the caller sees: the act-chain (who acted under whom) and the sub-agent's
 *  report. The delegated token is NOT here — it never leaves the composition. */
export interface DelegationReport {
  readonly exchanged: boolean;
  readonly actingUnder?: string; // e.g. "agent:scribe acting under agent:lyra"
  readonly exchangeReason?: string; // present iff the exchange was refused
  readonly action: ActResult;
}

/** lyra delegates a NARROWED token to a sub-agent, which performs one service action.
 *  The whole thing is a single seqC run — control down, data up, token hidden. */
export async function delegate(opts: {
  parent: Agent;
  delegate: Agent;
  subjectToken: string;
  narrowScope: string;
  exchangeReason: string;
  service: string;
  action: string;
  flags?: Record<string, string>;
  actionReason?: string;
}): Promise<DelegationReport> {
  const seq = seqC(exchangeLeaf(opts.parent), actLeaf(opts.delegate));
  const out = await seq.run(
    seq.step(
      {
        tag: "exchange",
        subjectToken: opts.subjectToken,
        subAgent: opts.delegate.id,
        scope: opts.narrowScope,
        reason: opts.exchangeReason,
      },
      // The dependent step: the delegate's token (control, flowing down) chooses the
      // action prompt. If the exchange refused, we pass an empty token and the act leaf
      // reports the refusal — no sum needed, the single fibre stays intact.
      (ex): ActShape => ({
        tag: "act",
        token: ex.ok ? ex.token : "",
        service: opts.service,
        action: opts.action,
        flags: opts.flags ?? {},
        reason: opts.actionReason,
      }),
    ),
    0,
  );

  const ex = out.first;
  return ex.ok
    ? { exchanged: true, actingUnder: ex.actChain, action: out.second }
    : { exchanged: false, exchangeReason: ex.reason, action: out.second };
}
