// registry.ts — the static client registry. This is the PROVISIONING CEILING, the
// hard floor of the three meets: a scope not listed for a client is unreachable, full
// stop, no matter what the client asks for or what policy would otherwise permit.
//
// The registry IS the permission grant, enforced by absence (gold-demo §2.4): lyra is
// a mail-and-calendar agent and simply has no ledger scope to be granted. The auditor
// (an auditing agent) is read-only across the board. This is the "mint, not a genie":
// the mint can only ever hand out the intersection of what was requested with what is
// written here.

import { scopeSet } from "../token/scope.ts";
import type { Client, ClientRegistry } from "./types.ts";

const client = (
  id: string,
  secret: string,
  allowed: string[],
  audiences: string[],
): Client => ({
  id,
  secret,
  allowedScopes: scopeSet(allowed),
  audiences: scopeSet(audiences),
});

/** The toy registry. Three services exist — mail, calendar, ledger — and three
 *  clients with deliberately different ceilings so scoping obviously matters:
 *
 *   lyra    — a mail & calendar agent. NO ledger scope at all (scenario 2's ceiling).
 *   auditor — read-only everywhere. Can look, can never change anything.
 *   teller  — the one client provisioned to move money, and even then only within
 *             a policy limit (the dynamic rule, M4).
 */
export const REGISTRY: ClientRegistry = {
  "agent:lyra": client(
    "agent:lyra",
    "lyra-secret",
    ["mail.read", "mail.send", "calendar.read", "calendar.write"],
    ["mail", "calendar"],
  ),
  "agent:auditor": client(
    "agent:auditor",
    "auditor-secret",
    ["mail.read", "calendar.read", "ledger.read"],
    ["mail", "calendar", "ledger"],
  ),
  "agent:teller": client(
    "agent:teller",
    "teller-secret",
    ["ledger.read", "ledger.transfer"],
    ["ledger"],
  ),
};

/** Look up a client, or null if unregistered (an unknown client is refused a token). */
export function lookup(registry: ClientRegistry, id: string): Client | null {
  return registry[id] ?? null;
}
