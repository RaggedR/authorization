#!/usr/bin/env bash
# verify.sh — the Definition of Done, mechanised.
#
#   1. type-check and unit tests pass
#   2. the demo replays byte-identically (stdout AND all logs) across two runs
#
# Byte-identical replay is only reachable because every seam is seeded: the ids, the
# clock, AND the Ed25519 signing key (which is nonce-free, so identical claims sign to
# identical bytes — the tokens themselves are stable, not just the logs).
#
# Run from anywhere: ./verify.sh
set -euo pipefail
cd "$(dirname "$0")"

echo "== deno check =="
deno check src/**/*.ts

echo "== deno test =="
deno test --allow-read --allow-write

echo "== determinism: two demo runs must be byte-identical =="
artifacts() {
  cat demo-out/main/audit-log.jsonl demo-out/main/intent-log.jsonl \
      demo-out/expiry/audit-log.jsonl demo-out/expiry/intent-log.jsonl \
      demo-out/alarm/audit-log.jsonl demo-out/alarm/intent-log.jsonl \
      demo-out/main/jwks.json 2>/dev/null || true
}

OUT1="$(deno run --allow-read --allow-write src/demo.ts)"; A="$(artifacts)"
OUT2="$(deno run --allow-read --allow-write src/demo.ts)"; B="$(artifacts)"

if [[ "$OUT1" == "$OUT2" && "$A" == "$B" ]]; then
  echo "PASS: stdout and all logs are byte-identical across two runs."
else
  echo "FAIL: replay is not deterministic." >&2
  diff <(echo "$OUT1") <(echo "$OUT2") || true
  exit 1
fi
