// lyra.ts — the named agents, each an Agent bound to a rig's mint/service runners AND
// its own harness registry. Agents differ in two independent ways:
//
//   • their CREDENTIALS and what the mint's registry provisions them (the token/scope
//     layer — decided in mint/registry.ts, not here); and
//   • their HARNESS REGISTRY, the allowlist of CLI commands their harness may invoke
//     at all (the gold-demo layer — a second mechanism, enforced by absence).
//
// The two are deliberately independent, so the demo can show them disagree: scribe's
// registry ALLOWS `mail send`, but its delegated token lacks mail.send, so the attempt
// is made and the service 403s. Registry says "you may try"; the token says "denied".

import { Agent } from "./client.ts";
import type { Registry } from "./harness.ts";
import type { Rig } from "./rig.ts";

function reg(agentId: string, allowed: string[]): Registry {
  return { agentId, allowed: new Set(allowed) };
}

function mk(rig: Rig, id: string, secret: string, allowed: string[]): Agent {
  return new Agent({
    id,
    secret,
    mint: rig.mint,
    service: rig.service,
    ctx: rig.ctx,
    registry: reg(id, allowed),
  });
}

/** lyra — acts for a user; mail and calendar, never the ledger. May delegate. */
export function lyra(rig: Rig): Agent {
  return mk(rig, "agent:lyra", "lyra-secret", [
    "token",
    "token-exchange",
    "mail read",
    "mail send",
    "calendar read",
    "calendar write",
  ]);
}

/** teller — the money-mover; ledger only, transfers within the policy limit. */
export function teller(rig: Rig): Agent {
  return mk(rig, "agent:teller", "teller-secret", ["token", "ledger read", "ledger transfer"]);
}

/** auditor — read-only everywhere; can look, can never change a thing. */
export function auditor(rig: Rig): Agent {
  return mk(rig, "agent:auditor", "auditor-secret", [
    "token",
    "mail read",
    "calendar read",
    "ledger read",
  ]);
}

/** scribe — a SUB-agent. Not in the mint's registry, holds no secret: it never logs in
 *  directly. Its harness registry lets it TRY mail actions, but its only authority is a
 *  token lyra attenuates down to it. (It can try `mail send`; its token forbids it.) */
export function scribe(rig: Rig): Agent {
  return mk(rig, "agent:scribe", "", ["mail read", "mail send", "calendar read"]);
}

/** operator — the human (or privileged service) that pulls the kill switch. Its one
 *  power is `revoke`, and the harness makes it log a reason like anyone else. */
export function operator(rig: Rig): Agent {
  return mk(rig, "operator", "", ["revoke"]);
}
