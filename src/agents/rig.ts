// rig.ts — wire a whole world in process with every seam seeded: a mint runner and a
// service runner bound over one directory, sharing the mint's published jwks.json and
// revoked.json, and writing ONE audit log (Layer 1) and ONE intent log (Layer 2). This
// is the deterministic substrate the agents, the tests, and the demo all run on
// (gold-demo demo.ts `rig`). The same bytes twice: the ids, the clock, and even the
// signing key are fixed (keypair.ts: Ed25519 is nonce-free).

import { run as runMint, type MintDeps } from "../cli/mint.ts";
import { run as runService, type ServiceDeps } from "../cli/service.ts";
import { demoKeypair } from "../token/keypair.ts";
import { fixedClock, seededIds } from "../log/ids.ts";
import { REGISTRY } from "../mint/registry.ts";
import { loadJwks, loadRevoked } from "../services/store.ts";
import { fileIntentLog, type IntentLog } from "../log/intentlog.ts";
import type { ConRun, HarnessCtx } from "./harness.ts";

/** The fixed demo epoch. The mint's clock starts here; the service's "now" sits a few
 *  seconds later, inside a normal 900s token but past a deliberately short-lived one. */
export const BASE_SECONDS = 1_760_000_000;
export const SERVICE_NOW = BASE_SECONDS + 10;

export interface Rig {
  readonly dir: string;
  readonly statePath: string;
  readonly jwksPath: string;
  readonly revokedPath: string;
  readonly worldPath: string;
  readonly shiplogPath: string;
  readonly intentPath: string;
  readonly intentLog: IntentLog;
  readonly ctx: HarnessCtx;
  readonly mint: ConRun;
  readonly service: ConRun;
}

/** Build a rig over `dir`. `serviceNow` overrides the service clock for the expiry
 *  scenario (a later "now" makes a short-lived token read as expired). */
export async function mkRig(dir: string, serviceNow: number = SERVICE_NOW): Promise<Rig> {
  Deno.mkdirSync(dir, { recursive: true });
  const statePath = `${dir}/mint-state.json`;
  const jwksPath = `${dir}/jwks.json`;
  const revokedPath = `${dir}/revoked.json`;
  const worldPath = `${dir}/service-state.json`;
  const shiplogPath = `${dir}/audit-log.jsonl`;
  const intentPath = `${dir}/intent-log.jsonl`;

  const mintDeps: MintDeps = {
    ids: seededIds("mint"),
    clock: fixedClock(BASE_SECONDS * 1000),
    keypair: await demoKeypair(),
    registry: REGISTRY,
  };
  const mint: ConRun = (argv) =>
    runMint([
      ...argv,
      "--state", statePath,
      "--jwks", jwksPath,
      "--revoked", revokedPath,
      "--shiplog", shiplogPath,
    ], mintDeps);

  // The service rebuilds its context PER CALL — reloading the published jwks and
  // revocation list from disk — because those artifacts change as the mint runs (a
  // token published jwks.json; a revoke rewrote revoked.json). Fail closed if jwks.json
  // is not there yet.
  const svcIds = seededIds("svc");
  // Start the service's log clock a few seconds after the mint's, so audit-log
  // timestamps read in causal order (a grant before the access it authorised). This is
  // cosmetic — entries are append-ordered and joined by correlation id regardless.
  const svcClock = fixedClock((BASE_SECONDS + 3) * 1000);
  const service: ConRun = (argv) => {
    const deps: ServiceDeps = {
      ids: svcIds,
      clock: svcClock,
      ctx: {
        jwks: loadJwks(jwksPath),
        nowSeconds: serviceNow,
        revoked: loadRevoked(revokedPath),
      },
    };
    return runService([...argv, "--world", worldPath, "--shiplog", shiplogPath], deps);
  };

  const intentLog = fileIntentLog(intentPath);
  const ctx: HarnessCtx = {
    ids: seededIds("harness"),
    clock: fixedClock(BASE_SECONDS * 1000),
    intentLog,
    sessionId: "DEMO",
  };

  return {
    dir,
    statePath,
    jwksPath,
    revokedPath,
    worldPath,
    shiplogPath,
    intentPath,
    intentLog,
    ctx,
    mint,
    service,
  };
}
