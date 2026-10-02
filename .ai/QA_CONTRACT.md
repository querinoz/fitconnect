# QA_CONTRACT

Gates (never weakened to reach green)
- `pnpm --filter @fitconnect/web typecheck` → 0 errors
- `pnpm --filter @fitconnect/web test` → all pass (baseline 2026-09-24: 225 files, 831 tests, 11 skipped)
- `node scripts/db-migration-chain-check.mjs` → all migrations apply + all privacy/certification checks pass
- Visual: `node scripts/visual-capture.mjs <baseUrl> design/visual-tests/live [--fixtures design/visual-tests/fixtures]` at 390×844 on the REAL app, then
  `node scripts/visual-compare.mjs design/reference/screens/<ID>.png design/visual-tests/<dir>/<ID>.png design/visual-tests/<ID> --regions design/visual-tests/regions.json --screen <ID>`
  Pass = STRUCTURE mismatchRatio ≤ 0.12 and no structural drift on overlay review. Raw ratio and DYNAMIC_ASSET variance are always reported.

Evidence levels (label every capture)
`LIVE_APP_PROD_AUTH` > `LIVE_APP_DEMO_MODE` > `LIVE_APP_DEMO_MODE+VISUAL_TEST_FIXTURES`. HTML scaffolds (`design/screens/html`) are never evidence.

Do not
- claim E2E / visual parity / production readiness without the artefact path
- delete failing tests, hide console errors, or replace real endpoints with mocks outside tests
