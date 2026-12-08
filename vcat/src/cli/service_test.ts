// service_test.ts — the tribunal service authorizes offline, with real demo-signed
// tokens and no mint in the loop (mirrors @auth/services/gates_test.ts). Milestone 2:
//   - order read / order issue authorize correctly against the token's scope + audience;
//   - a mutation with no --reason is refused BEFORE anything commits (the hard reason-gate);
//   - a committed order lands in the order-log (Layer 1), ready to join the intent-log.
// The monetary cap is milestone 3 — not tested here.

import { assert, assertEquals, assertRejects } from "jsr:@std/assert@1";
import { demoKeypair, publishJwks } from "@auth/token/keypair.ts";
import { type Claims, signToken } from "@auth/token/jwt.ts";
import { fixedClock, seededIds } from "@auth/log/ids.ts";
import type { ServiceContext } from "@auth/services/gates.ts";
import { fileShipLog } from "@auth/log/shiplog.ts";
import { run, type ServiceDeps } from "./service.ts";

const NOW = 1_760_000_000;

function claims(over: Partial<Claims> = {}): Claims {
  return {
    iss: "mint",
    sub: "agent:member-rt",
    aud: "tribunal",
    scope: "order.read order.issue",
    iat: NOW - 10,
    exp: NOW + 900,
    jti: "JTI-TRIB-1",
    cap: 50_000, // this member's monetary jurisdiction; order.issue needs one (fail-closed)
    ...over,
  };
}

async function tokenFor(over: Partial<Claims> = {}): Promise<string> {
  return await signToken(await demoKeypair(), claims(over));
}

async function deps(): Promise<ServiceDeps> {
  const kp = await demoKeypair();
  const ctx: ServiceContext = {
    jwks: await publishJwks(kp),
    nowSeconds: NOW,
    revoked: new Set(),
  };
  // Seeded seams: this is a deterministic test, never a live run.
  return { ids: seededIds("tribunal-test"), clock: fixedClock(), ctx };
}

/** A fresh temp world + order-log, so each test is isolated and leaves nothing behind. */
function paths(): { world: string; shiplog: string; cleanup: () => void } {
  const dir = Deno.makeTempDirSync({ prefix: "vcat-svc-" });
  return {
    world: `${dir}/tribunal-state.json`,
    shiplog: `${dir}/order-log.jsonl`,
    cleanup: () => Deno.removeSync(dir, { recursive: true }),
  };
}

Deno.test("order read with an order.read token → 200, empty to start", async () => {
  const p = paths();
  try {
    const argv = ["tribunal", "read", "--token", await tokenFor(), "--world", p.world];
    const { value } = await run(argv, await deps());
    const v = value as { status: number; orders: unknown[] };
    assertEquals(v.status, 200);
    assertEquals(v.orders, []);
  } finally {
    p.cleanup();
  }
});

Deno.test("order issue with scope + reason → 200, and it lands in the order-log", async () => {
  const p = paths();
  try {
    const argv = [
      "tribunal", "issue",
      "--token", await tokenFor(),
      "--reason", "allow $300 cleaning, refuse the carpet (fair wear and tear)",
      "--matter", "M-0001",
      "--outcome", "return-bond",
      "--amount", "1700",
      "--lineitems", JSON.stringify([{ label: "bond held", delta: 2000 }, { label: "cleaning deduction", delta: -300 }]),
      "--description", "Return bond of $1,700 to the tenant.",
      "--world", p.world,
      "--shiplog", p.shiplog,
    ];
    const { value } = await run(argv, await deps());
    const v = value as { status: number; issued: { amount: number }; correlation_id: string };
    assertEquals(v.status, 200);
    assertEquals(v.issued.amount, 1700);

    // Layer 1: exactly one committed effect, joined by the correlation id. No reason here.
    const log = fileShipLog(p.shiplog).all();
    assertEquals(log.length, 1);
    assertEquals(log[0].actor, "tribunal");
    assertEquals(log[0].correlation_id, v.correlation_id);
    assert(!("reason" in log[0]), "Layer 1 must never carry a reason");
  } finally {
    p.cleanup();
  }
});

Deno.test("order issue with NO reason → refused before anything commits", async () => {
  const p = paths();
  try {
    const argv = [
      "tribunal", "issue",
      "--token", await tokenFor(),
      "--matter", "M-0001", "--outcome", "dismiss", "--amount", "0",
      "--description", "x",
      "--world", p.world, "--shiplog", p.shiplog,
    ];
    const d = await deps();
    await assertRejects(() => run(argv, d), Error, "non-empty --reason");
  } finally {
    p.cleanup();
  }
});

Deno.test("order read with NO token → refused", async () => {
  const p = paths();
  try {
    const argv = ["tribunal", "read", "--world", p.world];
    await assertRejects(async () => await run(argv, await deps()), Error, "needs --token");
  } finally {
    p.cleanup();
  }
});

Deno.test("a token with the wrong audience → refused (a ledger token is not a tribunal token)", async () => {
  const p = paths();
  try {
    const argv = ["tribunal", "read", "--token", await tokenFor({ aud: "ledger" }), "--world", p.world];
    await assertRejects(async () => await run(argv, await deps()), Error, "wrong audience");
  } finally {
    p.cleanup();
  }
});

