# Toy Authorization Server — Build Plan

*A brief for the next Claude instance. Written 2026-12-08 by a prior instance, from a design
conversation with Robin. Read this whole file before writing code. Then read `~/git/CLAUDE.md`
and the `gold-demo` skill if building in the gold-demo family (see Decision 1).*

---

## Goal

Build a **toy authorization server** and a small world of services and agents around it, to make
the mechanics of delegated authority concrete. Agents must obtain **scoped, signed, revocable
tokens** before they can touch any service API. The point is pedagogy and a working showpiece, not
production security.

This is the "mint, not a genie" idea made real: the authorization server does not invent authority,
it issues the **intersection** of what was requested, what the client is registered for, and what
policy permits — time-boxed and revocable.

## Why (provenance)

Came out of a conversation about why autonomous agents need an authorization server: non-human
actors, no human in the loop, acting at machine speed, so each agent needs a bounded, revocable,
auditable identity. Robin wanted a toy to see it work. A toy is genuinely small because signed
tokens move trust offline — a service validates a token with one signature check against the mint's
public key, no callback, no shared database. ~300–500 lines gets something real.

---

## Decision 1 — language/world (CONFIRM WITH ROBIN FIRST)

Robin was offered two homes and did not pick. Ask him before scaffolding.
- **TypeScript, gold-demo family** (recommended) — sits with starship/treasury/economy/federation.
  Typed agents over a clean API surface, container-style delegation, two-layer audit log. Invoke
  the `gold-demo` skill and follow that house style.
- **Python, shared venv** (`~/pygame_env`) — faster to sketch. FastAPI + PyJWT + `cryptography`
  (Ed25519). Good if Robin wants it quick and standalone.

Everything below is language-neutral. Translate to the chosen stack.

---

## Architecture

Four parts plus a demo runner.

1. **`mint`** — the authorization server. Holds the Ed25519 **private** signing key, the client
   registry, and the policy. Endpoints:
   - `POST /token` — client-credentials grant. Agent authenticates, requests scopes + audience,
     gets a signed JWT.
   - `POST /token-exchange` — attenuation. Trade a token for a **narrower** one for a sub-agent.
   - `POST /revoke` — add a token's `jti` to the revocation set (kill switch).
   - `GET /jwks` — publish the **public** key so services verify offline.
2. **Resource services** (3 of them) — each an API with per-endpoint scope requirements. Each holds
   the mint's public key and validates tokens **without calling the mint**. Suggested set, chosen so
   scoping obviously matters:
   - `calendar` — scopes `calendar.read`, `calendar.write`
   - `mail` — scopes `mail.read`, `mail.send`
   - `ledger` — scopes `ledger.read`, `ledger.transfer`  ← the "money" one; shows why least
     privilege matters.
3. **`agents`** — clients that log in to the mint and call services. Build at least two: one acting
   for a user, one that delegates an attenuated token to a sub-agent.
4. **`token` lib** — shared: sign, verify, scope-subset check, claim helpers. The only crypto.
5. **`demo`** — a CLI that runs the scenarios below end to end and prints both audit logs. This is
   the showpiece.

### Transport
Real signed JWTs must cross a real seam. Either local HTTP (Express/FastAPI) or separate processes
talking over a port. Avoid collapsing services into in-process function calls with no boundary —
the whole point is that an independent service validates a token it did not issue.

---

## Token format (JWT, Ed25519 / EdDSA)

Claims:
- `iss`: `"mint"`
- `sub`: the acting client, e.g. `"agent:lyra"`
- `aud`: target service(s), e.g. `"mail"` — a token minted for `mail` must not work on `ledger`.
- `scope`: space-delimited granted scopes, e.g. `"mail.send mail.read"`
- `act`: (on delegation only) the actor chain — records "scribe acting under lyra".
- `iat`, `exp` (short, e.g. 15 min), `jti` (for revocation).
Signed with EdDSA. Services verify the signature with the published public key.

---

## The decision logic (the heart — keep it this explicit)

At `/token`, the granted scope set is the **intersection of ceilings**:

```
granted = requested  ∩  registry[client].allowed_scopes  ∩  policy(client, requested, ctx)
```

- `requested` — what the agent asked for (grant ≤ request, never more).
- `registry[...].allowed_scopes` — the hard provisioning ceiling. A scope not registered is
  unreachable regardless of request.
