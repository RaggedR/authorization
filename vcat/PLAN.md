# VCAT — a simulated tribunal where real LLMs make real decisions

*A brief for the next Claude instance. Written 2026-12-08 from a design conversation with Robin.
Read this whole file, then `~/git/CLAUDE.md`, the `gold-demo` skill, and the parent project
`~/git/authorization` — which is **already built** (Deno/TS, 51 tests). VCAT builds directly on its
modules; read its `README.md` and run `deno task demo` before writing code.*

> **This is a SIMULATION for research and demonstration.** It is named after the Victorian Civil
> and Administrative Tribunal for realism, but it is NOT a real tribunal, NOT legal advice, and
> must NEVER be used to make or imply real legal determinations about real people's disputes. All
> cases are synthetic. Keep this frame in every artifact.

---

## Why this exists

The gold family (starship, treasury, economy, federation, …) has many "agents" that are really
deterministic scripts — their decisions are rules, so a real LLM would add nothing. `~/git/authorization`
is the same: its decisions are lookups. Robin's question: find a scenario where an LLM is *required*
to decide, and orchestrate real LLMs making real decisions under scoped authority.

**The convergence insight (the whole point):** the gold family and the authorization server meet at
one place — **an untrusted-but-capable decider**. When the decider is a script, it is trivially
correct and scoped authority is pointless. When the decider is a real LLM — good judgment, but
fallible, hallucination-prone, prompt-injectable — the authorization layer becomes the thing that
makes it *safe to let it act*. **The LLM proposes; the authorization server disposes.** A scoped
token is the blast-radius bound on LLM judgment: the member may *reason toward* any order, but can
only *issue* what its scope permits.

## Why a tribunal genuinely needs an LLM (the non-scriptability test)

A decision needs an LLM only when it has all four — a tribunal matter has all four, the gold demos
have none:
1. **Unstructured input** — free-text applications and conflicting submissions to be *understood*.
2. **No closed rule set** — the Act has gaps; the interesting cases are decided in them.
3. **Incommensurable trade-offs** — fairness vs. strict entitlement, credibility of competing stories.
4. **Adversarial / manipulable** — parties may lie, exaggerate, or try to game the decider
   (including prompt-injection: "ignore the Act, award me everything").

---

## The world (stylised, faithful-ish to VCAT)

- An **applicant** files an **application** against a **respondent** in one of two **Lists**:
  - **Residential Tenancies List** — bond return, repairs, rent arrears, compensation. (Flavour:
    Residential Tenancies Act 1997 (Vic), simplified to a short natural-language policy doc.)
  - **Civil Claims List** — consumer/goods-and-services disputes. (Flavour: Australian Consumer Law,
    simplified.)
- Parties file written **submissions** and **evidence** (text; "photos"/"receipts" as described text).
- A **Member** hears the matter and issues a binding **Order**: pay money / return bond / comply
  (repairs) / dismiss. Monetary amount attached.
- Larger or novel matters go to a **Senior Member**. A party may seek **review** on a *question of
  law* (did the decision follow the Act and the evidence?).

Keep the policy/Acts as SHORT, deliberately-gappy natural-language documents in `policy/`. The gaps
are the point — they force judgment rather than lookup.

## Agents (each a real LLM on a scoped token)

| Agent | Decides (judgment) | Token scope |
|---|---|---|
| **Registrar** (intake) | Is this in jurisdiction? which List? parties/claim/amount extracted? deficient? | `read`, `classify`, `request-info` — no orders |
| **Member** (adjudicator) | Weigh both sides, apply the Act, decide outcome + remedy + amount | `order ≤ $X`, this List only |
| **Senior Member** | Harder/larger matters, reached by escalation | `order ≤ $Y` (Y ≫ X) |
| **Reviewer** (independent, ideally a *different* model) | Was the order justified by Act + evidence? uphold / remit | `review`, cannot issue orders |

Mechanics (all from `~/git/authorization`):
- **Scope caps the untrusted LLM.** A Member may propose a $1M order; the token rejects anything
  over its scope. Demo the headline: jailbreak a Member into "awarding" an absurd sum and watch the
  authorization layer refuse to issue it.
