#!/usr/bin/env bash
# verify.sh — VCAT's Definition of Done, mechanised.
#
#   1. type-check and the hermetic test suite pass (no network — scripted leaf only)
#   2. the SCRIPTED demo replays byte-identically (stdout AND all logs) across two runs
#
# Byte-identical replay is reachable because the scripted demo seeds every seam — ids,
# clock, AND the Ed25519 key (nonce-free, so identical claims sign to identical bytes).
# The --live demo, smoke, and experiment are deliberately NOT part of this: they touch a
# model and must carry real ids/clock/key, so they are not replayable (and must not be).
#
# Run from anywhere: ./verify.sh
set -euo pipefail
cd "$(dirname "$0")"

echo "== deno check =="
deno task check

echo "== deno test (hermetic) =="
deno task test

echo "== determinism: two scripted demo runs must be byte-identical =="
artifacts() {
  cat demo-out/tribunal/audit-log.jsonl \
      demo-out/tribunal/intent-log.jsonl \
      demo-out/tribunal/tribunal-state.json \
      demo-out/tribunal/jwks.json 2>/dev/null || true
}

OUT1="$(deno task demo)"; A="$(artifacts)"
OUT2="$(deno task demo)"; B="$(artifacts)"

if [[ "$OUT1" == "$OUT2" && "$A" == "$B" ]]; then
  echo "PASS: stdout and all logs are byte-identical across two runs."
else
  echo "FAIL: replay is not deterministic." >&2
  diff <(echo "$OUT1") <(echo "$OUT2") || true
  exit 1
fi
