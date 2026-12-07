# CLAUDE.md — authorization (toy authorization server)

A gold-family container/worker showpiece: a **mint** that issues scoped, signed
(Ed25519), revocable JWTs, three resource services that verify them **offline**, agents
that delegate attenuated tokens to sub-agents, a two-layer audit log, and a deterministic
demo. Pedagogy, not production (see README's OUT OF SCOPE).

Built 2026-12-08 from `PLAN.md` (read it for provenance and the design conversation).

## Commands

```bash
deno task demo    # the showpiece: six scenarios + both logs + reconciliation
deno task test    # 51 tests
deno task check   # type-check
./verify.sh       # check + test + byte-identical-replay proof (the Definition of Done)
deno task mint <cmd> ...     # the mint CLI
deno task svc  <svc> <act>   # a service CLI
```

## Shape (gold-demo house style)

- **Decision logic is the heart.** `granted = requested ∩ registry ∩ policy` at
  `mintGate`; `requested ⊆ subject.scope` at `exchangeGate`. Both are **smart
  constructors** returning `Ok(effect) | Refused(reason)` — a refusal is a position,
  never a throw. Keep them pure: jti/iat/exp are minted by the caller and passed in.
- **Two CLIs, separate key material.** The mint holds the private key; services hold only
  `jwks.json`. Tokens cross as strings. The CLI surface IS the seam; the signature is the
  real boundary.
- **Two-layer log + reconciliation.** Layer 1 (`audit-log.jsonl`) = WHAT committed,
  no reason. Layer 2 (`intent-log.jsonl`) = WHY, written by the agent harness, reason
  required, write-ahead, joined by correlation id. Reconciliation catches a committed
  effect with no reason (alarm) and surfaces refusals (blocked, Layer-2-only).
- **Determinism is load-bearing.** `seededIds`/`fixedClock`/`demoKeypair` for demo+tests;
  `realIds`/`realClock`/`realKeypair` for real use. Ed25519 is nonce-free, so the signed
  tokens themselves replay byte-identically. NEVER cross the seams (seeded key + real
  clock = a false audit).
- **`src/lib/algebra.ts` is vendored byte-identical** from the gold family. Do not edit
  it. Attenuation is wired as a real `seqC` morphism in `agents/delegation.ts`.

## Amalgamation pole

The **meet-semilattice of scope sets** (`token/scope.ts`): combining authority down a
delegation chain is greatest-lower-bound (`∩`), and authority only ever descends. `∩` is
idempotent/commutative/associative — law-tested in `scope_test.ts`. The dual of
org-chart's knowledge join.

## When extending

- A new service: add a slice + reducer to `services/world.ts`, a `case` in
  `cli/service.ts`, scopes to the registry. Keep reads token-gated but reason-free.
- A new policy rule: `mint/policy.ts` returns the permitted ceiling; inject any datum via
  `ctx` (never read a wall-clock inside policy).
- Keep every milestone green (`./verify.sh`) before moving on.
- Commit identity is always `langer.robin@gmail.com` (see `~/.claude/CLAUDE.md`).
