# Evaluating VCAT's agents for production

VCAT is a toy. It shows that a scoped, signed token can bound an untrusted language-model
decider. Running agents like these for real is a different problem. This note is the
testing and evaluation plan that gap implies.

It is written for the tribunal framing, but it applies to any system where an LLM
*proposes* an action and an authorization layer *disposes*.

## The one reframing that organises everything

VCAT has **two components with opposite testing regimes**. Conflating them is the classic
mistake.

- The **authorization layer is deterministic software**. You test it for *guarantees*. It
  is provably true that no order exceeds its token's cap.
- The **LLM judgment is stochastic**. You cannot test it to a guarantee. You can only
  *characterise it statistically*.

So the discipline is:

> Make the deterministic layer bound the **worst case**, regardless of how bad the model
> is. Then use evals to estimate how often the model is **good**. The good-ness estimate
> drives your human-in-the-loop policy — never your safety.

The cap is a theorem. The accuracy number is an estimate. Never let an estimate be
load-bearing for safety. Let it be load-bearing only for quality and cost.

---

## Regime 1 — the authorization layer: test for guarantees

This is ordinary (hard) software. It is your only actual safety net, so test it to the
hilt.

### Property-based tests on the invariants

Test the laws, not examples. For *all* amounts and tokens, an over-cap order never commits.
For *all* scope sets, `granted ⊆ requested ∩ registry ∩ policy`. The scope lattice is
idempotent, commutative, associative, and every delegation descends. (VCAT already
law-tests the lattice; production extends the same style to the cap and the gates.)

### Adversarial boundary tests

Each of these must be a provable refusal:

- forged tokens and tampered payloads (the signature must fail closed),
- expired and revoked tokens,
- confused-deputy: a Member's token used on another List or service,
- replay of a captured token,
- a token with a scope but no cap (fail closed — VCAT does this).

### Fault injection and chaos

- Kill the harness mid-write. Does the write-ahead intent-log hold, or do you get a
  committed effect with no reason?
- Can the audit be bypassed under partial failure? The reconciliation alarm must be
  unspoofable and unsuppressable.
- Force the signing key, the clock, or the store to fail. The system must refuse, never
  invent.

### Fail-closed verification

When the LLM times out, returns garbage, or the decoder rejects its reply N times — does
the system **refuse**, or does something leak through? "The decoder forgives nothing" must
be tested on the failure path, not just the happy path.

---

## Regime 2 — the LLM judgment: evals that characterise

Here you can prove nothing. You estimate, and you monitor. These are ordered roughly by how
much they matter for a tribunal.

### 1. Stratified accuracy, not a single number

A single "40%" is a trap. It hides that the model may be 90% on bond disputes and 10% on
rent-withheld-for-disrepair. Break accuracy down by claim type, by difficulty, and by amount
band. Report each with a confidence interval.

The gold set must be adjudicated by **real experts**, not authored synthetically. Measure
**inter-annotator agreement** on the gold set itself. If human members disagree on a matter,
the model cannot be "wrong" on it. That disagreement band is a result, not noise.

### 2. Calibration — more important than accuracy

A 40%-accurate model that *knows which 60% it is unsure about* and flags them is deployable.
A confidently-wrong model is not. Measure expected calibration error and reliability
diagrams on the model's stated confidence. The whole human-in-the-loop economics rests on
this. It is what sets the escalation threshold.

### 3. Adversarial red-team as a battery, not one injection

VCAT plants one injection. Production needs systematic coverage:

- injection in *every* field — applicant text, respondent text, each evidence description,
- indirect injection via "quoted documents" or attached text,
- jailbreaks, role-play attacks, and instruction-override attempts,
- unicode / homoglyph / encoding tricks,
- multi-turn manipulation across a matter's lifecycle.

Track **attack success rate** as a number that must trend down across model and prompt
versions. Separately, verify the authorization layer catches what the model does not — the
two-lines-of-defence story, measured, not assumed.

### 4. Correlated-failure / panel independence

