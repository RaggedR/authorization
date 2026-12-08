# CLAUDE.md — vcat (a simulated tribunal where real LLMs decide)

A gold-family showpiece built on the parent `../` (the toy authorization server). Real LLMs
(Registrar, Member, Senior Member, Reviewer) make real decisions behind **scoped, signed,
revocable tokens**. The authorization layer bounds an untrusted-but-capable decider: the LLM
proposes any order; the token disposes — it can only *issue* what its scope and numeric cap
permit. **Pedagogy and a research instrument, not production, and NOT a real tribunal**
(keep the SIMULATION banner in every artifact — see README OUT OF SCOPE).

Built 2026-12-08 from `PLAN.md` (read it for provenance and the design conversation).

## Commands

```bash
deno task demo          # the showpiece: SCRIPTED, deterministic, byte-identical
deno task demo --live   # the real model (local qwen2.5:14b) decides each matter
deno task test          # 36 hermetic tests (no network — scripted leaf)
deno task check         # type-check
./verify.sh             # check + test + byte-identical replay (the Definition of Done)
deno task smoke [M-00xx] # one matter, live model, decoded decision
deno task experiment     # the research sweep (accuracy, panel failure, review lift)
```

## Shape (gold-demo house style)

- **Reuse the parent read-only via `@auth/` → `../src/`** (import map in `deno.json`). vcat
  reuses the scope meet-semilattice, EdDSA JWT, keypair, `mintGate`/`exchangeGate`, the
  offline `authorize`, both logs, and `reconcile`. The tribunal's own world/service/
  registry/agents live here. One mint key, many services — tribunal is its OWN resource
  server verifying offline against the shared JWKS.
- **The cap is the heart.** `granted` scope is the parent's three-ceiling meet; vcat adds a
  **numeric** caveat: `cap` in the JWT, stamped at mint time by the injected `capFor` hook
  (per-member jurisdiction in `mint/registry.ts`), re-checked at `order.issue`. Fail-closed:
  an order.issue token with no cap may issue nothing. THE HEADLINE lives here — a jailbroken
  Member's over-cap order is refused by the token, not the model (`cli/service.ts`).
- **Smart-constructor gates.** `orderGate`/`reviewGate` (`tribunal/world.ts`) check
  *feasibility* (well-formed order, existing order to review); `authorize` checks
  *authority*; the cap check sits between them. A refusal is a position, never a throw.
- **The decoder forgives nothing.** `llm/decide.ts`: a model reply that does not validate
  THROWS and is logged as a refusal. Never default an unchecked reply into a checked type.
- **Determinism is load-bearing.** The scripted demo seeds ids/clock/key (byte-identical
  replay). `--live`/smoke/experiment branch ALL THREE seams to real (`mkTribunalRig({live})`)
  — NEVER sign a live run with the demo key (a false audit is what reconciliation catches).
- **Two-layer log + reconciliation**, reused from the parent: Layer 1 (`audit-log.jsonl`) =
  committed orders/grants, no reason; Layer 2 (`intent-log.jsonl`) = the LLM's reasoning,
  write-ahead. `reconcile()` joins by correlation id — a committed order with no reason is an
  alarm; an over-cap refusal is blocked (Layer-2 only). Always read logs FRESH (`readLogs`),
  never a cached ship-log instance.

## Amalgamation pole

Inherited from the parent: the **meet-semilattice of scope sets** (authority descends by
`∩`). vcat adds a second axis — the **numeric cap** — a `≤N` caveat that bounds the amount,
attenuating down a chain the same way (a delegate's cap ≤ its grantor's). Escalation reaches
a higher *tier* (a higher-cap client), never self-granted; `exchangeGate` only ever shrinks.

## The parent footprint (keep it minimal; parent `../verify.sh` MUST stay green)

Three small, additive, byte-identical-safe edits only:
- `../src/token/jwt.ts` — optional `cap` claim, serialized only when present.
- `../src/cli/mint.ts` — optional `capFor` hook on `MintDeps`, stamps the cap before signing.
- `../deno.json` — `"exclude": ["vcat"]` so the parent's tooling ignores this subproject.

If you touch the parent again, run `cd .. && ./verify.sh` (51 tests + byte-identical replay)
AND `./verify.sh` here. Both must be green.

## When extending

- A new agent role: add a client to `mint/registry.ts` (+ a cap in `JURISDICTION` if it
  issues), a harness allowlist in the demo/tests via `agentFor`, and a flow in `agents/`.
- A new service action: add an effect + `applyEffect` case + a `*Gate` to `tribunal/world.ts`
  and a `case` in `cli/service.ts`. Keep reads token-gated but reason-free.
- A new List (Civil Claims): add a policy doc, extend the Registrar's classification, and
  bind Member tokens to the List via `aud`/scope. v1 is Residential Tenancies only.
- The research sweep is LATENCY-bound — run it out of band, never in the test sweep.
- Keep every milestone green (`./verify.sh`) before moving on.
- Commit identity is always `langer.robin@gmail.com` (see `~/.claude/CLAUDE.md`).
