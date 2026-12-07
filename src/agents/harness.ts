// harness.ts — the agent's harness: the layer that logs WHY and enforces the two hard
// boundaries that the token/scope model does NOT cover (ref: starship bridge/harness.ts).
//
//   Registry = permission, a SECOND mechanism. The token/scope model decides what a
//     token permits; the registry decides which CLI commands an agent's harness may
//     even invoke — enforced by absence, no generic escape hatch. Defence in depth: an
//     agent cannot try `ledger transfer` if the tool is not in its registry, token or
//     not. It also makes the permission visible in the log.
//
//   Reason required. A mutating call with an empty reason is refused BEFORE the CLI
//     runs, and the refusal is recorded — "proposed but blocked for want of a reason".
//
// Write-ahead: append `attempted` before the CLI runs, an outcome record after, both
// sharing one call_id. The correlation id is minted here and handed to the CLI via
// --corr, joining Layer 2 (this intent-log) to Layer 1 (the CLI's audit log).

import type { Clock, IdSource } from "../log/ids.ts";
import type { IntentLog, IntentRecord } from "../log/intentlog.ts";

/** A mint/service CLI runner, pre-bound with its deps. Async because issuing a token
 *  signs (crypto) and verifying a subject token does too. */
export type ConRun = (argv: string[]) => Promise<{ value: unknown }>;

export interface HarnessCtx {
  readonly ids: IdSource;
  readonly clock: Clock;
  readonly intentLog: IntentLog;
  readonly sessionId: string;
}

/** An agent's identity and registry. The allowlist IS the harness-level permission. */
export interface Registry {
  readonly agentId: string;
  readonly allowed: ReadonlySet<string>; // CLI commands this agent may invoke
}

export type MutationOutcome =
  | { readonly ok: true; readonly correlationId: string; readonly result: unknown }
  | { readonly ok: false; readonly reason: string };

/** Log a read: one record, mutates:false, no reason, no correlation. */
export function logRead(
  ctx: HarnessCtx,
  agentId: string,
  tool: string,
  args: Record<string, unknown>,
): void {
  ctx.intentLog.append({
    call_id: ctx.ids.next(),
    ts: ctx.clock.now(),
    agent_id: agentId,
    session_id: ctx.sessionId,
    tool,
    args,
    reason: "",
    mutates: false,
    status: "ok",
    correlation_id: "",
  });
}

/** Read through the CLI: checks the allowlist, logs a read record, runs. */
export async function conRead(
  ctx: HarnessCtx,
  reg: Registry,
  run: ConRun,
  tool: string,
  argv: string[],
  args: Record<string, unknown>,
): Promise<MutationOutcome> {
  if (!reg.allowed.has(tool)) {
    logRead(ctx, reg.agentId, `${tool} (DENIED by registry)`, args);
    return { ok: false, reason: `${tool} is not in ${reg.agentId}'s registry` };
  }
  logRead(ctx, reg.agentId, tool, args);
  try {
    const { value } = await run(argv);
    return { ok: true, correlationId: "", result: value };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : String(err) };
  }
}

/** Run a mutating CLI command through the full gate: registry, reason, write-ahead
 *  intent, the CLI call with --corr, outcome record. Never throws for a refusal. */
export async function runMutation(
  ctx: HarnessCtx,
  reg: Registry,
  run: ConRun,
  tool: string,
  argv: string[],
  args: Record<string, unknown>,
  reason: string,
): Promise<MutationOutcome> {
  const base = (status: IntentRecord["status"], extra: Partial<IntentRecord>): IntentRecord => ({
    call_id: extra.call_id ?? ctx.ids.next(),
    ts: ctx.clock.now(),
    agent_id: reg.agentId,
    session_id: ctx.sessionId,
    tool,
    args,
    reason,
    mutates: true,
    status,
    correlation_id: extra.correlation_id ?? "",
    ...extra,
  });

  if (!reg.allowed.has(tool)) {
    ctx.intentLog.append(base("refused", {}));
    return { ok: false, reason: `${tool} is not in ${reg.agentId}'s registry` };
  }
  if (!reason || reason.trim() === "") {
    ctx.intentLog.append(base("refused", {}));
    return { ok: false, reason: `${tool} requires a non-empty reason` };
  }

  const callId = ctx.ids.next();
  const correlationId = ctx.ids.next();
  ctx.intentLog.append(base("attempted", { call_id: callId, correlation_id: correlationId }));

  const fullArgv = [...argv, "--reason", reason, "--corr", correlationId];
  try {
    const { value } = await run(fullArgv);
    ctx.intentLog.append(base("ok", { call_id: callId, correlation_id: correlationId, exit_code: 0 }));
    return { ok: true, correlationId, result: value };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    ctx.intentLog.append(base("refused", { call_id: callId, correlation_id: correlationId, exit_code: 1 }));
    return { ok: false, reason: msg };
  }
}
