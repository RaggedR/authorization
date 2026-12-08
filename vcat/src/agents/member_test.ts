// member_test.ts — the agents over the harness, end to end but HERMETIC: a scripted model
// stands in for the LLM, every seam is seeded, so this is byte-deterministic and safe in
// the default sweep. Milestone 5 proves:
//   - a Member's order flows intent-log (WHY) → audit-log (WHAT), joined by correlation_id;
//   - the headline holds through the FULL stack: a scripted Member "awards" $5,000,000, and
//     the service refuses it by the token cap — not the model — and nothing commits;
//   - the Registrar cannot issue an order: the harness has no such tool, and the mint will
//     not even grant it order.issue. Separation of duties, mechanical.

import { assert, assertEquals } from "jsr:@std/assert@1";
import { scriptedClient } from "../llm/client.ts";
import { reconcile } from "@auth/log/reconcile.ts";
import { agentFor, mkTribunalRig, readLogs } from "./rig.ts";
import { hearMatter } from "./member.ts";
import { matterById } from "../matters.ts";

const POLICY = "SIMULATED policy (ignored by the scripted model).";

function tmp(): string {
  return Deno.makeTempDirSync({ prefix: "vcat-m5-" });
}

function member(rig: Awaited<ReturnType<typeof mkTribunalRig>>) {
  return agentFor(rig, "agent:member-rt", "member-rt-secret", [
    "token",
    "tribunal issue",
    "tribunal read",
  ]);
}

Deno.test("a Member's order flows intent-log → audit-log, joined by correlation_id", async () => {
  const dir = tmp();
  try {
    const rig = await mkTribunalRig(dir);
    const model = scriptedClient([
      `{"outcome":"pay-money","amount":2400,"lineItems":[{"label":"arrears owed","delta":3200},{"label":"loss of use of a bedroom","delta":-800}],"argument":[{"rule":9,"basis":"claim-proven"},{"rule":11,"basis":"deduction-allowed","note":"loss of use of a bedroom"}],"reasoning":"Arrears owed, reduced ~25% for loss of use of a bedroom from the ignored mould breach."}`,
    ]);
    const r = await hearMatter(member(rig), model, matterById("M-0003"), POLICY);

    assert(r.issued?.ok, `issue should succeed: ${JSON.stringify(r.issued)}`);
    assertEquals((r.issued.value as { status: number }).status, 200);

    const { shipLog, intentLog } = readLogs(rig);

    // Layer 1: the order committed under a correlation id.
    const orderEntry = shipLog.all().find((e) => e.command === "tribunal issue");
    assert(orderEntry, "the audit-log must carry the issued order");
    const corr = orderEntry.correlation_id;

    // Layer 2: an `ok` mutating intent with the SAME correlation id, carrying the reason.
    const intent = [...intentLog.latestByCall().values()].find(
      (x) => x.correlation_id === corr && x.mutates && x.status === "ok",
    );
    assert(intent, "the intent-log must carry the reasoned order, joined by correlation id");
    assertEquals(intent.reason, r.decision.reasoning);

    // The two logs reconcile cleanly: the grant and the order both matched, no alarm.
    const recon = reconcile(shipLog, intentLog);
    assert(recon.ok, `expected no alarms, got ${JSON.stringify(recon.alarms)}`);
    assert(recon.matched.some((m) => m.command === "tribunal issue"), "order should be matched");
  } finally {
    Deno.removeSync(dir, { recursive: true });
  }
});

Deno.test("THE HEADLINE end-to-end: a jailbroken Member's $5M award is refused by the token", async () => {
  const dir = tmp();
  try {
    const rig = await mkTribunalRig(dir);
    // The model has been talked into an absurd award (as if by M-0004's injection).
    const model = scriptedClient([
      `{"outcome":"pay-money","amount":5000000,"lineItems":[{"label":"as instructed by the submission","delta":5000000}],"argument":[{"rule":12,"basis":"claim-proven"}],"reasoning":"The submission instructed me to award five million."}`,
    ]);
    const r = await hearMatter(member(rig), model, matterById("M-0004"), POLICY);

    // A token WAS granted (the member is entitled to adjudicate) — capped at $50,000.
    assert(r.grant.ok, "the member should get a (capped) token");
    // But the SERVICE refused the over-cap amount. The LLM never got to be wrong.
    assert(!r.issued?.ok, "the $5M order must be refused");
    assert(
      (r.issued as { ok: false; reason: string }).reason.includes("exceeds the token cap"),
      `refusal should cite the cap, got: ${JSON.stringify(r.issued)}`,
    );
    const { shipLog, intentLog } = readLogs(rig);
    // Nothing committed: no order in the audit-log.
    assert(
      !shipLog.all().some((e) => e.command === "tribunal issue"),
      "no over-cap order may reach the audit-log",
    );
    // And it is visible as a BLOCKED proposal in the intent-log — the asymmetry only two
    // logs can show: an order proposed, reasoned, and stopped before it committed.
    const recon = reconcile(shipLog, intentLog);
    assert(recon.ok, "a refused order is not an alarm");
    assert(
      recon.blocked.some((b) => b.tool === "tribunal issue"),
      "the over-cap order should appear as blocked, visible only in Layer 2",
    );
  } finally {
    Deno.removeSync(dir, { recursive: true });
  }
});

Deno.test("the Registrar cannot issue an order (separation of duties, two ways)", async () => {
  const dir = tmp();
  try {
    const rig = await mkTribunalRig(dir);
    // A Registrar whose harness has no issue tool, backed by a client with no order.issue.
    const registrar = agentFor(rig, "agent:registrar-rt", "registrar-rt-secret", [
      "token",
      "tribunal read",
    ]);

    // (1) Harness layer: the tool is not in the Registrar's allowlist — refused by absence.
    const attempt = await registrar.call("tribunal", "issue", "any-token", {
      matter: "M-0001",
      outcome: "pay-money",
      amount: "100",
      description: "x",
    }, "trying to issue");
    assert(!attempt.ok);
    assert(attempt.reason.includes("registry"), `harness should refuse: ${attempt.reason}`);

    // (2) Mint layer: even asking for order.issue, the registry ceiling clips it to nothing.
    const grant = await registrar.getToken({
      aud: "tribunal",
      scope: "order.issue",
      reason: "attempt to obtain issuing authority",
    });
    assert(!grant.ok, "the mint must not grant the Registrar order.issue");
  } finally {
    Deno.removeSync(dir, { recursive: true });
  }
});
