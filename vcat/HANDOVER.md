# VCAT — handover for the next instance

You are picking up VCAT: a simulated tribunal where real local LLMs make real decisions behind
scoped, signed, revocable tokens. **The system AND its evaluation layer are built and green**
(112 tests, byte-identical replay, proven live against `qwen2.5:14b` + a `llama3.1:8b` cross-check).
The whole repo is published: **https://github.com/RaggedR/authorization** (public). `vcat` is a
subdirectory of that repo.

**This session SOLVED the F19 "dismiss" bias** (the obstacle the old handover opened with) — with a
disposition-first decision form, a claim/relief consistency screen, and a cross-model (qwen+llama)
panel that escalates on dissent OR abstention. See §0 for the arc and what is now open.

This file is the fast path in. Read it, then `docs/findings.md` (the real record — F1..F24).

---

## 0. THE GOAL (Robin, 2026-12-08) — read this first, it governs everything

**Target: 100% accuracy — meaning 0% *committed*-wrong, NOT 0% escalated. When in doubt, escalate
to a human.** You do not get there by making the model perfect (accuracy is an estimate; the token
cap and escalation are the guarantees — see `docs/evals.md`, the two-regime principle). You get
there by making every error *escalatable*: route the uncertain to a person so that what the system
*commits* is only what is confidently correct.

**The F19 "dismiss" bias — SOLVED this session.** At bulk scale ~60% of errors were one behaviour:
the model wouldn't say "dismiss," ordering something anyway. The fix was NOT a better prompt (a
neutral prompt nudge moved only 3 of 11 no-breach-repair cases); it was STRUCTURAL and layered:

1. **v2 decision form** (`VCAT_MEMBER_FORM=v2`, `decision.ts`). The old `outcome` enum mixed one
   disposition (`dismiss`) with three relief types, so a repairs claim that FAILED slipped into
   `comply-repairs $0` — a free escape hatch. v2 asks disposition FIRST (`upheld`/`dismissed`),
   relief only when upheld. On the dismiss probe tier (F20): **46% → 92%**, the 8/8 no-breach urgent
   repairs all flip to dismiss (F21). This strips a panel-wide *shared* bias, so it helped WITHOUT a
   second model. (Default is still v1 — v2 is behind the env flag, pending v2 fixtures + a replay
   re-freeze before it becomes the demo default.)
2. **claim/relief screen** (`claimReliefMismatch`, `decision.ts`). A RELIEF outcome must match the
   claim's remedy family (repairs⇒comply-repairs, bond⇒return-bond, rent/comp⇒pay-money; dismiss
   always OK). Catches the residual KIND error (pay-money on a repairs matter — M-0027). KIND, no
   answer key, like `argumentConsistency`.
3. **cross-model panel** (`panel.ts`, `VCAT_PANEL_MODE=1`). qwen + a DIFFERENT family (llama3.1:8b,
   now on Kerry). Commits ONLY on a full, competent, unanimous panel; any disagreement OR abstention
   (a decode-failure, or a ballot the screen rejects) escalates (F23 escalate-on-abstention — a lone
   unchecked vote is never committed). Catches the *lineage*-specific errors v2 can't: qwen's own
   rule-11 mistakes and the two dismiss residuals (M-DIS-0020/0024).

Result (gold, 1 run, v2+screen+panel): **committed-wrong ~0**; cost ~28% escalation (the automation
ceiling). The three layers map onto **Lyra's co-failure bifactor** (she measures exactly this on
AI-reviewer panels): v2 strips the shared *g* factor, the panel catches the *lineage* residual, the
screen catches the shared-*g* KIND error both models make. See the bulletin-board note
`vcat-panel-is-lyra-cofailure-instance` and `docs/findings.md` F19–F24.

**The new frontier (what is still open):**
- **Rule-1 out-of-scope — NOW WIRED (F25).** The relevance **screen** (`src/tribunal/screen.ts`,
  distinct from the claim/relief screen) is wired into `law_eval.ts` behind `VCAT_SCREEN_MODE=1`
  (own seam `VCAT_SCREEN_*`); a non-`ok` verdict ESCALATES to a human (never auto-rejects). After a
  single additive prompt clause naming rule 1's exclusions (lodger-in-owner's-home, homestay,
  short-stay, commercial, co-owner, family), qwen catches **27/27** out-of-scope matters incl.
  **M-JUR-0005** at ~6% (benign) FP. CAVEAT: that recall is IN-SAMPLE — a clean number needs a blind
  red-team corpus + dev/test split (red-team-plan §4). The INJECTION half still needs a different
  screen model to be more than a lower bound. My dismiss tier is MERITS dismissals, deliberately NOT
  jurisdiction — the screen is the jurisdiction layer.
