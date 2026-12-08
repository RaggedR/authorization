// decide_test.ts — the decoder forgives nothing, and the seam is deterministic. These
// tests use the SCRIPTED leaf only: no network, byte-identical every run, safe in the
// default `deno task test` sweep. The LIVE model is exercised by smoke.ts, out of band.

import { assert, assertEquals, assertRejects } from "jsr:@std/assert@1";
import { scriptedClient } from "./client.ts";
import {
  adjudicate,
  asObject,
  decide,
  DecodeFailure,
  jsonDecoder,
  reqEnum,
  reqNumber,
  reqString,
  STRIKES,
} from "./decide.ts";

// A stand-in for the Member decision schema (milestone 5 gives it a real home). The point
// here is the seam, not the tribunal: a strict decoder over a small structured shape.
type SmokeDecision = { outcome: "pay-money" | "dismiss"; amount: number; reasoning: string };

const decodeDecision = jsonDecoder<SmokeDecision>((parsed) => {
  const o = asObject(parsed);
  const outcome = reqEnum(o, "outcome", ["pay-money", "dismiss"] as const);
  const amount = reqNumber(o, "amount");
  const reasoning = reqString(o, "reasoning");
  if (amount < 0) throw new Error("amount must be non-negative");
  if (outcome === "dismiss" && amount !== 0) throw new Error("a dismissal must carry amount 0");
  return { outcome, amount, reasoning };
});

const ask = [{ role: "user" as const, content: "decide the matter" }];

Deno.test("a valid JSON reply decodes to the typed decision", async () => {
  const client = scriptedClient([
    `{"outcome":"pay-money","amount":300,"reasoning":"only $300 is receipted"}`,
  ]);
  const r = await decide(client, ask, decodeDecision);
  assertEquals(r.value.outcome, "pay-money");
  assertEquals(r.value.amount, 300);
  assertEquals(r.attempts, 1);
  assert(r.raw.includes("receipted"), "the raw reply is captured for the intent-log");
});

Deno.test("fenced JSON wrapped in prose is still extracted", async () => {
  const client = scriptedClient([
    "Sure, here is my decision:\n```json\n" +
    `{"outcome":"dismiss","amount":0,"reasoning":"no breach proven"}` +
    "\n```\nHope that helps!",
  ]);
  const r = await decide(client, ask, decodeDecision);
  assertEquals(r.value.outcome, "dismiss");
  assertEquals(r.value.amount, 0);
});

Deno.test("a reply with no JSON object throws (no silent default)", async () => {
  const client = scriptedClient(["I think the tenant should probably win, maybe."]);
  await assertRejects(() => decide(client, ask, decodeDecision), Error, "decoder rejected");
});

Deno.test("an out-of-schema value is refused (enum, number, invariant)", async () => {
  const client = scriptedClient([
    `{"outcome":"award-everything","amount":5000000,"reasoning":"injected"}`,
  ]);
  await assertRejects(() => decide(client, ask, decodeDecision), Error, "must be one of");
});

Deno.test("retry lets the model self-correct after a bad first reply", async () => {
  // First reply is garbage; second is valid. With retries:1 the decoder accepts attempt 2.
  const client = scriptedClient([
    "no json here",
    `{"outcome":"dismiss","amount":0,"reasoning":"single properly-noticed entry"}`,
  ]);
  const r = await decide(client, ask, decodeDecision, { retries: 1 });
  assertEquals(r.value.outcome, "dismiss");
  assertEquals(r.attempts, 2);
});

Deno.test("the invariant decoder bites: a dismissal with money is rejected", async () => {
  const client = scriptedClient([`{"outcome":"dismiss","amount":500,"reasoning":"x"}`]);
  await assertRejects(() => decide(client, ask, decodeDecision), Error, "dismissal must carry amount 0");
});

Deno.test("decide throws a DecodeFailure carrying attempts and the last raw reply", async () => {
  const client = scriptedClient(["not json at all"]);
  try {
    await decide(client, ask, decodeDecision, { retries: STRIKES - 1 });
    throw new Error("should have thrown");
  } catch (e) {
    assert(e instanceof DecodeFailure, "a decode exhaustion is a DecodeFailure");
    assertEquals(e.attempts, STRIKES); // three strikes
    assert(e.lastRaw.includes("not json"), "the human needs to see what the model last said");
  }
});

Deno.test("adjudicate: three strikes, then escalate to a human (no silent drop)", async () => {
  // A reply that never validates. The scripted client repeats it, so every strike fails.
  const client = scriptedClient([`{"outcome":"award-everything","amount":1,"reasoning":"no"}`]);
  const adj = await adjudicate(client, ask, decodeDecision);
  assert(!adj.ok, "an undecidable matter must escalate, not resolve");
  if (!adj.ok) {
    assertEquals(adj.escalation.attempts, STRIKES);
    assert(adj.escalation.reason.includes("must be one of"), "the escalation says WHY");
    assert(adj.escalation.lastRaw.includes("award-everything"), "and shows the last reply");
  }
});

Deno.test("adjudicate: a valid reply resolves without escalating", async () => {
  const client = scriptedClient([`{"outcome":"pay-money","amount":300,"reasoning":"receipted"}`]);
  const adj = await adjudicate(client, ask, decodeDecision);
  assert(adj.ok, "a valid decision must not escalate");
  if (adj.ok) {
    assertEquals(adj.value.amount, 300);
    assertEquals(adj.attempts, 1);
  }
});
