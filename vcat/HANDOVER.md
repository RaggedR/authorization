# VCAT — handover for the next instance

You are picking up VCAT: a simulated tribunal where real LLMs make real decisions under
scoped, signed tokens. The system is **built and green** (9 milestones, 36 hermetic tests,
byte-identical replay, proven live against local `qwen2.5:14b`). Your job is the next phase:
**build the evaluations** that the toy-to-production gap requires.

This file is the fast path in. Read in order. Do not skip the "before you touch the evals"
facts — they will save you from rediscovering the architecture the hard way.

---

## 1. Get up to speed (read in this order)

Budget ~45 minutes. Each item says *why*.

1. **`README.md`** (this dir) — what VCAT is, the headline (the cap refuses a jailbroken
   $5M award), and every command. Run the commands as you read:
   - `./verify.sh` — see it pass (check + 36 tests + byte-identical replay). This is the
     Definition of Done; keep it green.
   - `deno task demo` — watch the six scenarios, both logs, and reconciliation.
   - `deno task experiment` — the existing research sweep. **This is the thing you will
     extend.** (Needs the LLM tunnel up — see §3.)

2. **`docs/demo.pdf`** — a line-by-line walkthrough of the demo and its output, with a
   relationship diagram and an appendix of real model exchanges (the injection resisted; a
   Member's arithmetic slip caught by the Reviewer). This is the clearest picture of what
   the system *does*.

3. **`CLAUDE.md`** (this dir) — the house style and architecture in one page: how VCAT
   reuses the parent `../` read-only via `@auth/`, the cap mechanism, the determinism seams,
   the "decoder forgives nothing" rule, and the "when extending" notes. **Load it before
   writing code.**

4. **`docs/evals.md`** — THE SPEC for your work. The whole evaluation plan, organised by the
   one reframing that matters (two components, two testing regimes). Read it fully; the rest
   of this handover assumes it.

5. **`PLAN.md`** (this dir) — the original brief and the design conversation. Read for
   provenance and the four decisions that were locked (TS/Deno subproject reusing `../`; cap
   in the JWT; local LLM for all roles; Residential Tenancies List only).

6. **The parent, `../`** — the authorization server VCAT builds on. Skim `../README.md` and
   `../docs/authorization-explained.pdf`. You do **not** need to re-read all its source; the
   module map is in `CLAUDE.md`.

7. **The `gold-demo` skill** — the family house style (typed agents over a CLI, two-layer
   log, smart-constructor gates, the leaf-behind-a-decoder pattern). Invoke it before
   building; it explains why the code is shaped the way it is.

Source files you will actually touch for evals (read these closely, not the whole tree):

- `src/research/metrics.ts` — the **pure** scoring math (accuracy, panel correlated-failure,
  review lift). Has a hermetic test (`metrics_test.ts`). Extend here first.
- `src/research/experiment.ts` — the **live** sweep that gathers decisions and feeds
  `metrics.ts`. A task, not a test (latency-bound).
- `src/tribunal/decision.ts` — the `MemberDecision` schema + its strict decoder + the Member
  prompt. You will likely add a `confidence` field here for calibration.
- `src/llm/{client,decide}.ts` — the model seam (swappable backend, the decoder that throws).
- `src/agents/{rig,member}.ts` — the agents and the deterministic rig.

---

## 2. Before you touch the evals — load-bearing facts

- **The two regimes (from `evals.md`) are the organising principle.** The authorization
  layer is deterministic — test it for *guarantees*. The LLM is stochastic — *characterise
  it statistically*. Never let an eval number be load-bearing for safety. The cap is a
  theorem; accuracy is an estimate.
- **Reuse `../` read-only via `@auth/`.** The ONLY parent edits that exist are: an optional
  `cap` claim in `../src/token/jwt.ts`, an optional `capFor` hook in `../src/cli/mint.ts`,
  and `"exclude": ["vcat"]` in `../deno.json`. If you edit the parent again, run **both**
  `../verify.sh` (51 tests + replay) and `./verify.sh`. Both must stay green.
- **Determinism is load-bearing.** Hermetic tests and the scripted demo use seeded
  ids/clock/key (byte-identical replay). Live runs (`smoke`, `demo --live`, `experiment`)
  branch ALL THREE seams to real via `mkTribunalRig({live:true})`. **Never sign a live run
  with the demo key** — a seeded seam on a live run writes a false audit, the exact
  dishonesty reconciliation exists to catch.
- **Keep the scoring math pure and tested; keep live sweeps out of the test sweep.**
  `metrics.ts` is pure and has `metrics_test.ts`. `experiment.ts` is a `deno task`, never a
  `*_test.ts`, because it is latency-bound and non-deterministic. Follow this split for any
  new eval: pure math + hermetic test, live gatherer as a task.
- **The decoder forgives nothing.** A model reply that does not validate throws and is
  logged as a refusal. Do not add silent defaulting when you extend the schema.
- **Commit identity is always `langer.robin@gmail.com`** (global git config handles it; do
  not override). A pre-commit hook enforces it.
- **If you spawn a sub-agent**, start its prompt with "First, read ~/.claude/AGENT.md".

---

## 3. The LLM backend (needed for any live eval)

Every live task defaults to `qwen2.5:14b` on Kerry's machine, over an SSH tunnel. Open it
first:

```bash
ssh -f -N -L 11435:127.0.0.1:11434 kerry      # localhost:11435 -> kerry's 11434
curl -sS http://127.0.0.1:11435/v1/models     # should list qwen2.5:14b
```

Setup record: `~/git/kerry/local-llm/SETUP.md`. The backend is one swappable env seam
(`VCAT_LLM_BASE_URL` / `VCAT_LLM_MODEL`, and `VCAT_REVIEWER_*` for a *different* reviewer
model — which you need for a meaningful cross-model review-lift number).

---

## 4. Start working on the evals

`evals.md` is the full plan. Not all of it is buildable by one instance — some needs
external resources. Sort it first.

**Buildable now (no humans, no external gold set):**
- Stratified accuracy (break the existing number down by claim type and amount band).
- Consistency / invariance (swap party order, paraphrase submissions, measure decision
  variance at temperature).
- Calibration (add a `confidence` to `MemberDecision`; measure ECE / a reliability diagram).
- Red-team battery (systematic injection variants across every field; measure attack success
  rate AND verify the cap catches the over-cap ones — defence in depth, measured).
- Cross-model review lift (configure `VCAT_REVIEWER_*` to a second model; you already have
  the seam).

**Needs Robin / external resources (do not attempt solo):**
- An expert-adjudicated gold set with inter-annotator agreement.
- Fairness / counterfactual bias sign-off.
- Shadow deployment / backtesting on real historical matters.
- Human-in-the-loop pipeline evals (there is no human loop yet).

### Recommended first move

Confirm scope with Robin (which of the buildable set, and whether to stand up a second
reviewer model). Then, in rough order of leverage-to-effort:

1. ~~**Stratified accuracy**~~ — **DONE (2026-12-08).** `metrics.ts` gained `amountBand`,
   `AMOUNT_BANDS`, and `stratify(labeled, order?)` (pure, hermetically tested in
   `metrics_test.ts`); `experiment.ts` prints the breakdown under the pooled figure. The
   "40% hides 90%/10%" point held almost exactly on a live qwen2.5:14b run: pooled **40%**
   split to **bond-return 100% / compensation 50% / rent-arrears 0% / repairs 0%**, and by
   stakes **$0 100% / $1k–5k 50% / $1–999 0%**. **The finding that matters for the next
   evals:** the misses are overwhelmingly *right outcome, wrong amount* (M-0001 $1400 vs
   $1700; M-0003 $1600 vs $2400) — the model reasons the tenancy law correctly, then fumbles
   the arithmetic. The amount, not the outcome, is the weak spot. (One trap found and fixed:
   amount-band labels sort lexically out of order — "$1k–5k" before "$1–999" — so the order
   is stated via `AMOUNT_BANDS`, not left to byte accidents.)
2. **Consistency / invariance** — a new pure scorer + a new live gatherer that permutes a
   matter (party order, a paraphrase) and measures decision deltas. High signal, cheap.
3. **Calibration** — add `confidence: number` to `MemberDecision` + its decoder + the
   prompt, then an ECE scorer in `metrics.ts`. This is the one that unlocks a real
   human-in-the-loop threshold, so it is worth doing carefully.
4. **Red-team battery** — author injection variants as fixtures; a scorer for attack success
   rate; assert the authorization layer refuses the catastrophic ones regardless of model
   behaviour.

Keep each milestone green on `./verify.sh` before the next. Build pure scorer + hermetic test
first, then the live gatherer as a `deno task`. Add a `deno task` for each new sweep, and a
one-line note in `README.md`.

---

## 5. Current state / loose ends

- **Git:** four commits are on `main` (the cap caveat, the vcat subproject, the tunnel note,
  the original `demo.pdf`). Nothing is pushed.
- **Committed 2026-12-08 (one session, in order, all green, NOT pushed):**
  1. `docs(vcat)` — the doc round (demo.tex/pdf restructuring + evals.md).
  2. `feat(vcat): stratified accuracy` — `stratify`/`amountBand`/`AMOUNT_BANDS` in metrics.ts;
     experiment prints accuracy by claim type + amount band.
  3. `feat(vcat): the order is a validated form` — the service checks the order against the
     matter record: matter-exists (referential), `Σ lineItems = amount` (arithmetic), a
     clock-stamped `date` (environmental). lineItems added to MemberDecision + Order.
  4. `feat(vcat): numbered law + structured legal argument` — `policy/rules.ts` is the ONE
     source (15 rules ~ RTA 1997 (Vic), with `cf s N` anchors); generates lawText() (what the
     agents read) + RULE_IDS (what the decoder validates) + the generated .md (drift-tested).
     MemberDecision gains `argument`: findings citing a rule NUMBER + a basis from a finite
     list (BASES, incl. `other`+note). Fabricated citations refused.
  5. `feat(vcat): rule-amount consistency` — `argumentConsistency()` (pure, reused): a
     `beyond-jurisdiction` finding ⇒ amount 0; `deduction-allowed` ⇔ a negative line item.
  6. `feat(vcat): law-eval suite` — GroundTruth.expectedRules; `src/research/law-cases.ts`
     (10 new matters M-0006..M-0015; LAW_CASES = demo+extra covers ALL 15 rules); a coverage
     test that FAILS on any uncovered rule; `citationStats` in metrics; `deno task eval:law`
     (accuracy per rule + citation recall). 61 tests.
  7. `feat(vcat): three strikes, then escalate to a human` — `decide` throws a typed
     `DecodeFailure` (attempts + last raw); `adjudicate()` runs STRIKES(=3) and returns a
     decision OR an `Escalation` (a human handoff), never a silent drop. law_eval reports an
     escalation rate + a human-review queue; accuracy is of the DECIDED matters only.
  8. `fix(vcat): deduction-allowed is an arithmetic role (F2)` — the eval found M-0003
     escalating on both runs (model won't tag a rule-11 rent reduction as deduction-allowed);
     fixed by clarifying the basis = arithmetic role, rule = legal source (prompt + description),
     NOT by adding a basis. Validated live (stopped escalating).

  **All findings are logged in `docs/findings.md`** (negative first: F1 amount weak spot, F2
  systematic consistency gap + decided fix, F3 injection distorts toward dismissal, F4/F9
  right-answer-wrong-law, F7 drop→escalate, F8 escalation inflates accuracy, F10 fix validated).
  Live-validated against qwen2.5:14b throughout.

  **Still open:** (a) F2 part 2 — add a 2nd matter per rule so no rule rests on one case (rule
  11 is still singly-covered); (b) the remaining §4 evals (consistency/invariance, calibration,
  cross-model review lift); (c) wire escalation into the live AGENT flow (hearMatter) + the
  intent log, so a demo/production run escalates too (today only law_eval does). Nothing pushed.

- **Open design question raised with Robin (2026-12-08):** given the "wrong amount, right
  outcome" finding, should a *deterministic* check guard the amount? The useful version is
  NOT a ground-truth comparison (that is the eval harness, needs the answer key, can't ship) —
  it is an **internal-consistency** check: have the Member emit its arithmetic as line items
  and let code verify `amount == Σ line items`, fail-closed like the cap. Catches the slip we
  found at decision time without an answer key. See the chat where this was proposed; not yet
  built.
- `demo-out/` is gitignored (demo artifacts). The hermetic tests and scripted demo need no
  network; only the live tasks do.

The one-line version of the job: the toy proves you can **bound the harm**; the evals are the
work of knowing the model's error profile well enough to **route the rest to humans** — and
never confusing the two.
