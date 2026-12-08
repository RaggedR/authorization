// mint.ts — the authorization server as a single-command CLI surface (gold-demo §2).
// The mint holds the Ed25519 PRIVATE key, the client registry, and the policy. It is
// invoked fresh per command; its state persists to mint-state.json, and it publishes
// two read-only artifacts services depend on — jwks.json (the public key) and
// revoked.json (the revocation list).
//
// Reads are free (no reason). The one mutation here, `token`, requires --reason and
// goes through mintGate before anything commits — the grant is the INTERSECTION of
// three ceilings, never more than asked. token-exchange (M5) and revoke (M7) land next
// to it later. Exit 0 on success, 1 on any refusal. JSON is the default output.

import { render, type Format } from "./format.ts";
import { fromClaim, toClaim } from "../token/scope.ts";
import { type Claims, isExpired, signToken, verifyToken } from "../token/jwt.ts";
import { demoKeypair, type KeyPair, publishJwks } from "../token/keypair.ts";
import { type Clock, type IdSource, realClock, realIds } from "../log/ids.ts";
import { fileShipLog, type ShipLogEntry } from "../log/shiplog.ts";
import { REGISTRY } from "../mint/registry.ts";
import { policy } from "../mint/policy.ts";
import { exchangeGate, type GateResult, type IssueEffect, mintGate } from "../mint/gates.ts";
import { applyEffect, latestJtiFor } from "../mint/mint.ts";
import { lookup } from "../mint/registry.ts";
import type { ClientRegistry, PolicyContext } from "../mint/types.ts";
import {
  loadMint,
  publishJwksFile,
  publishRevokedFile,
  saveMint,
} from "../mint/store.ts";

const DEFAULT_TTL_SECONDS = 900; // 15 minutes, per PLAN.md

// ── arg parsing (same shape as starship's con/dungeon) ────────────────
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

/** Epoch seconds from one clock read, so iat/exp come from the injected clock and a
 *  demo replay stamps identical times. One read per token (the clock advances). */
function nowSeconds(ts: string): number {
  return Math.floor(Date.parse(ts) / 1000);
}

export interface MintDeps {
  readonly ids: IdSource;
  readonly clock: Clock;
  readonly keypair: KeyPair;
  readonly registry: ClientRegistry;
  /** OPTIONAL numeric-caveat stamp: given the claims the gate produced, return a `cap` to
   *  bind into the token (macaroon-style — jwt.ts `cap`). Default undefined leaves every
   *  base-toy token byte-identical; the vcat tribunal subproject injects a per-member
   *  jurisdiction here. Applies to `token` and `token-exchange` alike (one signing path). */
  readonly capFor?: (claims: Claims) => number | undefined;
}