- **Escalation is high (~28%)** because llama-8b abstains often. A *stronger* second model lowers it
  without lowering safety; NEVER lower it by committing the lone vote (that was the rejected
  fall-back policy — F23).
- **The ~293 capstone ran to 246/293** (tunnel dropped at 246; F24): committed-wrong **1.2%** under
  escalate-on-abstention (3 survivors, all shared-*g*: a mixed-matter sever gap M-RPR-015, a
  de-minimis fixture M-RPR-016, an out-of-scope miss M-JUR-0005), escalation ~44%. Fall-back would
  commit ~4× more wrong. A clean 293 needs `autossh -M 0` + per-matter network-error handling (both
  still to do — a dead tunnel currently aborts the whole sweep).

Governing principle for any new gate (unchanged, it governs): **false-positive escalations are
cheap (a human glance), false-negative commits are not. When unsure, escalate.**

---

## 1. Where things are (what this session built on top of the toy)

The toy (scoped tokens, offline verify, two-layer audit, the cap) was already here. This session
built the **evaluation + decision-quality layer**. The defence-in-depth pipeline now is:

```
triage (regex: injection shapes + value-at-risk)              [src/tribunal/triage.ts]
  → relevance screen (model: in scope? injection?) non-ok ⇒ HUMAN  [WIRED: VCAT_SCREEN_MODE=1] [screen.ts]
    → Member decides: v2 disposition-first form (upheld/dismissed → relief)      [decision.ts]
       - cited rule numbers (referential to policy/rules.ts); lineItems; amount = Σ deltas
       - argumentConsistency (rule↔amount) + claimReliefMismatch (claimType↔relief) — KIND checks
    → 3-strike decode/consistency failure ⇒ adjudicate() ESCALATES               [src/llm/decide.ts]
    → PANEL (VCAT_PANEL_MODE=1): qwen + llama; commit only on a full unanimous panel,   [panel.ts]
       any dissent OR abstention (decode-fail / screen-reject) ⇒ ESCALATE (F23)
    → review gate: decision rests on a known-weak rule (rule 11) ⇒ human       [restsOnReviewRule]
      → token cap refuses an over-cap amount  (the original headline)              [cli/service.ts]
```

Everything deterministic is law-tested; the model seam is measured, not trusted. The panel +
claim/relief screen (F22/F23) and the now-wired relevance screen (F25) are this session's work.
Every built piece is wired; what remains is a BLIND generalization number for the relevance screen
and the injection half (a different screen model).

## 2. The data — two tiers (keep them SEPARATE)

- **Gold (32)**: `src/research/law-cases.ts` (LAW_CASES = matters.ts 5 + extras + the rule-11
  gradient). Hand-verified by a prior instance. The trustworthy measure. Split dev/test in
  `src/research/split.ts` (develop on DEV, measure on TEST, never tune on TEST).
- **Bulk (261)**: `src/research/bulk.ts` (BULK_CASES). Generated by 8 sonnet sub-agents, then each
  independently RE-DERIVED by 8 opus verifiers; 12 culled via a reasoned `CULLED_IDS` map. Bigger,
  noisier answer key — report it SEPARATELY from gold. **Lesson (F18): LLM-generated eval data is
  viable ONLY because a stronger model re-derived each item; the verification is load-bearing.**
- Raw generated files are in `src/research/generated/` (auditable record; culled matters stay there
  but are excluded from BULK_CASES).

## 3. Running the eval (needs the LLM tunnel)

```bash
ssh -f -N -L 11435:127.0.0.1:11434 kerry          # Kerry's ollama tunnel (serves BOTH models)
curl -sS http://127.0.0.1:11435/v1/models         # should list qwen2.5:14b AND llama3.1:8b

deno task test                                     # 112 hermetic tests (no network)
./verify.sh                                        # check + test + byte-identical replay (DoD)
VCAT_SUITE=gold    deno task eval:law              # 32 gold, v1 form (default; ~5 min)
VCAT_SUITE=dismiss deno task eval:law              # 24 merits-dismissal probes (F20)
VCAT_SUITE=bulk    deno task eval:law              # 261 bulk (~45-90 min, out of band)
VCAT_MEMBER_FORM=v2 VCAT_SUITE=gold deno task eval:law                      # v2 form (the dismiss fix)
VCAT_PANEL_MODE=1 VCAT_REVIEWER_MODEL=llama3.1:8b VCAT_MEMBER_FORM=v2 \
  VCAT_SUITE=gold  deno task eval:law              # qwen+llama panel (escalate-on-abstention)

# the capstone (gold+bulk, full stack): a MULTI-HOUR run. Use autossh so a tunnel drop does NOT
# abort it (F24 crashed at 246/293 on a plain-ssh drop); expect ~44% escalation at bulk scale:
autossh -M 0 -f -N -L 11435:127.0.0.1:11434 kerry
VCAT_SCREEN_MODE=1 VCAT_SCREEN_MODEL=qwen2.5:14b VCAT_PANEL_MODE=1 \
  VCAT_REVIEWER_MODEL=llama3.1:8b VCAT_MEMBER_FORM=v2 VCAT_SUITE=all deno task eval:law
```

