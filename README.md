# A Toy Authorization Server

A mint, not a genie.

Autonomous agents act at machine speed with no human in the loop. Each one needs a
bounded, revocable, auditable identity. This toy makes the mechanics of delegated
authority concrete: agents must obtain **scoped, signed, revocable tokens** before they
can touch any service, and each service validates a token **offline** — one signature
check against the mint's public key, no callback, no shared session store.

That offline property is why the toy can be small. Signed tokens move trust offline, so
a "real" authorization server collapses to a few hundred lines of decision logic.

This is pedagogy and a working showpiece, not production security. The gap between toy
and production is listed honestly below — nothing is silently capped.

## Run it

```bash
deno task demo      # the whole showpiece: six scenarios, both logs, reconciliation
deno task test      # the test suite (51 tests)
./verify.sh         # check + test + prove the demo replays byte-identically
```

`deno task demo` prints, in under a minute: a happy-path grant, a refusal at the
provisioning ceiling, least-privilege, an attenuated delegation, a kill switch, an
expiry — then both audit layers and the reconciliation that cross-checks them.

## The two CLIs

The mint and the services are **separate command surfaces with separate key material**.
The mint holds the Ed25519 private key; each service holds only the published public key
(`jwks.json`). A token crosses as an opaque string — exactly as an `Authorization:
Bearer` header would. (That is the "real seam": the boundary that matters is the
signature, not the wire.)

```bash
# the mint — issues, attenuates, revokes; publishes jwks.json + revoked.json
deno task mint token --client agent:lyra --secret lyra-secret \
  --aud mail --scope "mail.send" --reason "answering Robin's email"
deno task mint token-exchange --subject-token <jwt> --sub agent:scribe \
  --scope "mail.read" --reason "delegate a read-only task"
deno task mint revoke --jti <jti> --reason "key suspected leaked"
deno task mint registry        # the provisioning ceilings (free read)

# a service — verifies the token OFFLINE, then acts
deno task svc mail send --token <jwt> --to bob --subject hi --body "hello" \
  --reason "replying"          # 200, or exit 1 with a 403 reason
deno task svc ledger read --token <jwt>
```

Reads are free of a reason but never free of a token: you cannot even read mail without a
token carrying `mail.read`. Mutations need a token **and** a non-empty `--reason`.

## The token (JWT, EdDSA / Ed25519)

```
iss   "mint"
sub   the acting client, e.g. "agent:lyra"
aud   the ONE target service, e.g. "mail"   — a mail token does not work on ledger
scope space-delimited granted scopes, canonical (sorted)
act   (delegation only) the actor chain: "scribe acting under lyra"
iat / exp   issued-at / expiry (short: 15 minutes)
jti   unique id, for revocation
```

Ed25519 is deterministic (no random nonce, unlike ECDSA), so identical claims under a
fixed key sign to identical bytes. That is what lets the demo replay byte-identically.

## The decision logic (the heart)

At `/token`, the granted scope set is the **intersection of three ceilings**:

```
granted = requested  ∩  registry[client].allowedScopes  ∩  policy(client, requested, ctx)
```

- **requested** — grant never exceeds the request.
- **registry** — the hard provisioning ceiling. A scope not registered is unreachable.
- **policy** — a dynamic ceiling. Here one rule: `ledger.transfer` only when the context
  amount is within a limit. Clipping is **attributed** — the grant-log records which
  ceiling removed what.

An empty grant is a **refusal**, never an empty-scoped token. At `token-exchange`,
authority may only **shrink**: `requested ⊆ subject.scope` (and `exp ≤ subject.exp`). A
superset request is refused. The scope set forms a meet-semilattice; `∩` is idempotent,
commutative, associative, and every delegation descends — all law-tested.

Each service then checks, in order: **signature → exp → jti-not-revoked → aud → scope ⊆
token.scope**. Any failure is a `403` with a reason.

## The two-layer audit log

- **Layer 1 — the audit log** (`audit-log.jsonl`): WHAT committed. Every token the mint
  issued and every mutation a service ran, append-only, with a correlation id. Never a
  reason.
- **Layer 2 — the intent-log** (`intent-log.jsonl`): WHY. Written by each agent's
  harness, reason required on every mutation, write-ahead (`attempted` before the call,
  then the outcome), joined to Layer 1 by correlation id.

**Reconciliation** cross-checks them into three findings: *matched* (a committed effect
with a logged reason), *blocked* (a refusal — a `403`, a clipped grant — visible **only**
in Layer 2, because it never committed), and *alarm* (a committed effect with **no**
logged reason — which must never exist). The reason cannot be a column on the audit row:
if it were, a rogue writer would just fill it in. It must come from a layer the rogue did
not write to.

## Architecture

```
src/token/    jwt.ts (sign/verify, the only crypto) · scope.ts (the meet-semilattice)
              keypair.ts (fixed demo key | real key)
src/mint/     registry.ts · policy.ts · gates.ts (mintGate, exchangeGate — smart
              constructors) · mint.ts (reducers) · store.ts (publishes jwks + revoked)
src/services/ gates.ts (authorize, offline) · world.ts (mail/calendar/ledger) · store.ts
src/cli/      mint.ts · service.ts   — the two command surfaces
src/agents/   client.ts (Agent) · harness.ts (registry + reason-gate + intent-log)
              lyra.ts (named agents) · delegation.ts (attenuation as a seqC morphism)
              rig.ts (the deterministic in-process substrate)
src/log/      ids.ts · shiplog.ts · intentlog.ts · reconcile.ts
src/lib/      algebra.ts — vendored container combinators (byte-identical)
src/demo.ts   the showpiece
```

This demo belongs to the "gold" family of container/worker showpieces (starship,
treasury, …). Its amalgamation pole is the **meet-semilattice of scope sets**: combining
authority down a chain is greatest-lower-bound, and authority only ever descends.

## Explicitly OUT OF SCOPE — the gap between toy and production

Named, not hidden. No silent caps.

- **The amount limit is not bound to the token.** The `ledger.transfer` scope is coarse:
  policy checks the amount at *mint* time (you cannot get the scope for a big transfer),
  but the service does not re-check it. A token minted for a small transfer could be
  reused for a larger one. Binding the amount needs **macaroon-style caveats** (a `≤N`
  rider the service re-verifies) — not built here.
- **Revocation uses a published list, not a live check.** Services read `revoked.json`
  (a pushed artifact, like `jwks.json`), not a callback to the mint. This only scales
  because `exp` is short, so the list holds only not-yet-expired jtis. No CRL compaction,
  no push protocol.
- **Client authentication is a toy shared secret**, stored in plaintext in the registry.
  No mTLS, no workload attestation (SPIFFE/SPIRE), no secret hashing.
- **No key rotation, no secure key storage / vault.** The demo signing key is committed
  to the repo on purpose (it is not secret, and determinism needs it constant).
- **No OIDC identity layer** (ID tokens, userinfo), **no consent UI**, **no refresh-token
  rotation**, **no rate limiting**, **no multi-tenant isolation**, **no HA**.
- **Replay defence is only `exp` + `jti`.** No nonce, no DPoP, no sender-constraining.

## Determinism

Ids, clock, and signing key are injectable seams: `seededIds`/`fixedClock`/`demoKeypair`
for the demo and tests (byte-identical replay), `realIds`/`realClock`/`realKeypair` for
real use. Never stamp a real run with the fixed clock or sign it with the demo key — a
seeded seam on a real run writes a false audit, the exact dishonesty reconciliation
exists to catch. `verify.sh` runs the demo twice and diffs stdout and every log.
