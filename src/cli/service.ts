// service.ts — the resource services as one CLI surface, SEPARATE from the mint. Each
// service holds only the mint's published public key and revocation list; it verifies
// every token offline (services/gates.ts) and never calls the mint. M3 wires `mail`;
// M4 adds `calendar` and `ledger`.
//
// Unlike a classic gold CLI, NO command here is free of authorization: you cannot even
// read mail without a token carrying mail.read — that is the domain's whole point. The
// gold "reads are free, mutations need a reason" split still holds on top: a read needs
// a valid token but no reason; a mutation needs a valid token AND a non-empty reason.
// Exit 0 = allowed (a 200), exit 1 = refused (a 403, or a malformed request).

import { render, type Format } from "./format.ts";
import { type Clock, type IdSource, realClock, realIds } from "../log/ids.ts";
import { authorize, type ServiceContext } from "../services/gates.ts";
import {
  applyEffect,
  type CalEvent,
  type Message,
  type ServiceEffect,
  transferGate,
} from "../services/world.ts";
import { loadJwks, loadRevoked, loadWorld, saveWorld } from "../services/store.ts";
import { fileShipLog, type ShipLogEntry } from "../log/shiplog.ts";

// ── arg parsing (same shape as the mint CLI) ──────────────────────────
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
  readonly ctx: ServiceContext; // jwks + nowSeconds placeholder + revoked set
}

// ── dispatch ──────────────────────────────────────────────────────────
export async function run(argv: string[], deps: ServiceDeps): Promise<{ value: unknown }> {
  const { positional, flags } = parseArgs(argv);
  const worldPath = str(flags, "world") ?? "service-state.json";
  const shiplogPath = str(flags, "shiplog") ?? "audit-log.jsonl";
  const world = loadWorld(worldPath);
  const token = str(flags, "token");

  const [service, action] = positional;

  // Commit a service mutation: apply, then append one audit-log line (Layer 1, WHAT),
  // joined to the agent's intent-log (Layer 2) by correlation id. The reason is NOT
  // written here — it lives in Layer 2. Returns the correlation id for the response.
  const commit = (command: string, effect: ServiceEffect): string => {
    saveWorld(worldPath, applyEffect(world, effect));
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

  /** Authorize the token for `requiredScope` on `service`, or refuse with the 403. The
   *  check is fully offline — the service never contacts the mint. */
  const mustAuthorize = async (requiredScope: string) => {
    if (!token) throw new Refusal(`${service} ${action} needs --token`);
    const decision = await authorize(service, requiredScope, token, deps.ctx);
    if (!decision.ok) throw new Refusal(`${decision.status} ${decision.reason}`);
    return decision.claims;
  };

  switch (service) {
    case "mail": {
      switch (action) {
        case "read": {
          // A read: valid token with mail.read, but no reason required.
          const claims = await mustAuthorize("mail.read");
          return { value: { status: 200, as: claims.sub, inbox: world.mail.inbox } };
        }
        case "send": {
          // A mutation: token with mail.send AND a reason.
          const claims = await mustAuthorize("mail.send");
          const reason = reqReason(flags, "mail send");
          const to = str(flags, "to");
          const subject = str(flags, "subject") ?? "";
          const body = str(flags, "body") ?? "";
          if (!to) throw new Refusal("mail send needs --to");
          const message: Message = {
            id: deps.ids.next(),
            from: claims.sub,
            to,
            subject,
            body,
          };
          void reason; // the reason lives in Layer 2 (the intent-log), not here
          const corr = commit("mail send", { tag: "mail.send", message });
          return { value: { status: 200, sent: message, correlation_id: corr } };
        }
        default:
          throw new Refusal(`unknown mail action: ${action ?? "(none)"} (try: read | send)`);
      }
    }

    case "calendar": {
      switch (action) {
        case "read": {
          await mustAuthorize("calendar.read");
          return { value: { status: 200, events: world.calendar.events } };
        }
        case "write": {
          await mustAuthorize("calendar.write");
          reqReason(flags, "calendar write");
          const title = str(flags, "title");
          const when = str(flags, "when");
          if (!title || !when) throw new Refusal("calendar write needs --title and --when");
          const event: CalEvent = { id: deps.ids.next(), title, when };
          const corr = commit("calendar write", { tag: "calendar.write", event });
          return { value: { status: 200, added: event, correlation_id: corr } };
        }
        default:
          throw new Refusal(`unknown calendar action: ${action ?? "(none)"} (try: read | write)`);
      }
    }

    case "ledger": {
      switch (action) {
        case "read": {
          await mustAuthorize("ledger.read");
          return { value: { status: 200, balances: world.ledger.balances } };
        }
        case "transfer": {
          // Authorization first: does the token carry ledger.transfer at all?
          const claims = await mustAuthorize("ledger.transfer");
          reqReason(flags, "ledger transfer");
          const from = str(flags, "from") ?? claims.sub;
          const to = str(flags, "to");
          const amount = Number(str(flags, "amount") ?? "NaN");
          if (!to) throw new Refusal("ledger transfer needs --to");
          // Domain gate: authority is not feasibility — the money must be there.
          const gate = transferGate(world.ledger, deps.ids.next(), from, to, amount);
          if (!gate.ok) throw new Refusal(gate.reason);
          const corr = commit("ledger transfer", gate.effect);
          return { value: { status: 200, transferred: gate.effect.transfer, correlation_id: corr } };
        }
        default:
          throw new Refusal(`unknown ledger action: ${action ?? "(none)"} (try: read | transfer)`);
      }
    }

    default:
      throw new Refusal(
        `unknown service: ${service ?? "(none)"} (try: mail | calendar | ledger)`,
      );
  }
}

async function main() {
  const { flags } = parseArgs(Deno.args);
  const format = (str(flags, "format") ?? "json") as Format;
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
    console.log(render(value, format));
    Deno.exit(0);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`refused: ${msg}`);
    Deno.exit(1);
  }
}

if (import.meta.main) main();