- `policy(...)` — start trivial (return all). Then add ONE dynamic rule to show the shape, e.g.
  `ledger.transfer` only granted when `ctx.amount ≤ limit`, or only within an allowed window. Inject
  `ctx` (including any clock) so the demo is deterministic — do not read wall-clock inside policy.

At `/token-exchange`, enforce **subset only**: `requested ⊆ subject_token.scope`. Authority may only
shrink down a delegation chain. Record the chain in `act`.

At each service: verify signature → check `exp` → check `jti` not revoked → check `aud` matches this
service → check required scope ⊆ `token.scope`. Any failure → `403` with a reason. Success → act +
log.

---

## Two-layer audit log (gold-demo pattern)

- **grant-log** — every `/token` and `/token-exchange`: who asked, what they requested, what was
  granted, and *why it was narrowed* (which ceiling clipped it). This is the "intent" layer.
- **access-log** — every service hit: token `sub`, `jti`, endpoint, required scope, allow/deny +
  reason. This is the "ship's-log" layer.
Together they answer "who did what, under whose authority, and were they allowed" from one place.

---

## Demo scenarios (the runner must show all of these)

1. **Happy path** — `lyra` (registered `mail.*`, `calendar.read`) requests `mail.send`, gets it,
   sends mail → `200`. Both logs show it.
2. **Ceiling holds** — `lyra` requests `ledger.transfer`. Not registered → mint refuses the scope →
   `lyra` never holds it. Shows the provisioning ceiling. (Even if she somehow called `ledger`, the
   `aud`/scope check would `403`.)
3. **Least privilege** — `lyra` needs only `mail.send` for the task and requests only that, not her
   full ceiling. Narrator notes: good agents request the minimum.
4. **Attenuation** — `lyra` holds `{mail.read, mail.send}`, spawns sub-agent `scribe`, token-exchange
   down to `{mail.read}`. `scribe` reads mail `200`, attempts `mail.send` → `403`. `act` chain shows
   the delegation. A superset exchange request is rejected.
5. **Kill switch** — revoke `lyra`'s token mid-run; her next service call → `403` (revoked `jti`).
6. **Expiry** — a token past `exp` → `403`, without any revocation.

---

## Build order (each milestone independently testable — keep feedback tight)

1. Scaffold + `git init` (own repo, remote later). `token` lib: sign/verify EdDSA JWT.
   *Tests:* round-trip; tampered token fails; expired token fails.
2. `mint` with static registry + `/token` + scope intersection + `/jwks`.
   *Tests:* granted = intersection; over-request clamped; unknown client rejected; unregistered
   scope never granted.
3. `mail` service validating tokens offline.
   *Tests:* valid `200`; missing scope `403`; wrong `aud` `403`; expired `403`; bad signature `403`.
4. Add `calendar` + `ledger`. Build `lyra` agent that logs in and calls them.
5. `/token-exchange` attenuation + `act` chain + `scribe` sub-agent.
   *Tests:* subset granted; superset rejected; chain recorded.
6. Two-layer audit log wired through mint and services.
   *Tests:* every grant and access appears with its reason.
7. `/revoke` + kill switch.
   *Tests:* revoked `jti` → `403`.
8. `demo` runner executing all six scenarios and printing both logs.
9. `README.md` + project `CLAUDE.md`. Run `/consolidate` to finish repo hygiene.

---

## Explicitly OUT OF SCOPE (this is a toy — do not build these)

Key rotation; secure key storage / vaults; the OIDC identity layer (ID tokens, userinfo); consent
UIs; mTLS or workload attestation (SPIFFE/SPIRE); high availability; rate limiting; replay defence
beyond `exp` + `jti`; refresh-token rotation; multi-tenant isolation. Note each omission in the
README so the gap between toy and production is honest and visible — "no silent caps."

---

## Pointers

- Gold-demo house style + two-layer log + smart-constructor gates: invoke the `gold-demo` skill.
- Coding standards: `~/.claude/CODING.md`. Commit identity rules: see `~/.claude/CLAUDE.md`
  (author is always `langer.robin@gmail.com`).
- Shared Python venv is `~/pygame_env` (if Python). Do not make a new venv.
- First action: confirm Decision 1 with Robin, then scaffold.
