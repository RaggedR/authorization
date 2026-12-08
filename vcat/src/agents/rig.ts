// agents/rig.ts — wire the tribunal world in process with every seam seeded, mirroring
// @auth/agents/rig.ts. The reused mint (with vcat's registry + capFor) and the vcat
// tribunal service share one published jwks.json / revoked.json and write ONE audit log
// (Layer 1) and ONE intent log (Layer 2) — the substrate the agents, tests, and demo run
// on. The ids, clock, and signing key are fixed, so the same bytes twice (determinism §6).
//
// NEVER use this rig for a live-model run's audit: it stamps the demo key and fixed clock.
// A real run must carry real ids/clock (configure a real rig), or it writes a false audit.

import { run as runMint, type MintDeps } from "@auth/cli/mint.ts";
import { demoKeypair, realKeypair } from "@auth/token/keypair.ts";
import { type Clock, fixedClock, type IdSource, realClock, realIds, seededIds } from "@auth/log/ids.ts";
import { loadJwks, loadRevoked } from "@auth/services/store.ts";
import { fileIntentLog, type IntentLog } from "@auth/log/intentlog.ts";
import { fileShipLog, type ShipLog } from "@auth/log/shiplog.ts";
import { BASE_SECONDS, SERVICE_NOW } from "@auth/agents/rig.ts";
import { Agent } from "@auth/agents/client.ts";
import type { ConRun, HarnessCtx, Registry } from "@auth/agents/harness.ts";
import type { ServiceDeps } from "../cli/service.ts";
import { run as runService } from "../cli/service.ts";
import { capFor, VCAT_REGISTRY } from "../mint/registry.ts";

export { BASE_SECONDS, SERVICE_NOW };

export interface TribunalRig {
  readonly dir: string;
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

export interface RigOpts {
  /** Override the service clock's "now" (for the expiry case). Seeded runs only. */
  readonly serviceNow?: number;
  /** Live mode: branch ALL THREE seams together — real ids, real clock, a freshly
   *  generated key — so a live-model run writes a TRUE audit, never the demo key + fixed
   *  clock (which would be a false audit; the exact dishonesty reconciliation catches). */
  readonly live?: boolean;
}

/** Build a tribunal rig over `dir`. The mint reuses the authorization CLI unchanged; only
 *  the registry and the capFor hook are vcat's. Seeded by default (byte-identical replay);
 *  `live:true` swaps in real seams for a real-model run. */
export async function mkTribunalRig(
  dir: string,
  opts: RigOpts = {},
): Promise<TribunalRig> {
  const live = opts.live ?? false;
  Deno.mkdirSync(dir, { recursive: true });
  const statePath = `${dir}/mint-state.json`;
  const jwksPath = `${dir}/jwks.json`;
  const revokedPath = `${dir}/revoked.json`;
  const worldPath = `${dir}/tribunal-state.json`;
  const shiplogPath = `${dir}/audit-log.jsonl`; // unified Layer 1: grants AND orders
  const intentPath = `${dir}/intent-log.jsonl`;

  const mkIds = (seed: string): IdSource => (live ? realIds() : seededIds(seed));
  const serviceNow = opts.serviceNow ?? (live ? Math.floor(Date.now() / 1000) : SERVICE_NOW);

  const mintDeps: MintDeps = {
    ids: mkIds("mint"),
    clock: live ? realClock() : fixedClock(BASE_SECONDS * 1000),
    keypair: live ? await realKeypair("vcat-live") : await demoKeypair(),
    registry: VCAT_REGISTRY,
    capFor, // stamp each member's jurisdiction into its token
  };
  const mint: ConRun = (argv) =>
    runMint([
      ...argv,
      "--state", statePath,
      "--jwks", jwksPath,
      "--revoked", revokedPath,
      "--shiplog", shiplogPath,
    ], mintDeps);

  // The service rebuilds its context per call — reloading the published jwks and
  // revocation list — because those change as the mint runs. Fail closed if jwks is absent.
  const svcIds = mkIds("svc");
  const svcClock: Clock = live ? realClock() : fixedClock((BASE_SECONDS + 3) * 1000);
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
    ids: mkIds("harness"),
    clock: live ? realClock() : fixedClock(BASE_SECONDS * 1000),
    intentLog,
    sessionId: live ? "LIVE" : "DEMO",
  };

  return {
    dir,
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

/** Read both logs FRESH from disk — for reconciliation, the demo, and tests. A cached
 *  ship-log reader would miss appends written by the mint's and service's own per-call
 *  log instances; reconciliation must always read the files as they stand now. */
export function readLogs(rig: TribunalRig): { shipLog: ShipLog; intentLog: IntentLog } {
  return { shipLog: fileShipLog(rig.shiplogPath), intentLog: fileIntentLog(rig.intentPath) };
}

/** Build an Agent over the rig with a harness registry (the CLI-command allowlist — the
 *  harness-level permission, enforced by absence). `allowed` is the set of tools this
 *  agent may even attempt: a Member gets "tribunal issue"; a Registrar deliberately does
 *  not, so it cannot issue an order whatever its LLM proposes. */
export function agentFor(
  rig: TribunalRig,
  id: string,
  secret: string,
  allowed: readonly string[],
): Agent {
  const registry: Registry = { agentId: id, allowed: new Set(allowed) };
  return new Agent({
    id,
    secret,
    mint: rig.mint,
    service: rig.service,
    ctx: rig.ctx,
    registry,
  });
}
