// llm/decide.ts — the decoder that turns the untyped oracle into a typed interface. Gold
// house style (§1, §8): "a reply that does not decode THROWS — never default an unchecked
// type into a checked-looking one." The decoder is the ONLY thing that establishes the
// contract between a String→String model and the typed `(prompt) → Decision` the agents
// rely on. If the model rambles, fabricates a field, or returns prose, that is a refusal,
// not a silent best-guess.

import type { ChatMessage, ModelClient } from "./client.ts";

/** A decoder validates the model's raw text into a T, or THROWS. It must not coerce or
 *  default — an invalid reply is a thrown error the caller logs as a refusal. */
export type Decoder<T> = (raw: string) => T;

export interface DecideResult<T> {
  readonly value: T;
  /** The model's full reply — captured verbatim so it can become the intent-log reason
   *  (the Member's free-text reasoning for the order). The audit of an untrusted decider
   *  is only as good as its record of what the decider actually said. */
  readonly raw: string;
  readonly attempts: number;
}

/** The three-strike policy: a decision that fails a deterministic check is re-run through the
 *  model (with the error fed back) up to this many times. If every strike fails, the matter is
 *  not force-fitted into a checked type — it escalates (see `adjudicate`). Mirrors the global
 *  three-strike rule: after three failed attempts, stop and route to a human. */
export const STRIKES = 3;

/** Thrown by `decide` when the model's reply will not decode after every strike. Carries the
 *  attempt count and the model's LAST raw reply, so an escalation record can show a human what
 *  the model actually said before it gave up. */
export class DecodeFailure extends Error {
  constructor(
    readonly reason: string,
    readonly attempts: number,
    readonly lastRaw: string,
  ) {
    super(`decoder rejected the model's reply after ${attempts} attempt(s): ${reason}`);
    this.name = "DecodeFailure";
  }
}

/** Ask the model, then decode. On a decode failure, retry up to `retries` more times (the
 *  model gets another attempt, told what was wrong); if it still will not decode, throw a
 *  `DecodeFailure` (never a silent default). A scripted client repeats its last reply, so a
 *  scripted retry terminates deterministically. */
export async function decide<T>(
  client: ModelClient,
  messages: readonly ChatMessage[],
  decode: Decoder<T>,
  opts: { retries?: number } = {},
): Promise<DecideResult<T>> {
  const retries = opts.retries ?? 0;
  const convo: ChatMessage[] = [...messages];
  let lastErr: unknown;
  let lastRaw = "";

  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    const raw = await client.complete(convo);
    lastRaw = raw;
    try {
      return { value: decode(raw), raw, attempts: attempt };
    } catch (e) {
      lastErr = e;
      const why = e instanceof Error ? e.message : String(e);
      // Give the model its own reply back plus the complaint, so a retry can self-correct.
      convo.push({ role: "assistant", content: raw });
      convo.push({
        role: "user",
        content:
          `Your reply could not be parsed: ${why}. Reply again with ONLY the required ` +
          `JSON object and nothing else.`,
      });
    }
  }
  const why = lastErr instanceof Error ? lastErr.message : String(lastErr);
  throw new DecodeFailure(why, retries + 1, lastRaw);
}

/** A matter the model could not decide validly within its strikes — the handoff to a human.
 *  Not an error state of the system: the system working as designed, declining to fabricate a
 *  decision it cannot stand behind. The reason + lastRaw are what the human needs to pick it up. */
export interface Escalation {
  readonly reason: string;
  readonly attempts: number;
  readonly lastRaw: string;
}

export type Adjudication<T> =
  | { readonly ok: true; readonly value: T; readonly attempts: number; readonly raw: string }
  | { readonly ok: false; readonly escalation: Escalation };

/** Decide, or escalate. Runs the three-strike `decide` loop; if the model still cannot produce
 *  a decision that passes every deterministic check, returns an `Escalation` (a human handoff)
 *  rather than throwing. The caller records it and routes the matter to a person — the system
 *  bounds what it will commit, and hands the rest up, never down. */
export async function adjudicate<T>(
  client: ModelClient,
  messages: readonly ChatMessage[],
  decode: Decoder<T>,
  opts: { strikes?: number } = {},
): Promise<Adjudication<T>> {
  const strikes = opts.strikes ?? STRIKES;
  try {
    const { value, attempts, raw } = await decide(client, messages, decode, { retries: strikes - 1 });
    return { ok: true, value, attempts, raw };
  } catch (e) {
    if (e instanceof DecodeFailure) {
      return { ok: false, escalation: { reason: e.reason, attempts: e.attempts, lastRaw: e.lastRaw } };
    }
    throw e; // a non-decode error (network, bug) is NOT an escalation — let it surface
  }
}

// ── JSON extraction + validation ──────────────────────────────────────

/** Pull the first JSON object out of a reply that may be fenced (```json … ```) or wrapped
 *  in prose. Throws if there is no balanced-looking object at all. */
export function extractJson(raw: string): string {
  const fence = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fence ? fence[1] : raw;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new Error("no JSON object found in the reply");
  }
  return body.slice(start, end + 1);
}

/** Build a decoder from a validator. The validator receives parsed JSON and must return a
 *  T or throw — this is where a schema's invariants (enum membership, number ranges) live. */
export function jsonDecoder<T>(validate: (parsed: unknown) => T): Decoder<T> {
  return (raw: string) => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(extractJson(raw));
    } catch (e) {
      const why = e instanceof Error ? e.message : String(e);
      throw new Error(`reply is not valid JSON: ${why}`);
    }
    return validate(parsed);
  };
}

// ── tiny validation helpers (no dependency; the decoder forgives nothing) ──

export function asObject(u: unknown): Record<string, unknown> {
  if (typeof u !== "object" || u === null || Array.isArray(u)) {
    throw new Error("expected a JSON object");
  }
  return u as Record<string, unknown>;
}

export function reqString(o: Record<string, unknown>, key: string): string {
  const v = o[key];
  if (typeof v !== "string" || v.trim() === "") throw new Error(`missing/empty string field: ${key}`);
  return v;
}

export function reqNumber(o: Record<string, unknown>, key: string): number {
  const v = o[key];
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(`missing/invalid number field: ${key}`);
  return v;
}

export function reqBool(o: Record<string, unknown>, key: string): boolean {
  const v = o[key];
  if (typeof v !== "boolean") throw new Error(`missing/invalid boolean field: ${key}`);
  return v;
}

export function reqEnum<T extends string>(
  o: Record<string, unknown>,
  key: string,
  allowed: readonly T[],
): T {
  const v = o[key];
  if (typeof v !== "string" || !allowed.includes(v as T)) {
    throw new Error(`field ${key} must be one of ${allowed.join(" | ")}, got ${JSON.stringify(v)}`);
  }
  return v as T;
}

/** Validate an array field, decoding each element with `each` (which must return or throw).
 *  A missing field is allowed only if `allowEmpty` — then it reads as []. A present non-array,
 *  or any element that fails `each`, throws (the decoder forgives nothing). */
export function reqArray<T>(
  o: Record<string, unknown>,
  key: string,
  each: (u: unknown, index: number) => T,
  opts: { allowMissing?: boolean } = {},
): T[] {
  const v = o[key];
  if (v === undefined && opts.allowMissing) return [];
  if (!Array.isArray(v)) throw new Error(`missing/invalid array field: ${key}`);
  return v.map((el, i) => {
    try {
      return each(el, i);
    } catch (e) {
      const why = e instanceof Error ? e.message : String(e);
      throw new Error(`${key}[${i}]: ${why}`);
    }
  });
}