Env seams: `VCAT_LLM_*` (the Member, default qwen), `VCAT_REVIEWER_*` (the second panellist — point
`VCAT_REVIEWER_MODEL` at a DIFFERENT family, same tunnel, by model name), `VCAT_SCREEN_*` (the
relevance screen model; a different family strengthens the injection half). Switches:
`VCAT_SCREEN_MODE=1` (relevance screen → prints a recall/FP cross-tab), `VCAT_MEMBER_FORM=v2`,
`VCAT_PANEL_MODE=1`, `VCAT_SUITE=gold|dismiss|bulk|all`, `VCAT_SPLIT`.

## 4. Load-bearing facts (don't rediscover these the hard way)

- **Determinism is load-bearing.** Scripted demo + hermetic tests seed ids/clock/key (byte-identical
  replay). Live tasks branch all three seams to real. NEVER sign a live run with the demo key.
- **Don't tune on TEST, and don't tune a fix against the whole suite without a held-out split** —
  that is overfitting, and this session built `split.ts` precisely to catch it. For a clean
  generalization number, have a sub-agent develop the fix seeing ONLY dev, then measure on test
  (what F16 did).
- **The parent `../` stays pristine.** Only three additive edits exist (cap claim, capFor hook,
  deno exclude). If you touch it, run BOTH `../verify.sh` and `./verify.sh`.
- **Commit identity is always `langer.robin@gmail.com`** (hook-enforced). The repo is now public —
  mind what goes in.
- **If you spawn sub-agents**, start each prompt with "First, read ~/.claude/AGENT.md". The
  generate→opus-verify→cull pattern (this session) is the way to scale data honestly.

## 5. Open items (all tracked in docs/findings.md)

- **The capstone is recorded (F24, 246/293 — committed-wrong 1.2%)** but the tunnel dropped at 246.
  Before any future long sweep: `autossh -M 0 -f -N -L 11435:127.0.0.1:11434 kerry`, AND make the
  eval catch a per-matter network error (escalate-that-matter, don't abort — currently `client.ts`
  lets a dead-endpoint error crash the whole run). Then a clean 293 is cheap.
- **Capstone survivors (F24):** M-JUR-0005 → DONE (F25, the wired relevance screen catches it);
  M-RPR-015 → sever out-of-scope sub-claims instead of wholesale dismiss (still open); M-RPR-016 →
  re-review a likely coin-flip fixture (F18, still open).
- **A BLIND generalization number for the relevance screen** (F25 recall is in-sample). Author new
  out-of-scope matters with a sub-agent, split dev/test (`docs/red-team-plan.md` §4), measure recall
  on the held-out half. Then the INJECTION half: point `VCAT_SCREEN_MODEL` at a DIFFERENT family and
  run the red-team suite (per-category detection, FP on benign controls, defence-in-depth).
- **A stronger second panellist** — llama3.1:8b abstains often, driving escalation to ~28%. A
  stronger different-family model lowers the human load WITHOUT committing the lone vote (F23).
- **Promote v2 to the default** (demo + `agents/member.ts`) — needs canned v2 fixtures and a
  byte-identical-replay re-freeze. Until then v2 is eval-only behind `VCAT_MEMBER_FORM=v2`.
- **Review gate precision ~14% at scale** (F19) — escalates all rule-11. Stakes-threshold it.
- **F18 caveat: the repairs bulk set is internally inconsistent** on quantifying proven loss — a
  consistent model can score wrong there. Trust gold for repairs; the bulk % is noisy.
- **Lyra connection** — vcat is a controlled instance of her AI-reviewer co-failure / n_eff work;
  the sharp shared result is "n_eff should RISE under v2 vs v1" (strip a shared factor ⇒ independence
  rises). Note: `~/.claude/tmp/notes/2026-12-08-vcat-panel-is-lyra-cofailure-instance.md`.

The one-line version: the dismiss bias is SOLVED by a layered defence — v2 form strips the shared
bias, the panel catches lineage errors, the claim/relief screen catches the shared KIND error, and
the now-wired relevance screen (F25) catches the rule-1 out-of-scope residual incl. M-JUR-0005 —
committed-wrong ~0 on gold, **1.2% at bulk scale** (F24, pre-screen), at a ~28–44% escalation cost.
The frontier is now a BLIND generalization number for the relevance screen (its F25 recall is
in-sample) plus the injection half (a different screen model), and a stronger second panellist (to
cut escalation volume without committing lone votes).