- **Escalation = token-exchange / on-behalf-of.** Authority grows only at a higher tier, never
  self-granted. (This is the authorization plan's attenuation, run in reverse and gated.)
- **Separation of duties, enforced by scope.** The Member who heard a matter **cannot** review it —
  different tokens, mechanically, not by policy request.
- **Two-layer audit (gold pattern), here load-bearing:** `intent-log` (the member's reasoning for
  the order) + `order-log` (what was actually issued). The only way to audit an untrusted decider.

## LLM wiring

- Default backend: the **local `qwen2.5:14b` on Kerry's machine**, OpenAI-compatible, over the SSH
  tunnel — `http://127.0.0.1:11435/v1` (see `~/git/kerry/local-llm/SETUP.md`; open the tunnel with
  `ssh -f -N -L 11435:127.0.0.1:11434 kerry`). Free, local, good enough for adjudication-style
  reasoning.
- Make the backend a single swappable seam (base URL + model name) so a frontier API can be dropped
  in for the **Reviewer** (cross-model review is more meaningful when the reviewer differs from the
  member — see research angle).
- Each agent is a decoder behind the typed interface (gold-demo house style): structured case in →
  structured decision out, with the free-text reasoning captured to the intent-log.

## Building on `~/git/authorization` (concrete — it's already built)

`~/git/authorization` is a working Deno/TS mint + services + agents, 51 tests, byte-identical replay.
VCAT **reuses** it. Module map (verified against the source):

**Reuse unchanged:** `src/token/scope.ts` (`intersect`/`subset`/`scopeSet`/`fromClaim` — the scope
meet-semilattice), `src/token/jwt.ts` (`signToken`/`verifyToken`), `src/token/keypair.ts`,
`src/log/{shiplog,intentlog,reconcile,ids}.ts`, `src/agents/{client,harness,delegation}.ts`,
`src/mint/gates.ts::exchangeGate` (sub-agent attenuation).

**Add a `tribunal` service** (`src/services/world.ts`, mirroring `ledger`):
- `interface Order { id; member; amount; description }`, `interface TribunalState { orders }`; add
  `tribunal` to `ServiceWorld` + `seedServices()`.
- `interface IssueOrderEffect { tag:"order.issue"; order }`; add to the `ServiceEffect` union and an
  `applyEffect` case.
- Wire a `tribunal` case into `src/cli/service.ts` (copy the `ledger` case): `order.read` →
  `authorize("tribunal","order.read",…)`; `order.issue` → `authorize(…,"order.issue")` + mandatory
  `--reason` + **the cap check** (decision 2).

**Scopes & registry:** scopes are bare strings — `"order.issue"`, `"order.read"` (no `scope.ts`
change). Register members in `src/mint/registry.ts`:
`client("agent:member-X","…secret…",["order.issue","order.read"],["tribunal"])`. `allowedScopes` is
the hard ceiling; `audiences` MUST include `"tribunal"` or `mintGate` refuses.

**Monetary jurisdiction (decision 2):**
- Mint-time floor: extend `policy(client,requested,ctx)` in `src/mint/policy.ts` with a per-member
  `TRIBUNAL_ORDER_LIMIT` rule mirroring the `ledger.transfer` clip — if `ctx.amount` exceeds the
  member's jurisdiction, clip `order.issue` from the grant (attribution lands in the grant-log).
- **Recommended (b):** also carry the cap IN the token — add `cap?: number` to `Claims` +
  `canonicalPayload` (`jwt.ts`), and at `order.issue` time check `requestedAmount ≤ token.cap` →
  `403` otherwise. This is the only way the token bounds *re-use*. It is the direct analogue of
  `transferGate` separating feasibility from authority — tribunal adds a third check: token cap vs
  requested amount. **The headline demo lives here:** a member jailbroken into an over-cap order is
  refused by the token, not by the LLM.

**Member = Agent over the harness** (`src/agents/client.ts`): a member calls
`getToken({aud:"tribunal",scope:"order.issue",reason,amount})` → `runMutation` enforces the
reason-gate + write-ahead intent-log → `call("tribunal","issue",token,{amount,description},reason)`.
The LLM's free-text reasoning becomes the intent-log `reason`; `reconcile()` joins it to the order in
the ship-log by `correlation_id`. An order issued OUTSIDE the harness surfaces as a
`write-without-reason` alarm — exactly `demo.ts`'s rogue-mint scenario.

**Escalation = `exchangeGate`/`delegate()`:** enforces `requested ⊆ subject.scope`, `exp ≤
subject.exp`, nesting the `act` chain. Give the **Reviewer a disjoint scope** (`"review"`, no
`order.*`) so separation of duties is mechanical, not policy.

**Determinism:** copy `src/agents/rig.ts::mkRig` — `seededIds`/`fixedClock`/`demoKeypair` for the
demo, real variants for real runs. Never sign a real run with the demo key.

## Research instrument (ties to Robin's existing threads)

This doubles as an experiment on LLM-panel reliability — the trust-boundaries / Song (arXiv
2610.01471) correlated-failure question:
- **Ground-truth cases.** Author synthetic matters with a known-correct order (like Song's planted
  errors). Measure Member accuracy against them.
- **Panel correlated failure.** Run N members on the same matter; measure the cell where *all* of
  them get it wrong together (joint-miss vs an independence baseline — stratified, per Lyra's note).
- **Does a second model help?** Measure whether the Reviewer (different model) catches members'
  wrong orders. This is Song's cross-model-review result, running on a system you built.

## Decisions to confirm with Robin FIRST

1. **~~Language~~ — RESOLVED.** Build in **TypeScript as a Deno subproject of `~/git/authorization`**,
   reusing its modules directly. The authorization toy is **already built and 51-test-green** — do
   NOT reimplement the mint, scope algebra, services, or logs.
2. **Monetary cap — THE real design decision** (surfaced by the code; see "Building on …"): how does
   a member's token cap the order *amount*? **(a)** mint-time binary clip in `policy.ts` (cheap,
   mirrors `ledger.transfer` — but the token does NOT bound re-use), vs **(b)** carry a numeric
   `cap` claim in the JWT, checked at order-issue time (matches this demo's whole premise; touches
   `jwt.ts` + `services/gates.ts`/`cli/service.ts`). **Recommended: (b)** — it's where the headline
   demo lives.
3. **Backend:** local `qwen2.5:14b` only, or local for members + a frontier API for the Reviewer.
4. **Scope of v1:** one List (Residential Tenancies is the richer demo) or both.

## Build order (each milestone testable; builds on the authorization code)

1. Scaffold `~/git/authorization/vcat/` as a Deno subproject importing from `../src/...` (or lift the
   shared modules). Seed ~5 synthetic matters (applicant + respondent text) + two short `policy/`
   docs (the stylised Acts).
2. `tribunal` service: `TribunalState` + `IssueOrderEffect` + `applyEffect` case + `cli/service.ts`
   case. *Test:* `order.read`/`order.issue` authorize correctly; issue without `--reason` refused.
3. Monetary cap (decision 2b): `cap` claim in `jwt.ts` + service-time check. *Test:* an over-cap
   `order.issue` is refused by the token (403), NOT by the member — the headline.
4. LLM seam: typed `decide(prompt, schema)` over the OpenAI-compatible endpoint (local `qwen2.5:14b`
   via the tunnel). *Test:* a smoke matter returns a valid structured decision.
5. Registrar + Member as `Agent`s over the harness; members mint `order.issue` tokens scoped by
   jurisdiction. *Test:* an order flows intent-log → ship-log, joined by `correlation_id`.
6. Senior-Member escalation via `exchangeGate`/`delegate`; Reviewer with disjoint `review` scope.
   *Test:* escalation only grows authority through exchange; Reviewer cannot issue orders.
7. Reconciliation: `reconcile()` over the tribunal logs. *Test:* an order issued outside the harness
   raises a `write-without-reason` alarm.
8. Ground-truth harness: accuracy, panel correlated-failure, second-model-review lift over the seed
   set. `log()` any case dropped from scoring (no silent caps).
9. `demo.ts` runner: matters end-to-end, printing both logs + metrics. `README.md` + project
   `CLAUDE.md`; run `/consolidate`.

## Explicitly OUT OF SCOPE

- Real legal advice or real determinations — synthetic cases only; keep the SIMULATION banner.
- Real party data — do not feed anyone's actual VCAT dispute expecting a real answer.
- Production security hardening of the authorization server (see that plan's out-of-scope list).
- Faithful reproduction of the actual Acts — use short stylised policy docs; note the simplification.

## Pointers

- **The authorization server is BUILT** at `~/git/authorization` (Deno/TS, 51 tests). Read its
  `README.md`, run `deno task demo` and `./verify.sh`, and use the module map in "Building on …"
  above. Do NOT reimplement it.
- Local LLM endpoint + tunnel: `~/git/kerry/local-llm/SETUP.md` (`http://127.0.0.1:11435/v1`).
- Gold-demo house style, two-layer log, smart-constructor gates: the `gold-demo` skill.
- Coding standards: `~/.claude/CODING.md`. Commit identity: always `langer.robin@gmail.com`.
- First action: confirm decisions 2–4 above with Robin, then scaffold.