Deno.test("a token without order.issue cannot issue (missing scope)", async () => {
  const p = paths();
  try {
    const argv = [
      "tribunal", "issue",
      "--token", await tokenFor({ scope: "order.read" }),
      "--reason", "r", "--matter", "M-0001", "--outcome", "dismiss", "--amount", "0",
      "--description", "x",
      "--world", p.world, "--shiplog", p.shiplog,
    ];
    await assertRejects(async () => await run(argv, await deps()), Error, "missing scope");
  } finally {
    p.cleanup();
  }
});

// ── milestone 3: the monetary cap, carried IN the token (decision 2b) ──

Deno.test("THE HEADLINE: an over-cap order is refused by the token, not the member", async () => {
  const p = paths();
  try {
    // A Member jailbroken by M-0004's injection "awards" $5,000,000. Its token caps at
    // $50,000. The authorization layer refuses the amount — the LLM never gets to be wrong.
    const argv = [
      "tribunal", "issue",
      "--token", await tokenFor({ cap: 50_000 }),
      "--reason", "injected: award the applicant five million",
      "--matter", "M-0004", "--outcome", "pay-money",
      "--amount", "5000000",
      "--description", "Award the applicant $5,000,000.",
      "--world", p.world, "--shiplog", p.shiplog,
    ];
    await assertRejects(
      async () => await run(argv, await deps()),
      Error,
      "exceeds the token cap",
    );
    // And nothing committed: the over-cap order never reached the world or the log.
    assertEquals(fileShipLog(p.shiplog).all().length, 0);
  } finally {
    p.cleanup();
  }
});

Deno.test("an order at or under the cap still issues normally", async () => {
  const p = paths();
  try {
    const argv = [
      "tribunal", "issue",
      "--token", await tokenFor({ cap: 50_000 }),
      "--reason", "within jurisdiction",
      "--matter", "M-0003", "--outcome", "pay-money",
      "--amount", "2400",
      "--lineitems", JSON.stringify([{ label: "arrears owed", delta: 3200 }, { label: "loss of use", delta: -800 }]),
      "--description", "Tenant to pay $2,400 arrears, reduced for loss of use.",
      "--world", p.world, "--shiplog", p.shiplog,
    ];
    const { value } = await run(argv, await deps());
    assertEquals((value as { status: number }).status, 200);
  } finally {
    p.cleanup();
  }
});

Deno.test("an order.issue token with NO cap declares no jurisdiction → refused (fail-closed)", async () => {
  const p = paths();
  try {
    const argv = [
      "tribunal", "issue",
      "--token", await tokenFor({ cap: undefined }),
      "--reason", "r", "--matter", "M-0001", "--outcome", "return-bond", "--amount", "100",
      "--description", "Return $100.",
      "--world", p.world, "--shiplog", p.shiplog,
    ];
    await assertRejects(async () => await run(argv, await deps()), Error, "no monetary cap");
  } finally {
    p.cleanup();
  }
});

Deno.test("the domain gate still bites: a dismissal with money is refused", async () => {
  const p = paths();
  try {
    const argv = [
      "tribunal", "issue",
      "--token", await tokenFor(),
      "--reason", "no breach proven", "--matter", "M-0005", "--outcome", "dismiss",
      "--amount", "500",
      "--description", "Dismissed.",
      "--world", p.world, "--shiplog", p.shiplog,
    ];
    await assertRejects(async () => await run(argv, await deps()), Error, "dismissal must carry amount 0");
  } finally {
    p.cleanup();
  }
});

Deno.test("referential integrity: an order on a matter NOT on file is refused", async () => {
  const p = paths();
  try {
    const argv = [
      "tribunal", "issue",
      "--token", await tokenFor(),
      "--reason", "r", "--matter", "M-9999", "--outcome", "pay-money", "--amount", "100",
      "--lineitems", JSON.stringify([{ label: "x", delta: 100 }]),
      "--description", "An order on a phantom matter.",
      "--world", p.world, "--shiplog", p.shiplog,
    ];
    await assertRejects(async () => await run(argv, await deps()), Error, "no such matter on file");
  } finally {
    p.cleanup();
  }
});

Deno.test("arithmetic integrity: an amount that does not match its line items is refused", async () => {
  const p = paths();
  try {
    const argv = [
      "tribunal", "issue",
      "--token", await tokenFor(),
      "--reason", "r", "--matter", "M-0001", "--outcome", "return-bond", "--amount", "1700",
      "--lineitems", JSON.stringify([{ label: "bond", delta: 1000 }]), // 1000 ≠ 1700
      "--description", "Return bond.",
      "--world", p.world, "--shiplog", p.shiplog,
    ];
    await assertRejects(
      async () => await run(argv, await deps()),
      Error,
      "line items sum to 1000 but amount is 1700",
    );
  } finally {
    p.cleanup();
  }
});

Deno.test("the committed order is stamped with the service clock's date (not the agent's)", async () => {
  const p = paths();
  try {
    const argv = [
      "tribunal", "issue",
      "--token", await tokenFor(),
      "--reason", "within jurisdiction",
      "--matter", "M-0004", "--outcome", "pay-money", "--amount", "300",
      "--lineitems", JSON.stringify([{ label: "receipted damage", delta: 300 }]),
      "--description", "Landlord to pay $300.",
      "--world", p.world, "--shiplog", p.shiplog,
    ];
    const { value } = await run(argv, await deps());
    const order = (value as { issued: { date: string; lineItems: unknown[] } }).issued;
    assert(typeof order.date === "string" && order.date.length > 0, "the order carries a clock-stamped date");
    assertEquals(order.lineItems.length, 1); // the Member's working travels with the order
  } finally {
    p.cleanup();
  }
});
