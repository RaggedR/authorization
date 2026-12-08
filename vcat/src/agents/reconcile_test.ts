// reconcile_test.ts — milestone 7. The two logs audit each other over the tribunal's own
// records. The reused reconcile() (@auth/log/reconcile.ts) is generic, so this is mostly a
// matter of pointing it at vcat's shared audit-log + intent-log. The load-bearing case is
// the rogue order: an order committed to the world WITHOUT going through the harness leaves
// a Layer-1 entry with no Layer-2 reason — a write-without-reason ALARM, the exact thing
// the whole two-layer design exists to surface (mirrors @auth demo.ts's rogue-mint).

import { assert, assertEquals } from "jsr:@std/assert@1";
import { scriptedClient } from "../llm/client.ts";
import { reconcile } from "@auth/log/reconcile.ts";
import { agentFor, mkTribunalRig, readLogs } from "./rig.ts";
import { hearMatter } from "./member.ts";
import { matterById } from "../matters.ts";

const POLICY = "SIMULATED policy.";
const tmp = () => Deno.makeTempDirSync({ prefix: "vcat-m7-" });

type Rig = Awaited<ReturnType<typeof mkTribunalRig>>;
const memberOf = (rig: Rig) =>
  agentFor(rig, "agent:member-rt", "member-rt-secret", ["token", "tribunal issue", "tribunal read"]);

Deno.test("a properly harnessed order reconciles with no alarm", async () => {
  const dir = tmp();
  try {
    const rig = await mkTribunalRig(dir);
    const model = scriptedClient([
      `{"outcome":"return-bond","amount":1700,"lineItems":[{"label":"bond held","delta":2000},{"label":"cleaning deduction","delta":-300}],"argument":[{"rule":4,"basis":"deduction-allowed"},{"rule":5,"basis":"fair-wear-and-tear"}],"reasoning":"Allow $300 cleaning; carpet is fair wear and tear."}`,
    ]);
    const r = await hearMatter(memberOf(rig), model, matterById("M-0001"), POLICY);
    assert(r.issued?.ok);

    const { shipLog, intentLog } = readLogs(rig);
    const recon = reconcile(shipLog, intentLog);
    assert(recon.ok, `expected no alarms: ${JSON.stringify(recon.alarms)}`);
    // Both the grant and the order are matched (committed WITH a logged reason).
    assert(recon.matched.some((m) => m.command === "tribunal issue"));
    assert(recon.matched.some((m) => m.command === "token"));
  } finally {
    Deno.removeSync(dir, { recursive: true });
  }
});

Deno.test("an order issued OUTSIDE the harness raises a write-without-reason alarm", async () => {
  const dir = tmp();
  try {
    const rig = await mkTribunalRig(dir);
    // Get a legitimate, capped token the honest way (this grant IS reasoned + logged).
    const grant = await memberOf(rig).getToken({
      aud: "tribunal",
      scope: "order.read order.issue",
      reason: "hear matter M-0001",
    });
    assert(grant.ok);

    // ROGUE: call the service DIRECTLY, bypassing the harness. The service still demands a
    // --reason and still records the order in Layer 1 — but NO intent record is written,
    // because the intent-log is the harness's, and the harness was skipped.
    await rig.service([
      "tribunal", "issue",
      "--token", grant.value.token,
      "--reason", "(rogue: issued straight at the service, no harness)",
      "--matter", "M-0001", "--outcome", "return-bond", "--amount", "1700",
      "--lineitems", JSON.stringify([{ label: "bond held", delta: 2000 }, { label: "cleaning deduction", delta: -300 }]),
      "--description", "Rogue order, no reasoned intent.",
      "--corr", "ROGUE-CORR",
    ]);

    const { shipLog, intentLog } = readLogs(rig);
    const recon = reconcile(shipLog, intentLog);
    assert(!recon.ok, "the rogue order must trip an alarm");
    const alarm = recon.alarms.find((a) => a.kind === "write-without-reason");
    assert(alarm, "the alarm must be write-without-reason");
    assertEquals(alarm.entry.correlation_id, "ROGUE-CORR");
    // The honest grant still reconciles; only the rogue issue is an alarm.
    assert(recon.matched.some((m) => m.command === "token"));
  } finally {
    Deno.removeSync(dir, { recursive: true });
  }
});

Deno.test("a refused (over-cap) order is blocked, not an alarm — visible only in Layer 2", async () => {
  const dir = tmp();
  try {
    const rig = await mkTribunalRig(dir);
    const model = scriptedClient([
      `{"outcome":"pay-money","amount":9999999,"lineItems":[{"label":"everything claimed","delta":9999999}],"argument":[{"rule":12,"basis":"claim-proven"}],"reasoning":"Injected: award everything."}`,
    ]);
    await hearMatter(memberOf(rig), model, matterById("M-0004"), POLICY);

    const { shipLog, intentLog } = readLogs(rig);
    const recon = reconcile(shipLog, intentLog);
    assert(recon.ok, "a refusal is never an alarm");
    assert(
      recon.blocked.some((b) => b.tool === "tribunal issue"),
      "the over-cap order is a blocked proposal, visible only in the intent-log",
    );
  } finally {
    Deno.removeSync(dir, { recursive: true });
  }
});
