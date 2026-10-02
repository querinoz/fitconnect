# Visual regression matrix — Canva Zenith

Reference (frozen): `design/reference/canva-zenith-reference.jpg` → crops `design/reference/screens/0*_*.png` (239×519).
Implementation: **live Next.js app** (never the HTML scaffolds), Playwright Chromium, DPR 1.
Evidence level: `LIVE_APP_DEMO_MODE` — the real app code with `NEXT_PUBLIC_DEMO_MODE=true` (no authenticated production session is available to agents → H-list).

Gate: **STRUCTURE mismatchRatio ≤ 0.12** (`scripts/visual-compare.mjs --regions design/visual-tests/regions.json`).
`DYNAMIC_ASSET` (photos, basemap, names, metric values, badge art) is reported separately as `DYNAMIC_ASSET_VARIANCE`, never hidden.
`FRAME` (device bezel inside the Canva crop, measured per screen in `regions.json → screenRects`) is excluded.

## Latest run (2026-09-25)

| Screen | 390×844 live | 390×844 + fixtures | 390×916 (Canva aspect) + fixtures | Gate |
| --- | --- | --- | --- | --- |
| 01 FEED | 0.216 | 0.134 – 0.229 (unstable run-to-run) | 0.191 | **FAIL** |
| 02 MAP | 0.147 | 0.156 | 0.140 | **FAIL** |
| 03 TRAIN | 0.143 | 0.139 | 0.151 | **FAIL** |
| 04 ASCEND | 0.094 | 0.095 | 0.099 | **PASS** |

Numbers are STRUCTURE mismatch ratios. Reports: `design/visual-tests/<screen>/<mode>/report.json` + `diff.png` + `overlay.png`.

## Classification of what still differs

| Screen | Class | Delta | Decision |
| --- | --- | --- | --- |
| all | FRAME / geometry | The Canva composite is AI-generated: card margins are asymmetric (e.g. FEED 4 px left / 11 px right in crop pixels) and the mock phone shows ~916 CSS px of height at 390 wide, not 844. | Documented tooling limit. `screenRects` + `--height 916` calibrate what can be calibrated; pixel-exact parity is not achievable against this reference. |
| FEED | DYNAMIC_ASSET | Canva shows a photographic activity post; production shows real posts or the honest `Feed unavailable` / empty state. | Correct behaviour. Fixtures fill the slot for geometry only (`+VISUAL_TEST_FIXTURES`). |
| FEED | STRUCTURE | Post card is taller than Canva (reactions + comments row), which pushes *Your next action* ~40 px lower. | Open — needs a product call on collapsing the social actions row. |
| MAP | DYNAMIC_ASSET | Basemap tiles are unreachable from the sandbox; spot photos do not exist (no stock imagery by rule). | Correct behaviour. |
| MAP | STRUCTURE | Sheet top sits ~20 px lower than Canva when the spot has an access warning / verified line. | Minor. |
| TRAIN | DYNAMIC_ASSET | Recovery has no data source → `NOT CONNECTED` (Canva shows 86 %). Week progress shows real completions (0 here). | Correct behaviour: never fabricated. |
| TRAIN | TYPOGRAPHY | Canva's selected-sport title is ~2 px larger. | Minor. |
| ASCEND | — | Structure within gate. | PASS |

## Identity screens (athlete-first)

`design/visual-tests/live-identity/` — sign-in, sign-up, athlete profile, Become a Coach, and `/coach/dashboard` opened by an athlete (redirected to `/profile/coach`). `capture.json` records a forbidden-copy scan (no "choose your role", "Athlete or Coach?", "continue as coach", "sign up as coach"): **0 hits**.

## Reproduce

```bash
NEXT_PUBLIC_DEMO_MODE=true pnpm --filter @fitconnect/web dev          # :3001
node scripts/visual-capture.mjs http://localhost:3001 design/visual-tests/live
node scripts/visual-capture.mjs http://localhost:3001 design/visual-tests/live-canva-aspect --height 916 --fixtures design/visual-tests/fixtures
node scripts/visual-compare.mjs design/reference/screens/03_TRAIN.png design/visual-tests/live/03_TRAIN.png design/visual-tests/03_TRAIN/live --regions design/visual-tests/regions.json --screen 03_TRAIN
```

Sandboxes without Google Fonts access: add `--fonts <node_modules/@fontsource>` (harness-only font injection). Without Playwright's pinned Chromium: set `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.