// ── dispatch ──────────────────────────────────────────────────────────
export async function run(argv: string[], deps: MintDeps): Promise<{ value: unknown }> {
  const { positional, flags } = parseArgs(argv);
  const statePath = str(flags, "state") ?? "mint-state.json";
  const jwksPath = str(flags, "jwks") ?? "jwks.json";
  const revokedPath = str(flags, "revoked") ?? "revoked.json";
  const shiplogPath = str(flags, "shiplog") ?? "audit-log.jsonl";
  const state = loadMint(statePath);

  // Commit an issue effect: record the jti, publish jwks, sign, append one audit-log
  // line (Layer 1, WHAT — the grant, with its clipping; never the reason), and hand the
  // token back. The correlation id (from --corr, or minted) joins this to the agent's
  // intent-log (Layer 2). Shared by `token` and `token-exchange`.
  const commitIssue = async (command: string, effect: IssueEffect) => {
    // Optional numeric caveat: stamp a `cap` into the claims before signing, if the
    // injected hook supplies one for these claims. Absent ⇒ claims (and the signed token)
    // are exactly the gate's output — the base toy's determinism contract is untouched.
    const cap = deps.capFor?.(effect.claims);
    const claims: Claims = cap !== undefined ? { ...effect.claims, cap } : effect.claims;
    const newState = applyEffect(state, effect);
    saveMint(statePath, newState);
    publishJwksFile(jwksPath, await publishJwks(deps.keypair));
    const token = await signToken(deps.keypair, claims);
    const correlationId = str(flags, "corr") ?? deps.ids.next();
    const effectLog: Record<string, unknown> = {
      sub: effect.claims.sub,
      aud: effect.claims.aud,
      scope: effect.claims.scope,
      jti: effect.claims.jti,
      clippedByRegistry: toClaim(effect.clipping.byRegistry),
      clippedByPolicy: toClaim(effect.clipping.byPolicy),
    };
    if (cap !== undefined) effectLog.cap = cap; // recorded only when present (byte-identity)
    const entry: ShipLogEntry = {
      id: deps.ids.next(),
      ts: deps.clock.now(),
      actor: "mint",
      command,
      effect: effectLog,
      correlation_id: correlationId,
    };
    fileShipLog(shiplogPath).append(entry);
    return {
      value: {
        token,
        claims,
        correlation_id: correlationId,
        clipping: {
          byRegistry: toClaim(effect.clipping.byRegistry),
          byPolicy: toClaim(effect.clipping.byPolicy),
        },
      },
    };
  };

  const [group, sub] = positional;

  switch (group) {
    // ── reads (free) ──
    case "registry": {
      // The provisioning ceilings — what each client could ever be granted.
      const clients = Object.values(deps.registry).map((c) => ({
        id: c.id,
        allowedScopes: toClaim(c.allowedScopes),
        audiences: toClaim(c.audiences),
      }));
      return { value: clients };
    }
    case "jwks": {
      // Publish (idempotent) and print the public verification key.
      const jwks = await publishJwks(deps.keypair);
      publishJwksFile(jwksPath, jwks);
      return { value: jwks };
    }
    case "issued":
      return { value: state.issued };
    case "revoked":
      return { value: state.revoked };

    // ── mutation: issue a token (reason required, gated) ──
    case "token": {
      reqReason(flags, "token");
      const clientId = str(flags, "client");
      const secret = str(flags, "secret");
      const aud = str(flags, "aud");
      if (!clientId) throw new Refusal("token needs --client <id>");
      if (!aud) throw new Refusal("token needs --aud <service>");

      // Authenticate the client-credentials grant (the gate assumes this is done).
      const client = lookup(deps.registry, clientId);
      if (!client) throw new Refusal(`unknown client: ${clientId}`);
      if (secret !== client.secret) throw new Refusal(`bad secret for ${clientId}`);

      const requested = fromClaim(str(flags, "scope") ?? "");
      const amountFlag = str(flags, "amount");
      const ts = deps.clock.now();
      const ctx: PolicyContext = {
        nowSeconds: nowSeconds(ts),
        amount: amountFlag !== undefined ? Number(amountFlag) : undefined,
      };
      const ttl = Number(str(flags, "ttl") ?? DEFAULT_TTL_SECONDS);
      const jti = str(flags, "jti") ?? deps.ids.next();

      const gate: GateResult<IssueEffect> = mintGate(
        client,
        policy,
        requested,
        aud,
        ctx,
        jti,
        ttl,
      );
      if (!gate.ok) throw new Refusal(gate.reason);
      return await commitIssue("token", gate.effect);
    }

    // ── mutation: attenuate a token for a sub-agent (delegation down) ──
    case "token-exchange": {
      reqReason(flags, "token-exchange");
      const subjectToken = str(flags, "subject-token");
      const subAgent = str(flags, "sub");
      if (!subjectToken) throw new Refusal("token-exchange needs --subject-token");
      if (!subAgent) throw new Refusal("token-exchange needs --sub <delegate-id>");

      // Verify the presented token is genuine, live, and not revoked — possession of a
      // valid token is the credential. Only then may it be attenuated.
      const verified = await verifyToken(deps.keypair.publicKey, subjectToken);
      if (!verified.ok) throw new Refusal(`subject token invalid: ${verified.reason}`);
      const ts = deps.clock.now();
      const now = nowSeconds(ts);
      if (isExpired(verified.claims, now)) throw new Refusal("subject token is expired");
      if (state.revoked.some((r) => r.jti === verified.claims.jti)) {
        throw new Refusal("subject token is revoked");
      }

      const requested = fromClaim(str(flags, "scope") ?? "");
      const ttl = Number(str(flags, "ttl") ?? DEFAULT_TTL_SECONDS);
      const jti = str(flags, "jti") ?? deps.ids.next();
      const gate = exchangeGate(verified.claims, subAgent, requested, jti, now, ttl);
      if (!gate.ok) throw new Refusal(gate.reason);
      return await commitIssue("token-exchange", gate.effect);
    }

    // ── mutation: revoke a token (the kill switch) ──
    case "revoke": {
      const reason = reqReason(flags, "revoke");
      // Target a jti directly, or a client's most recently issued live token.
      let jti = str(flags, "jti");
      if (!jti) {
        const client = str(flags, "client");
        if (!client) throw new Refusal("revoke needs --jti <id> or --client <id>");
        const found = latestJtiFor(state, client, nowSeconds(deps.clock.now()));
        if (!found) throw new Refusal(`no live token to revoke for ${client}`);
        jti = found;
      }
      const newState = applyEffect(state, { tag: "revoke", jti, reason });
      saveMint(statePath, newState);
      // Publish the updated revocation list so services see the kill on their next call.
      publishRevokedFile(revokedPath, newState);
      const correlationId = str(flags, "corr") ?? deps.ids.next();
      const entry: ShipLogEntry = {
        id: deps.ids.next(),
        ts: deps.clock.now(),
        actor: "mint",
        command: "revoke",
        effect: { jti },
        correlation_id: correlationId,
      };
      fileShipLog(shiplogPath).append(entry);
      return { value: { revoked: jti, correlation_id: correlationId } };
    }

    default:
      throw new Refusal(
        `unknown command: ${group ?? "(none)"}${sub ? " " + sub : ""}. ` +
          `try: registry | jwks | issued | revoked | token --client --aud --scope --reason | ` +
          `token-exchange --subject-token --sub --scope --reason | ` +
          `revoke --jti|--client --reason`,
      );
  }
}

async function main() {
  const { flags } = parseArgs(Deno.args);
  const format = (str(flags, "format") ?? "json") as Format;
  try {
    const deps: MintDeps = {
      ids: realIds(),
      clock: realClock(),
      keypair: await demoKeypair(), // toy: the committed demo key even on a "real" run
      registry: REGISTRY,
    };
    const { value } = await run(Deno.args, deps);
    console.log(render(value, format));
    Deno.exit(0);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`refused: ${msg}`);
    Deno.exit(1);
  }
}

if (import.meta.main) main();
