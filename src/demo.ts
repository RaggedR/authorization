// demo.ts — the whole showpiece in one run (PLAN.md §Demo scenarios + gold-demo DoD).
//
// A stranger runs `deno task demo` and, in well under a minute, watches a mint issue
// scoped, signed, revocable tokens; sees an over-reach refused at the ceiling; sees a
// token attenuated down a delegation chain; sees a kill switch and an expiry bite; and
// reads the two-layer audit reconcile — then sees what reconciliation catches. Every
// seam is seeded (ids, clock, and the Ed25519 key), so two runs are byte-identical;
// verify.sh checks exactly that.

import { mkRig, type Rig } from "./agents/rig.ts";
import { lyra, operator, scribe } from "./agents/lyra.ts";
import { delegate } from "./agents/delegation.ts";
import { fileShipLog } from "./log/shiplog.ts";
import { reconcile, reconSummary } from "./log/reconcile.ts";
import { REGISTRY } from "./mint/registry.ts";
import { toClaim } from "./token/scope.ts";
import type { Grant, Result } from "./agents/client.ts";

const p = (s = "") => console.log(s);
const rule = (t: string) => p(`\n${"─".repeat(72)}\n${t}\n${"─".repeat(72)}`);
const ok = <T>(r: Result<T>): T => {
  if (!r.ok) throw new Error(`unexpected refusal: ${r.reason}`);
  return r.value;
};

function freshDir(path: string): void {
  try {
    Deno.removeSync(path, { recursive: true });
  } catch { /* first run */ }
  Deno.mkdirSync(path, { recursive: true });
}

// ══ the world ═════════════════════════════════════════════════════════
rule("A TOY AUTHORIZATION SERVER — a mint, three services, four agents");
p("  mint      issues scoped, signed (Ed25519), revocable tokens");
p("  services  mail · calendar · ledger   (each verifies tokens OFFLINE)");
p("  agents    lyra (mail+calendar) · teller (ledger) · auditor (read-only) · scribe (delegate)");
p("");
p("  The mint is not a genie. It issues the INTERSECTION of what was asked, what the");
p("  client is provisioned for, and what policy permits — time-boxed and revocable.");

freshDir("demo-out/main");
const rig: Rig = await mkRig("demo-out/main");
const l = lyra(rig);
const s = scribe(rig);

// ══ 1. Happy path ═════════════════════════════════════════════════════
rule("1. HAPPY PATH — lyra asks for mail.send, gets it, sends mail → 200");
const mailGrant = ok(await l.getToken({ aud: "mail", scope: "mail.send", reason: "reply to Robin's email" }));
p(`  mint → lyra:   scope "${mailGrant.claims.scope}", aud ${mailGrant.claims.aud}, jti ${mailGrant.claims.jti}`);
const sent = ok(await l.call("mail", "send", mailGrant.token, { to: "robin", subject: "re: the toy", body: "it works" }, "sending the reply"));
p(`  lyra → mail:   ${JSON.stringify((sent as { status: number }).status)} — mail sent, from ${(sent as { sent: { from: string } }).sent.from}`);

// ══ 2. Ceiling holds ══════════════════════════════════════════════════
rule("2. CEILING HOLDS — lyra asks for ledger.transfer; the mint refuses the scope");
const denied = await l.getToken({ aud: "ledger", scope: "ledger.transfer", reason: "move some money" });
p(`  mint → lyra:   ${denied.ok ? "GRANTED (!?)" : "REFUSED — " + denied.reason}`);
p(`  lyra is provisioned for [${toClaim(REGISTRY["agent:lyra"].allowedScopes)}] — the ledger is simply not on her registry.`);

// ══ 3. Least privilege ════════════════════════════════════════════════
rule("3. LEAST PRIVILEGE — a good agent asks only for what the task needs");
const ceiling = REGISTRY["agent:lyra"].allowedScopes;
p(`  lyra's ceiling: [${toClaim(ceiling)}]  (${ceiling.length} scopes)`);
p(`  she asked for:  [mail.send]            (1 scope) — and got exactly that, no more.`);

// ══ 4. Attenuation ════════════════════════════════════════════════════
rule("4. ATTENUATION — lyra delegates a READ-ONLY token to scribe (control down, data up)");
const lyraFull = ok(await l.getToken({ aud: "mail", scope: "mail.read mail.send", reason: "handle the whole inbox" }));
p(`  lyra holds:    [${lyraFull.claims.scope}]`);
const report = await delegate({
  parent: l,
  delegate: s,
  subjectToken: lyraFull.token,
  narrowScope: "mail.read",
  exchangeReason: "scribe only needs to read",
  service: "mail",
  action: "read",
});
p(`  exchange →     scribe holds [mail.read]   (${report.actingUnder})`);
p(`  scribe → mail: read ${report.action.ok ? "200 — allowed" : "refused"}`);
const scribeSend = await delegate({
  parent: l,
  delegate: s,
  subjectToken: lyraFull.token,
  narrowScope: "mail.read",
  exchangeReason: "read-only delegate",
  service: "mail",
  action: "send",
  flags: { to: "bob", subject: "x", body: "y" },
  actionReason: "scribe tries to send",
});
p(`  scribe → mail: send ${scribeSend.action.ok ? "200 (!?)" : "403 — " + (scribeSend.action.ok ? "" : scribeSend.action.reason)}`);
const superset = await l.exchange({ subjectToken: lyraFull.token, sub: "agent:scribe", scope: "mail.read ledger.transfer", reason: "grab more" });
p(`  superset ex:   ${superset.ok ? "GRANTED (!?)" : "REFUSED — " + superset.reason}`);

