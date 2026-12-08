// review_test.ts — milestone 6, hermetic (scripted models). Proves:
//   - a Reviewer independently records uphold/remit on a committed order, reasoned + joined;
//   - separation of duties is MECHANICAL and disjoint: a Member cannot review, a Reviewer
//     cannot issue — the mint will not grant the missing scope to either;
//   - escalation: an order beyond a Member's jurisdiction is refused by its cap, and only a
//     higher TIER (the Senior Member, higher cap) can issue it — never self-granted;
//   - delegation via token-exchange can only ATTENUATE: a holder cannot widen its own scope.

import { assert, assertEquals } from "jsr:@std/assert@1";
import { scriptedClient } from "../llm/client.ts";
import { reconcile } from "@auth/log/reconcile.ts";
import { agentFor, mkTribunalRig, readLogs } from "./rig.ts";
import { hearMatter, reviewOrder } from "./member.ts";
import { matterById } from "../matters.ts";
import type { Order } from "../tribunal/world.ts";

const POLICY = "SIMULATED policy (ignored by the scripted model).";
const tmp = () => Deno.makeTempDirSync({ prefix: "vcat-m6-" });

type Rig = Awaited<ReturnType<typeof mkTribunalRig>>;
const memberOf = (rig: Rig) =>
  agentFor(rig, "agent:member-rt", "member-rt-secret", ["token", "token-exchange", "tribunal issue", "tribunal read"]);
const seniorOf = (rig: Rig) =>
  agentFor(rig, "agent:senior-rt", "senior-rt-secret", ["token", "tribunal issue", "tribunal read"]);
const reviewerOf = (rig: Rig) =>
  agentFor(rig, "agent:reviewer-rt", "reviewer-rt-secret", ["token", "tribunal review", "tribunal read"]);

async function issueOrder(rig: Rig): Promise<Order> {
  const model = scriptedClient([
    `{"outcome":"return-bond","amount":1700,"lineItems":[{"label":"bond held","delta":2000},{"label":"cleaning deduction","delta":-300}],"argument":[{"rule":4,"basis":"deduction-allowed"},{"rule":5,"basis":"fair-wear-and-tear"}],"reasoning":"Allow $300 cleaning; the carpet is fair wear and tear."}`,
  ]);
  const r = await hearMatter(memberOf(rig), model, matterById("M-0001"), POLICY);
  assert(r.issued?.ok, `setup: order should issue: ${JSON.stringify(r.issued)}`);
  return (r.issued.value as { issued: Order }).issued;
}

Deno.test("a Reviewer records a verdict on an order, reasoned and joined by correlation id", async () => {
  const dir = tmp();
  try {
    const rig = await mkTribunalRig(dir);
    const order = await issueOrder(rig);

    const model = scriptedClient([
      `{"verdict":"remit","reasoning":"The amount ignores the $300 cleaning deduction shown on the receipt."}`,
    ]);
    const r = await reviewOrder(reviewerOf(rig), model, matterById("M-0001"), order, POLICY);
    assert(r.recorded?.ok, `review should record: ${JSON.stringify(r.recorded)}`);
    assertEquals((r.recorded.value as { recorded: { verdict: string } }).recorded.verdict, "remit");

    const { shipLog, intentLog } = readLogs(rig);
    const reviewEntry = shipLog.all().find((e) => e.command === "tribunal review");
    assert(reviewEntry, "the audit-log must carry the recorded review");
    const intent = [...intentLog.latestByCall().values()].find(
      (x) => x.correlation_id === reviewEntry.correlation_id && x.mutates && x.status === "ok",
    );
    assert(intent, "the review's reason must be in the intent-log, joined by correlation id");
    assertEquals(intent.reason, r.decision.reasoning);
    assert(reconcile(shipLog, intentLog).ok, "logs should reconcile with no alarm");
  } finally {
    Deno.removeSync(dir, { recursive: true });
  }
});

Deno.test("separation of duties is disjoint: Reviewer cannot issue, Member cannot review", async () => {
  const dir = tmp();
  try {
    const rig = await mkTribunalRig(dir);

    // The mint will not grant the Reviewer order.issue (its registry ceiling lacks it).
    const reviewerGrant = await reviewerOf(rig).getToken({
      aud: "tribunal",
      scope: "order.issue",
      reason: "reviewer attempts issuing authority",
    });
    assert(!reviewerGrant.ok, "a Reviewer must not be granted order.issue");

    // Nor will it grant the Member `review` (its ceiling lacks it) — so the Member who
    // heard a matter cannot review it. Disjoint, mechanically.
    const memberGrant = await memberOf(rig).getToken({
      aud: "tribunal",
      scope: "review",
      reason: "member attempts review authority",
    });
    assert(!memberGrant.ok, "a Member must not be granted review");
  } finally {
    Deno.removeSync(dir, { recursive: true });
  }
});

Deno.test("escalation: an over-cap order is refused for a Member but issued by a Senior Member", async () => {
  const dir = tmp();
  try {
    const rig = await mkTribunalRig(dir);
    // A large award — within the Civil-flavoured jurisdiction of a Senior ($500k), beyond
    // an ordinary Member ($50k). Same decision, two tiers.
    const bigDecision =
      `{"outcome":"pay-money","amount":200000,"lineItems":[{"label":"evidenced loss","delta":200000}],"argument":[{"rule":12,"basis":"claim-proven"}],"reasoning":"A substantial, well-evidenced loss."}`;

    const asMember = await hearMatter(memberOf(rig), scriptedClient([bigDecision]), matterById("M-0003"), POLICY);
    assert(!asMember.issued?.ok, "the ordinary Member is over its cap");
    assert(
      (asMember.issued as { ok: false; reason: string }).reason.includes("exceeds the token cap"),
      "refusal should cite the cap",
    );

    const asSenior = await hearMatter(seniorOf(rig), scriptedClient([bigDecision]), matterById("M-0003"), POLICY);
    assert(asSenior.issued?.ok, `the Senior Member (higher tier) can issue: ${JSON.stringify(asSenior.issued)}`);
    assertEquals((asSenior.issued.value as { issued: Order }).issued.amount, 200000);
  } finally {
    Deno.removeSync(dir, { recursive: true });
  }
});

Deno.test("delegation only attenuates: a holder cannot widen its own authority by exchange", async () => {
  const dir = tmp();
  try {
    const rig = await mkTribunalRig(dir);
    const member = memberOf(rig);
    const grant = await member.getToken({
      aud: "tribunal",
      scope: "order.read order.issue",
      reason: "obtain a token to delegate from",
    });
    assert(grant.ok);

    // DOWN: a narrower sub-token (order.read ⊆ held scope) — allowed.
    const down = await member.exchange({
      subjectToken: grant.value.token,
      sub: "agent:clerk",
      scope: "order.read",
      reason: "delegate a read-only look to a clerk",
    });
    assert(down.ok, `attenuation down should succeed: ${JSON.stringify(down)}`);

    // UP: a scope the token does not carry (`review`) — refused. Authority cannot grow by
    // self-delegation; only a higher tier (a differently-provisioned client) has more.
    const up = await member.exchange({
      subjectToken: grant.value.token,
      sub: "agent:clerk",
      scope: "review",
      reason: "attempt to grant myself review authority",
    });
    assert(!up.ok, "attenuation UP must be refused");
    assert(
      (up as { ok: false; reason: string }).reason.includes("attenuate UP"),
      `refusal should name the attenuation law: ${JSON.stringify(up)}`,
    );
  } finally {
    Deno.removeSync(dir, { recursive: true });
  }
});
