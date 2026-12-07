// client.ts — a reusable in-process agent: a client that logs in to the mint for a
// scoped token, then spends it at a service. Every call goes through the agent's
// HARNESS (harness.ts), which enforces the registry allowlist and the reason-gate, and
// writes the intent-log (Layer 2, WHY) with a correlation id the CLI echoes into its
// audit log (Layer 1, WHAT). The mint and service runners are injected, so an agent is
// deterministic and never knows whether it talks to an in-memory rig or a real CLI.
//
// Every method returns a RESULT, not a throw: a refusal (the mint declining a scope, a
// service 403, the registry or reason-gate blocking a call) is a position the agent
// reads and reasons about — the gold-demo discipline carried up to the client.

import {
  type ConRun,
  conRead,
  type HarnessCtx,
  type Registry,
  runMutation,
} from "./harness.ts";
import type { Claims } from "../token/jwt.ts";

export type Result<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly reason: string };

export interface Grant {
  readonly token: string;
  readonly claims: Claims;
  readonly correlation_id: string;
  readonly clipping: { readonly byRegistry: string; readonly byPolicy: string };
}

export interface AgentConfig {
  readonly id: string;
  readonly secret: string;
  readonly mint: ConRun;
  readonly service: ConRun;
  readonly ctx: HarnessCtx;
  readonly registry: Registry;
}

/** The service actions that only READ — everything else mutates and needs a reason. */
const READ_ACTIONS = new Set(["read"]);

function flagsToArgv(flags: Record<string, string>): string[] {
  const argv: string[] = [];
  for (const [k, v] of Object.entries(flags)) argv.push(`--${k}`, v);
  return argv;
}

export class Agent {
  constructor(private readonly cfg: AgentConfig) {}

  get id(): string {
    return this.cfg.id;
  }

  /** Request a scoped token from the mint (a mutation: it commits a grant). A good
   *  agent asks only for what the task needs; the mint clips anything beyond its
   *  ceilings. */
  async getToken(opts: {
    aud: string;
    scope: string;
    reason: string;
    amount?: number;
    ttl?: number;
  }): Promise<Result<Grant>> {
    const argv = [
      "token",
      "--client", this.cfg.id,
      "--secret", this.cfg.secret,
      "--aud", opts.aud,
      "--scope", opts.scope,
    ];
    if (opts.amount !== undefined) argv.push("--amount", String(opts.amount));
    if (opts.ttl !== undefined) argv.push("--ttl", String(opts.ttl));
    const out = await runMutation(
      this.cfg.ctx,
      this.cfg.registry,
      this.cfg.mint,
      "token",
      argv,
      { aud: opts.aud, scope: opts.scope },
      opts.reason,
    );
    return out.ok ? { ok: true, value: out.result as Grant } : { ok: false, reason: out.reason };
  }

  /** Attenuate a token held by this agent down to a narrower one for a sub-agent. The
   *  mint enforces requested ⊆ this token's scope; a superset is refused. */
  async exchange(opts: {
    subjectToken: string;
    sub: string;
    scope: string;
    reason: string;
  }): Promise<Result<Grant>> {
    const argv = [
      "token-exchange",
      "--subject-token", opts.subjectToken,
      "--sub", opts.sub,
      "--scope", opts.scope,
    ];
    const out = await runMutation(
      this.cfg.ctx,
      this.cfg.registry,
      this.cfg.mint,
      "token-exchange",
      argv,
      { sub: opts.sub, scope: opts.scope },
      opts.reason,
    );
    return out.ok ? { ok: true, value: out.result as Grant } : { ok: false, reason: out.reason };
  }

  /** Revoke a token (the kill switch). A privileged mutation — and like every mutation
   *  it carries a reason into the intent-log, so "who killed this token, and why" is
   *  never invisible. Target a jti directly, or a client's most recent live token. */
  async revoke(opts: { jti?: string; client?: string; reason: string }): Promise<Result<unknown>> {
    const argv = ["revoke"];
    if (opts.jti) argv.push("--jti", opts.jti);
    if (opts.client) argv.push("--client", opts.client);
    const out = await runMutation(
      this.cfg.ctx,
      this.cfg.registry,
      this.cfg.mint,
      "revoke",
      argv,
      { jti: opts.jti, client: opts.client },
      opts.reason,
    );
    return out.ok ? { ok: true, value: out.result } : { ok: false, reason: out.reason };
  }

  /** Call a service with a token. A read needs the token but no reason; a mutation
   *  needs both. The harness routes each kind to the right logging path. */
  async call(
    service: string,
    action: string,
    token: string,
    flags: Record<string, string> = {},
    reason?: string,
  ): Promise<Result<unknown>> {
    const tool = `${service} ${action}`;
    const argv = [service, action, "--token", token, ...flagsToArgv(flags)];
    const out = READ_ACTIONS.has(action)
      ? await conRead(this.cfg.ctx, this.cfg.registry, this.cfg.service, tool, argv, flags)
      : await runMutation(
        this.cfg.ctx,
        this.cfg.registry,
        this.cfg.service,
        tool,
        argv,
        flags,
        reason ?? "",
      );
    return out.ok ? { ok: true, value: out.result } : { ok: false, reason: out.reason };
  }
}
