// cli/service.ts — the tribunal resource service as one CLI surface, SEPARATE from the
// mint, exactly as @auth/cli/service.ts is. It holds only the mint's published public key
// (jwks.json) and revocation list; it verifies every token OFFLINE via the authorization
// toy's own `authorize` (@auth/services/gates.ts) and never calls the mint. A token
// crosses as an opaque string — the signature is the real boundary.
//
// SIMULATION ONLY. Orders recorded here are synthetic (policy/residential-tenancies.md).
//
// Two actions, same gold split as the parent:
//   order read   — needs a token carrying `order.read`, but no reason.
//   order issue  — needs a token carrying `order.issue` AND a non-empty --reason, and
//                  (milestone 3) the requested amount must be within the token's cap.
// Exit 0 = allowed (a 200), exit 1 = refused (a 403, or a malformed request).

import { type Clock, type IdSource, realClock, realIds } from "@auth/log/ids.ts";
import { authorize, type ServiceContext } from "@auth/services/gates.ts";
import { fileShipLog, type ShipLogEntry } from "@auth/log/shiplog.ts";
import { loadJwks, loadRevoked } from "@auth/services/store.ts";
import { render } from "@auth/cli/format.ts";
import { applyEffect, orderGate, reviewGate, type TribunalEffect } from "../tribunal/world.ts";
import { loadTribunal, saveTribunal } from "../tribunal/store.ts";
import { MATTERS } from "../matters.ts";
import type { LineItem } from "../types.ts";

/** The one service this CLI serves. A token minted for any other audience is refused. */
export const TRIBUNAL = "tribunal";

/** The matters on file — the tribunal's authoritative registry. An order may only decide a
 *  matter in here; the service trusts this record, never the agent's `--matter` string. */
const VALID_MATTER_IDS: ReadonlySet<string> = new Set(MATTERS.map((m) => m.id));

/** Parse the agent-supplied `--lineitems` JSON (the Member's arithmetic). Absent → []. A
 *  present value that is not an array of {label, delta} is a refusal — the request is
 *  malformed, and the service forgives nothing at its boundary either. */
function parseLineItems(raw: string | undefined): LineItem[] {
  if (raw === undefined) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Refusal("--lineitems is not valid JSON");
  }
  if (!Array.isArray(parsed)) throw new Refusal("--lineitems must be a JSON array");
  return parsed.map((el, i) => {
    const o = el as Record<string, unknown>;
    if (typeof o?.label !== "string" || typeof o?.delta !== "number" || !Number.isFinite(o.delta)) {
      throw new Refusal(`--lineitems[${i}] must be {label: string, delta: number}`);
    }
    return { label: o.label, delta: o.delta };
  });
}

// ── arg parsing (same shape as the authorization CLIs) ────────────────
type Parsed = { positional: string[]; flags: Record<string, string | boolean> };

function parseArgs(argv: string[]): Parsed {
  const positional: string[] = [];
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq !== -1) {
        flags[a.slice(2, eq)] = a.slice(eq + 1);
      } else {
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith("--")) {
          flags[a.slice(2)] = next;
          i++;
        } else {
          flags[a.slice(2)] = true;
        }
      }
    } else {
      positional.push(a);
    }
  }
  return { positional, flags };
}

class Refusal extends Error {}

function str(flags: Parsed["flags"], key: string): string | undefined {
  const v = flags[key];
  return typeof v === "string" ? v : undefined;
}

function reqReason(flags: Parsed["flags"], command: string): string {
  const reason = str(flags, "reason");
  if (!reason || reason.trim() === "") {
    throw new Refusal(`${command} requires a non-empty --reason`);
  }
  return reason;
}

export interface ServiceDeps {
  readonly ids: IdSource;
  readonly clock: Clock;
  readonly ctx: ServiceContext;
}

