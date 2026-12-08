// llm/client.ts — the model seam. Gold-demo house style (§4): the agent's "intelligence"
// sits behind ONE neutral interface, so the system runs deterministically on a scripted
// leaf AND, unchanged, on a real model. The boundary speaks plain chat messages and raw
// text — no model SDK leaks past it — so swapping qwen for a frontier Reviewer is a config
// line, not a refactor (the research angle: cross-model review needs a different model).
//
// SIMULATION ONLY: whatever model sits behind this, its output is a synthetic tribunal
// decision for research, never real legal advice.

export type Role = "system" | "user" | "assistant";
export interface ChatMessage {
  readonly role: Role;
  readonly content: string;
}

/** The one thing a leaf must do: turn a conversation into a reply. String → String — the
 *  untyped oracle. The contract is established downstream by the decoder (decide.ts). */
export interface ModelClient {
  readonly name: string;
  complete(messages: readonly ChatMessage[]): Promise<string>;
}

export interface ModelConfig {
  readonly baseUrl: string; // OpenAI-compatible, e.g. http://127.0.0.1:11435/v1
  readonly model: string; // e.g. qwen2.5:14b
  readonly apiKey?: string; // bearer, if the backend needs one (local qwen does not)
  readonly temperature?: number; // default 0 — adjudication wants stability, not flair
  readonly timeoutMs?: number; // a local 14B can be slow; default generous
}

/** The single swappable seam, read from the environment so the backend is never hardcoded.
 *  Defaults to Kerry's local qwen over the SSH tunnel (free, keyless). Point VCAT_LLM_* at
 *  a frontier API to make the Reviewer a genuinely different model. */
export function configFromEnv(prefix = "VCAT_LLM"): ModelConfig {
  const env = (k: string) => Deno.env.get(`${prefix}_${k}`) ?? undefined;
  const temp = env("TEMPERATURE");
  return {
    baseUrl: env("BASE_URL") ?? "http://127.0.0.1:11435/v1",
    model: env("MODEL") ?? "qwen2.5:14b",
    apiKey: env("API_KEY"),
    temperature: temp !== undefined ? Number(temp) : 0,
    timeoutMs: 120_000,
  };
}

/** A real backend: an OpenAI-compatible /chat/completions call. The ONLY file that knows
 *  a wire format. Non-2xx is an error (never a silent empty string); a 429/5xx is retried
 *  a few times honouring Retry-After, so a run completes rather than aborting on a blip. */
export function modelClient(cfg: ModelConfig): ModelClient {
  const temperature = cfg.temperature ?? 0;
  const timeoutMs = cfg.timeoutMs ?? 120_000;
  const url = `${cfg.baseUrl.replace(/\/$/, "")}/chat/completions`;

  return {
    name: `${cfg.model}@${cfg.baseUrl}`,
    async complete(messages) {
      const headers: Record<string, string> = { "content-type": "application/json" };
      if (cfg.apiKey) headers["authorization"] = `Bearer ${cfg.apiKey}`;
      const body = JSON.stringify({ model: cfg.model, messages, temperature, stream: false });

      const maxTries = 4;
      let lastErr: unknown;
      for (let attempt = 1; attempt <= maxTries; attempt++) {
        const ac = new AbortController();
        const timer = setTimeout(() => ac.abort(), timeoutMs);
        try {
          const res = await fetch(url, { method: "POST", headers, body, signal: ac.signal });
          if (res.status === 429 || res.status >= 500) {
            const wait = retryAfterMs(res.headers.get("retry-after"), attempt);
            await res.body?.cancel();
            lastErr = new Error(`backend ${res.status} (attempt ${attempt}/${maxTries})`);
            if (attempt < maxTries) {
              await sleep(wait);
              continue;
            }
            throw lastErr;
          }
          if (!res.ok) {
            throw new Error(`backend ${res.status}: ${(await res.text()).slice(0, 300)}`);
          }
          const json = await res.json() as { choices?: { message?: { content?: string } }[] };
          const content = json.choices?.[0]?.message?.content;
          if (typeof content !== "string") {
            throw new Error("backend reply had no choices[0].message.content");
          }
          return content;
        } catch (e) {
          lastErr = e;
          if (attempt >= maxTries) throw e;
          await sleep(backoffMs(attempt));
        } finally {
          clearTimeout(timer);
        }
      }
      throw lastErr ?? new Error("model call failed");
    },
  };
}

/** A scripted leaf: canned replies, in order, for the hermetic demo and tests. When the
 *  script is exhausted it repeats the last reply (so a retry loop terminates). This is the
 *  deterministic half of the seam — no network, byte-identical every run. */
export function scriptedClient(replies: readonly string[], name = "scripted"): ModelClient {
  if (replies.length === 0) throw new Error("scriptedClient needs at least one reply");
  let i = 0;
  return {
    name,
    complete(_messages) {
      const reply = replies[Math.min(i, replies.length - 1)];
      i++;
      return Promise.resolve(reply);
    },
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function backoffMs(attempt: number): number {
  return Math.min(1000 * 2 ** (attempt - 1), 8000);
}

/** Honour Retry-After (seconds OR an HTTP-date); fall back to exponential backoff. */
function retryAfterMs(header: string | null, attempt: number): number {
  if (header) {
    const secs = Number(header);
    if (Number.isFinite(secs)) return secs * 1000;
    const date = Date.parse(header);
    if (Number.isFinite(date)) return Math.max(0, date - Date.now());
  }
  return backoffMs(attempt);
}