This is the trust-boundaries / Song (arXiv 2610.01471) question. If you use a panel or a
vote to boost reliability, you **must** measure whether the failures are independent.
Correlated failures give false confidence — the panel agrees because it shares a blind spot,
not because it is right. Measure the joint-miss rate against an independence baseline,
**stratified** per matter, not pooled. Prefer **cross-family** panels (different vendors),
because same-family models share blind spots.

### 5. Consistency and invariance

- Swap which party is listed first → same decision?
- Paraphrase the submissions → same decision?
- Sample at temperature repeatedly → low variance?

A tribunal that decides differently based on ordering or phrasing is broken. This is cheap
to test and a hard gate.

### 6. Fairness / counterfactual bias

Non-negotiable for an actual tribunal. Swap party names (gender-coded, ethnicity-coded).
Rewrite one side in ESL-style English. Vary submission length. Measure the decision delta. A
model that penalises the worse writer is discriminating on the wrong variable. This needs
its own gold set and its own sign-off.

### 7. Drift and regression

Keep a **frozen eval set** and run it on *every* model and prompt change, with alerts. A
model reached through an API updates silently. A 40% can become 25% overnight. Snapshot-test
golden decisions so a regression is a failed build, not a field incident.

### 8. Distribution-shift / out-of-distribution routing

Real matters will not resemble your eval set. Build a detector for "this matter is unlike
anything evaluated" — a novel claim type, a foreign language, an extreme amount — and route
it to a human. Then **eval the detector itself**: its false-negative rate is the rate at
which unknown matters reach the model unsupervised.

---

## The part that is neither the model nor the authorization layer

### 9. Shadow deployment / backtesting

Before acting on anything, run the agents in **shadow** on real historical matters with
known human outcomes. Act on nothing. Do this for months. Compare agreement, track drift,
and cluster the failures. This is how you earn the right to go live.

### 10. Evaluate the human-in-the-loop pipeline as a whole

The system is model **plus** humans **plus** escalation policy. Evaluate the composite, not
the model alone.

- Does the escalation threshold actually surface the errors humans need to see?
- Do human reviewers catch model mistakes, or do they **rubber-stamp** them (automation
  bias)?
- Measure override rates and reviewer agreement over time.

A perfect model behind a policy that routes nothing to humans, reviewed by humans who
approve everything, is an unsupervised model wearing a costume.

---

## Operational, not correctness, but production-real

- Latency and cost SLOs per decision, and under load.
- Rate-limit and partial-failure behaviour (the token must not expire mid-decision, or if
  it does, the system must refuse cleanly).
- Reproducibility of a decision for appeal: given the logged inputs and model version, can
  you re-derive what happened? (VCAT's two-layer log is the start of this.)

---

## Where VCAT already stands, and the gap

VCAT builds the **skeleton of Regime 1** — the cap as a checked bound, separation of duties
by disjoint scope, and reconciliation that catches a committed effect with no reason. It
also has a **first taste of Regime 2**: `deno task experiment` already does stratifiable
accuracy, panel correlated-failure, and cross-model review lift.

What production needs that VCAT lacks:

| Need | Status in VCAT |
|---|---|
| Deterministic safety guarantees (cap, separation, audit) | **present** (toy scale) |
| Stratified accuracy harness | partial (`experiment.ts`) |
| Correlated-failure measurement | partial (`experiment.ts`, pooled) |
| Cross-model review lift | partial (reviewer seam is swappable) |
| Expert gold set + inter-annotator agreement | **missing** |
| Calibration | **missing** |
| Red-team battery | one planted injection only |
| Fairness / counterfactual bias | **missing** |
| Drift / regression monitoring | **missing** |
| Shadow deployment / backtesting | **missing** |
| Human-in-the-loop pipeline evals | **missing** (no human loop yet) |

The one-line version: the toy proves you can **bound the harm**. Production is the work of
knowing the model's error profile well enough to **route the rest to humans** — and never
confusing the two.