// ══ 5. Kill switch ════════════════════════════════════════════════════
rule("5. KILL SWITCH — revoke lyra's first token mid-run; her next call → 403");
const before = await l.call("mail", "read", mailGrant.token);
p(`  lyra → mail:   read ${before.ok ? "200 (still valid)" : "refused"}  [wrong scope is fine here: mail.send token, reading]`);
ok(await operator(rig).revoke({ jti: mailGrant.claims.jti, reason: "key suspected leaked" }));
p(`  operator:      revoke jti ${mailGrant.claims.jti}  (reason logged in Layer 2)`);
const after = await l.call("mail", "send", mailGrant.token, { to: "x", subject: "y", body: "z" }, "try again after revocation");
p(`  lyra → mail:   send ${after.ok ? "200 (!?)" : "403 — " + after.reason}`);

// ══ 6. Expiry ═════════════════════════════════════════════════════════
rule("6. EXPIRY — a token past its exp is dead, with no revocation at all");
freshDir("demo-out/expiry");
const farFuture = await mkRig("demo-out/expiry", 1_760_000_000 + 100_000); // service clock: long after
const lLate = lyra(farFuture);
const shortGrant = ok(await lLate.getToken({ aud: "mail", scope: "mail.read", reason: "a task that takes too long" }));
p(`  mint → lyra:   token exp ${shortGrant.claims.exp}  (15-minute lifetime)`);
p(`  ...time passes (the service's clock is now 100000s later)...`);
const expired = await lLate.call("mail", "read", shortGrant.token);
p(`  lyra → mail:   read ${expired.ok ? "200 (!?)" : "403 — " + expired.reason}`);

// ══ the two logs ══════════════════════════════════════════════════════
rule("LAYER 1 — the audit log (WHAT committed: grants + accesses, no reason)");
for (const e of fileShipLog(rig.shiplogPath).all()) {
  const eff = e.effect as Record<string, unknown>;
  const detail = e.command.startsWith("mail") || e.command.startsWith("ledger") || e.command.startsWith("calendar")
    ? ""
    : ` ${eff.sub ?? ""} [${eff.scope ?? eff.jti ?? ""}]`;
  p(`  ${e.ts}  ${e.actor.padEnd(5)} ${e.command.padEnd(15)}${detail}  corr ${e.correlation_id}`);
}

rule("LAYER 2 — the intent-log (WHY, and what was only attempted)");
for (const r of rig.intentLog.all()) {
  const why = r.mutates ? `"${r.reason}"` : "(read)";
  p(`  ${r.ts}  ${r.agent_id.padEnd(13)} ${r.tool.padEnd(16)} ${r.status.padEnd(9)} ${why}`);
}

// ══ reconciliation ════════════════════════════════════════════════════
rule("RECONCILIATION — the two logs audit each other");
const rec = reconcile(fileShipLog(rig.shiplogPath), rig.intentLog);
p(`  ${reconSummary(rec)}`);
for (const m of rec.matched) p(`    matched:  ${m.command.padEnd(15)} by ${m.agentId} (corr ${m.correlationId})`);
for (const b of rec.blocked) p(`    blocked:  ${b.tool.padEnd(15)} — "${b.reason}" (refused; visible only here)`);

// ══ what reconciliation CATCHES ═══════════════════════════════════════
rule("WHAT RECONCILIATION CATCHES — a grant issued OUTSIDE the harness");
freshDir("demo-out/alarm");
const rogue = await mkRig("demo-out/alarm");
await lyra(rogue).getToken({ aud: "mail", scope: "mail.read", reason: "a proper, reasoned grant" });
await rogue.mint([
  "token", "--client", "agent:lyra", "--secret", "lyra-secret", "--aud", "mail",
  "--scope", "mail.read", "--reason", "(bypassed the harness)", "--corr", "ROGUE0000000000000000000000",
]);
const rogueRec = reconcile(fileShipLog(rogue.shiplogPath), rogue.intentLog);
p(`  ${reconSummary(rogueRec)}`);
for (const a of rogueRec.alarms) {
  if (a.kind === "write-without-reason") {
    p(`    ALARM: ${a.entry.command} committed (corr ${a.entry.correlation_id}) with NO logged reason`);
  }
}
p(`  The audit log alone could never show this. The two-log cross-check does.`);
p("");