// ── dispatch ──────────────────────────────────────────────────────────
export async function run(argv: string[], deps: ServiceDeps): Promise<{ value: unknown }> {
  const { positional, flags } = parseArgs(argv);
  const worldPath = str(flags, "world") ?? "tribunal-state.json";
  const shiplogPath = str(flags, "shiplog") ?? "order-log.jsonl";
  const state = loadTribunal(worldPath);
  const token = str(flags, "token");

  const [service, action] = positional;
  if (service !== TRIBUNAL) {
    throw new Refusal(`unknown service: ${service ?? "(none)"} (this CLI serves: ${TRIBUNAL})`);
  }

  // Commit an order: apply, then append one audit-log line (Layer 1, WHAT), joined to the
  // agent's intent-log (Layer 2, WHY) by correlation id. The reason is NOT written here.
  const commit = (command: string, effect: TribunalEffect): string => {
    saveTribunal(worldPath, applyEffect(state, effect));
    const correlationId = str(flags, "corr") ?? deps.ids.next();
    const entry: ShipLogEntry = {
      id: deps.ids.next(),
      ts: deps.clock.now(),
      actor: service,
      command,
      effect,
      correlation_id: correlationId,
    };
    fileShipLog(shiplogPath).append(entry);
    return correlationId;
  };

  /** Authorize the token for `requiredScope` on tribunal, or refuse with the 403.
   *  Fully offline — the service never contacts the mint. Returns the claims as proof. */
  const mustAuthorize = async (requiredScope: string) => {
    if (!token) throw new Refusal(`${service} ${action} needs --token`);
    const decision = await authorize(service, requiredScope, token, deps.ctx);
    if (!decision.ok) throw new Refusal(`${decision.status} ${decision.reason}`);
    return decision.claims;
  };

  switch (action) {
    case "read": {
      // A read: a valid token carrying order.read, but no reason required.
      const claims = await mustAuthorize("order.read");
      return {
        value: { status: 200, as: claims.sub, orders: state.orders, reviews: state.reviews },
      };
    }
    case "issue": {
      // A mutation: a token carrying order.issue AND a reason.
      const claims = await mustAuthorize("order.issue");
      const reason = reqReason(flags, "tribunal issue");
      void reason; // the reason lives in Layer 2 (the intent-log), never here
      const matterId = str(flags, "matter");
      const outcome = str(flags, "outcome");
      const description = str(flags, "description") ?? str(flags, "desc") ?? "";
      const amount = Number(str(flags, "amount") ?? "NaN");
      if (!matterId) throw new Refusal("tribunal issue needs --matter");
      if (!outcome) throw new Refusal("tribunal issue needs --outcome");

      // THE HEADLINE (milestone 3): the token's numeric cap bounds the order amount, and
      // it is checked HERE — at the authorization layer, before the domain gate — so a
      // Member jailbroken into an absurd order is refused by the TOKEN, not by its own
      // judgment. The LLM proposes; the authorization server disposes.
      //
      // Fail-closed: an order.issue token with no cap declares no monetary jurisdiction,
      // so it may issue nothing. Absence of a bound is refusal, never unlimited authority.
      const cap = claims.cap;
      if (typeof cap !== "number") {
        throw new Refusal(
          `403 token for ${claims.sub} carries order.issue but no monetary cap — ` +
            `it declares no jurisdiction, so it may issue no order`,
        );
      }
      if (Number.isFinite(amount) && amount > cap) {
        throw new Refusal(
          `403 order amount ${amount} exceeds the token cap ${cap} — ` +
            `refused by the token, not by the member`,
        );
      }

      // Domain gate: authority is not well-formedness — the order must also be coherent.
      // The matter must be on file (referential), the amount must equal the Member's own
      // line-item sum (arithmetic), and the date is stamped by the service clock — never the
      // agent — the same determinism seam the audit timestamp uses.
      const gate = orderGate(VALID_MATTER_IDS, {
        id: deps.ids.next(),
        matterId,
        member: claims.sub,
        outcome,
        amount,
        lineItems: parseLineItems(str(flags, "lineitems")),
        date: deps.clock.now(),
        description,
      });
      if (!gate.ok) throw new Refusal(gate.reason);
      const corr = commit("tribunal issue", gate.effect);
      return { value: { status: 200, issued: gate.effect.order, correlation_id: corr } };
    }
    case "review": {
      // A mutation on a DISJOINT scope: a token carrying `review` (never order.issue) AND
      // a reason. This is what makes separation of duties mechanical — a Member's token
      // has no `review`, a Reviewer's has no `order.issue`.
      const claims = await mustAuthorize("review");
      const reason = reqReason(flags, "tribunal review");
      void reason; // the reviewer's reasoning lives in Layer 2, not here
      const orderId = str(flags, "order");
      const verdict = str(flags, "verdict");
      if (!orderId) throw new Refusal("tribunal review needs --order");
      if (!verdict) throw new Refusal("tribunal review needs --verdict");
      const gate = reviewGate(state.orders, deps.ids.next(), orderId, claims.sub, verdict);
      if (!gate.ok) throw new Refusal(gate.reason);
      const corr = commit("tribunal review", gate.effect);
      return { value: { status: 200, recorded: gate.effect.review, correlation_id: corr } };
    }
    default:
      throw new Refusal(
        `unknown tribunal action: ${action ?? "(none)"} (try: read | issue | review)`,
      );
  }
}

async function main() {
  const { flags } = parseArgs(Deno.args);
  const format = str(flags, "format") ?? "json";
  const jwksPath = str(flags, "jwks") ?? "jwks.json";
  const revokedPath = str(flags, "revoked") ?? "revoked.json";
  try {
    const clock = realClock();
    const ctx: ServiceContext = {
      jwks: loadJwks(jwksPath),
      nowSeconds: Math.floor(Date.parse(clock.now()) / 1000),
      revoked: loadRevoked(revokedPath),
    };
    const { value } = await run(Deno.args, { ids: realIds(), clock, ctx });
    console.log(render(value, format as Parameters<typeof render>[1]));
    Deno.exit(0);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`refused: ${msg}`);
    Deno.exit(1);
  }
}

if (import.meta.main) main();
