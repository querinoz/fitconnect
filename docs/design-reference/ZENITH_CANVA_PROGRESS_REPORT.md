# FITCONNECT ZENITH
PIXEL-PERFECT RECONSTRUCTION REPORT (checkpoint)

## Reference
Canva: https://www.canva.com/M/MAHWGD2s4NE  
Frozen: `design/reference/canva-zenith-reference.jpg`  
Crops: `design/reference/screens/01_FEED.png` … `04_ASCEND.png`

## Screens reconstructed (structure)
| Screen | Code | HTML scaffold | Diff vs crop |
| --- | --- | --- | --- |
| Feed | Next Action + dock | yes | meanAbsDiff 30.8 FAIL |
| Map | full-bleed SIM | yes | 20.3 FAIL |
| TRAIN | Zenith title | yes | 29.8 FAIL |
| Ascend | Intelligence header | yes | 20.5 FAIL |

Photographic activity cards in Canva crops dominate pixel error; structure + tokens land first.

## Design system
- Tokens: `design/tokens/zenith-visual.ts`, `apps/web/app/zenith-canva.css`
- Figma: https://www.figma.com/design/ZynrYiAZztfSagbTQZotFA
- Components: ZenithGlass, ZenithButton, ZenithMetric, FeedNextAction, EliteMobileDock (ChevronUp), EosTrainActionFab (ChevronUp)

## Android / Web
- Web dock: Feed · Map · Ascend(/dashboard) · Profile + TRAIN FAB
- Android dock: FEED · MAP · DASHBOARD(Ascend) · PROFILE + SportsIntelligenceMapScreen

## Visual regression
- `scripts/visual-compare.mjs` + `pnpm visual:compare`
- Matrix: `design/visual-tests/MATRIX.md`
- Self-check PASS; live auth screenshots pending

## Tests
- Vitest Zenith suite: **8/8 PASS**
- Web `tsc --noEmit`: **PASS**
- Android AthleteNavContractTest: **BUILD SUCCESSFUL**

## Remaining
1. Live Playwright shots of authenticated app at 390×844  
2. Continue pixel patch loop on Feed activity card + Map sheet chrome  
3. Ascend glance rings + nutrition card layout parity  

## Security / data
Real-data rule preserved (UNAVAILABLE / MISSING / NOT_CONNECTED). No migration 016 changes. No DEMO_MODE forced on.
