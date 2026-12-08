# Zenith live progress

Updated: 2026-12-08. Branch `feat/zenith-complete-redesign-2026`. Production remains NO-GO. The remodel is not complete.

Canonical handoff scorecard: [`docs/automation/ZENITH_HANDOFF.md`](./ZENITH_HANDOFF.md).

## Pass from HEAD `527e2374` (worker hang fix + waist/identity)

| Check | Result |
|---|---|
| Worker hang root | Playwright `hasWorkerErrors` after `worker-2 … force-killed` (default 5m `PWTEST_CHILD_PROCESS_TIMEOUT`) with **0 failed tests** |
| Fix | `serviceWorkers: "block"`; dual-tab `safeCloseContext` + try/finally; timeout bound 60s; webServer `pnpm --filter @fitconnect/web dev` (avoid root turbo early exit) |
| Medium e2e | **24 passed · 0 failed · 3 skipped · EXIT=0** (1.9m) — `qa/evidence/e2e-worker-hang-medium2.log` |
| Ref 1 | Identity voltline polish — still **partial** (not done) — `rail-ref1-identity-polish-1440x900.png` |
| Ref 2 | Deeper waist `0.38`/`0.62` + float — CSS-clip limit remains — `rail-ref2-waist-deeper-1440x900.png` |
| Ref 3 | Unchanged — true liquid **missing** |
| Ref 4/5 | Hierarchy + 14-module density held — `dashboard-ref4-hangfix-*`, `modules-ref5-hangfix-*` |
| Unit | shell elite **13/13 PASS** |
| Full e2e this turn | Not re-run (prior 204/0/12 exit 1); medium EXIT=0 validates hang fix |
| Android / Wear / iOS runtime | **NOT_RUNTIME_VERIFIED** |

### Honest five-reference scorecard

| Ref | Status |
|---|---|
| 1 AI SideBar | **partial** (nearer done) — not done |
| 2 Curved waist | **partial** (nearer done) — CSS-clip limit |
| 3 Blur vs liquid | **partial** — liquid **missing** |
| 4 Dashboard density | **partial** (nearer done) |
| 5 Modules catalog | **partial** (nearer done) |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `c9ef8149` (full e2e + refs 1/2/4/5 polish)

| Check | Result |
|---|---|
| Full e2e (`pnpm test:e2e`, workers=2, reuseExistingServer `:3001`) | **204 passed · 0 failed · 12 skipped** (25.0m). Log: `qa/evidence/e2e-full-suite-post-stabilize.log` |
| Process exit | **exit 1** from worker-2 force-kill after stop (non-test infra) — **not** counted as failed tests |
| Serial-recheck | **N/A** — no failing tests; prior flake trio all **ok** this run |
| Skips | **12 = BLOCKED_ENV** (not PASS) |
| Ref 1/2 polish | Always-on nav tooltips/`aria-label`; compact 3-char group labels when collapsed — `qa/evidence/zenith-rail/rail-ref1-collapse-tooltips-1440x900.png`, `rail-ref2-collapse-labels-1440x900.png` |
| Ref 4 polish | Secondary Recovery status chip + Sessions/Quick Actions hierarchy — `qa/evidence/zenith-dashboard/dashboard-ref4-polish-1440x900.png` |
| Ref 5 polish | Catalog 8→14 modules + status filters + count — `qa/evidence/zenith-modules/modules-ref5-density-1440x900.png` |
| Unit | modules-catalog + shell elite → **14/14 PASS** |
| Android / Wear / iOS runtime | Still **NOT_RUNTIME_VERIFIED** |

### Honest five-reference scorecard

| Ref | Status |
|---|---|
| 1 AI SideBar | **partial** (nearer done) |
| 2 Curved waist | **partial** (nearer done) — not 3D liquid |
| 3 Blur vs liquid | **partial** — true liquid still **missing** |
| 4 Dashboard density | **partial** (nearer done) |
| 5 Modules catalog | **partial** (nearer done) |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `3baee153` (stabilize 3 flakes + glass honesty)

| Check | Result |
|---|---|
| Flake fixes | Skip splash in demo auth (`fc-intro-seen`); wait `zenith-bottom-bar`; `getWithRetry` for health + MCP (same body assertions) |
| Recheck workers=2 | **9/9 PASS** (`qa/evidence/e2e-flake-stabilize-w2-handoff2.log`) |
| Recheck workers=1 | **9/9 PASS** (`qa/evidence/e2e-flake-stabilize-w1-handoff2.log`) |
| Ref 3 visual | Thicker L2 rim + explicit **Missing — true liquid** badge — `qa/evidence/zenith-glass/glass-lab-missing-liquid-1440x900.png` |
| Unit | `glass-lab.test.tsx` → **2/2 PASS** |
| Android / Wear / iOS runtime | Still **NOT_RUNTIME_VERIFIED** |

### Honest five-reference scorecard

| Ref | Status |
|---|---|
| 1 AI SideBar | **partial** (nearer done) |
| 2 Curved waist | **partial** (nearer done) |
| 3 Blur vs liquid | **partial** — true liquid still **missing** (honest badge) |
| 4 Dashboard density | **partial** (nearer done) |
| 5 Modules catalog | **partial** (nearer done) |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `2a98894a` (full e2e + handoff scorecard)

| Check | Result |
|---|---|
| Full e2e (`pnpm test:e2e`, workers=2, reuseExistingServer `:3001`) | **201 passed · 3 failed · 12 skipped** (22.6m). Log: `qa/evidence/e2e-full-suite-handoff.log` |
| Failures (names) | (1) `authenticated-nav` Primary dock not visible [mobile-chrome]; (2) `smoke` health timeout [mobile-chrome]; (3) `v85` MCP discover `ECONNRESET` [desktop-chrome] |
| Serial recheck (`--workers=1`, those 3 specs × projects) | **9/9 PASS** (`qa/evidence/e2e-serial-recheck-handoff.log`) — load flakes, not rail/Modules regressions |
| Skips | **12 = BLOCKED_ENV** (not PASS) |
| Polish | Collapse control `aria-label` + `title` for expand/collapse |
| Handoff | `docs/automation/ZENITH_HANDOFF.md` — five refs, platforms, tests, blockers |
| Android / Wear / iOS runtime | Assemble log SUCCESS earlier; runtime still **NOT_RUNTIME_VERIFIED** |

### Honest five-reference scorecard

| Ref | Status |
|---|---|
| 1 AI SideBar | **partial** (nearer done) |
| 2 Curved waist | **partial** (nearer done) — not 3D liquid |
| 3 Blur vs liquid | **partial** — true liquid **missing** |
| 4 Dashboard density | **partial** (nearer done) |
| 5 Modules catalog | **partial** (nearer done) |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `1fd2b5ae` (ref 2 waist material + Modules nav + glass clarity)

| Check | Result |
|---|---|
| Ref 2 curved rail | Stronger mid-waist (`0.30`/`0.70`), floating edge gap (`ml-5` / CSS margin), asymmetric specular + thicker translucent dark plate, opaque/`prefers-contrast` fallback. |
| Evidence rail | `qa/evidence/zenith-rail/rail-ref2-before-1440x900.png` → `rail-ref2-after-1440x900.png` |
| Ref 5 Modules chrome | `/zenith-os` labeled **Modules** under Overview in rail IA + command palette (`Modules` keywords). Catalog filters/selection/CTA unchanged. |
| Evidence modules | `qa/evidence/zenith-modules/modules-nav-before-1440x900.png` → `modules-nav-after-1440x900.png` |
| Ref 3 Glass lab | Clarity note: L1 legible / L2 material-demo only — not true liquid. Shot: `qa/evidence/zenith-glass/glass-lab-clarity-ref3-1440x900.png` |
| Unit | authenticated-nav + modules-catalog + glass-lab → **PASS** (8 tests scoped) |
| E2E | `authenticated-nav` desktop-chrome → **PASS** |
| Android / Wear / iOS runtime | Still **NOT_RUNTIME_VERIFIED** |

### Honest five-reference scorecard

| Ref | Target | Status |
|---|---|---|
| 1 | Ai SideBar glass depth / IA chrome | **partial→nearer done** — identity/Persona/Command/groups/collapse landed |
| 2 | Curved Sidebar V2 waist silhouette | **partial→nearer done** — stronger waist + float + asymmetric specular; still CSS clip, not 3D liquid |
| 3 | CSS blur vs real liquid glass | **partial** — blur≠liquid + clarity note; true liquid still **missing** |
| 4 | Glassy dashboard composition | **partial→nearer done** — primary telemetry + secondary recovery/sessions |
| 5 | Modules / density catalog | **partial→nearer done** — Modules first-class in Overview rail + command palette; full product-shell remodel incomplete |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `7f6c7120` (ref 1 rail + ref 4 dashboard)

| Check | Result |
|---|---|
| Ref 1 AI SideBar | Identity avatar top; Persona + Command near top; Overview/Training/Performance/Community/System(+Workspace/Admin) headings; active pill; System in nav; Profile pin + collapse with tooltips. No fake badges. Role filtering kept. |
| Evidence rail | `qa/evidence/zenith-rail/rail-ref1-before-1440x900.png` → `rail-ref1-after-1440x900.png` |
| Ref 4 dashboard | Wide primary `eos-surface-plate` telemetry (7/8); secondary recovery (honest NOT_CONNECTED) + sessions + actions; larger gaps; no invented HR/readiness. |
| Evidence dash | `qa/evidence/zenith-dashboard/dashboard-ref4-before-1440x900.png` → `dashboard-ref4-after-1440x900.png` |
| Unit | `authenticated-nav` + `athlete-os-dashboard` (+ IA) → **14/14** then **6/6** scoped PASS |
| E2E | `authenticated-nav` desktop-chrome → **PASS**; earlier 2/3 then fixed `/profile` inside nav |
| Android / Wear / iOS runtime | Still **NOT_RUNTIME_VERIFIED** |

### Honest five-reference scorecard

| Ref | Target | Status |
|---|---|---|
| 1 | Ai SideBar glass depth / IA chrome | **partial→nearer done** — identity/Persona/Command/groups/active/account/collapse landed; still not liquid-refraction glass |
| 2 | Curved Sidebar V2 waist silhouette | **partial** — waist + rim; not 3D liquid |
| 3 | CSS blur vs real liquid glass | **partial** — blur≠liquid lab; true liquid still missing |
| 4 | Glassy dashboard composition | **partial→nearer done** — primary telemetry + secondary recovery/sessions; polish vs refs incomplete |
| 5 | Modules / density catalog | **partial** — `/zenith-os` Modules catalog; full shell remodel incomplete |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `f5cd8fc5` (modules density + glass lab ref 3)

| Check | Result |
|---|---|
| Modules catalog (ref 5) | `/zenith-os` Modules grid: 8 domains (Training, Recovery, Map, Community, Nutrition, Persona, Marketplace, System), category filters, selection, contextual Open. Honest empty/experimental statuses — no invented metrics/money/coaches. |
| Evidence modules | Before = prior `/zenith-os` without catalog (`modules-before-1440x900.png` from earlier glass-lab shot). After = `modules-after-1440x900.png` |
| Glass lab (ref 3) | Side-by-side **Blur ≠ liquid**; L2 thicker rim + stronger feImage displacement of same backdrop URL; EXPERIMENTAL badge kept; still not live page refraction. |
| Evidence glass | Before = prior lab (`glass-lab-before-ref3-1440x900.png`). After = `glass-lab-after-ref3-1440x900.png` (blur≠liquid strip + L2) |
| Unit | `modules-catalog.test.tsx` + `glass-lab.test.tsx` → **3/3 PASS** |
| Android / Wear / iOS runtime | Still **NOT_RUNTIME_VERIFIED** |

### Honest five-reference scorecard

| Ref | Target | Status |
|---|---|---|
| 1 | Ai SideBar glass depth / edge light | **partial** — rail specular/blur; not liquid refraction |
| 2 | Curved Sidebar V2 waist silhouette | **partial** — deepened waist + rim; still CSS clip, not 3D liquid |
| 3 | CSS blur vs real liquid glass | **partial** — blur≠liquid compare + experimental feImage thickness; true liquid/refraction still **missing** |
| 4 | Glassy dashboard composition | **partial** — 12-col / surface-plate / honest empties; polish incomplete |
| 5 | Modules / density multi-card catalog | **partial** — Modules catalog on `/zenith-os` (filters + selection + open); full product-shell density remodel still incomplete |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `2a8da05b` (flake stabilize + rail waist deepen)

| Check | Result |
|---|---|
| Flake root causes | Showcase tabs delayed `aria-selected` until fragment fetch (worker load) → optimistic `setActive`. Profile full-menu clicked before `/profile` settled → wait URL + visible. |
| Recheck workers=2 (2 specs × 3 projects) | **6/6 PASS** (`qa/evidence/e2e-flake-stabilize-workers2.log`) |
| Recheck workers=1 | **6/6 PASS** (`qa/evidence/e2e-flake-stabilize-workers1.log`) |
| Curved rail (refs 1–2) | Deeper mid-waist pinch (`0.24`/`0.76`) + brighter specular/side-edge glass. Before: `qa/evidence/zenith-rail/rail-waist-before-1440x900.png` (prior glass pass). After: `rail-waist-after-1440x900.png` |
| Unit | `authenticated-nav.test.tsx` + `zenith-landing.test.tsx` → **18/18 PASS** |
| Android / Wear / iOS runtime | Still **NOT_RUNTIME_VERIFIED** |

### Honest five-reference scorecard

| Ref | Target | Status |
|---|---|---|
| 1 | Ai SideBar glass depth / edge light | **partial** — rail plate specular + blur improved; not liquid-refraction |
| 2 | Curved Sidebar V2 waist silhouette | **partial** — waist deepened this pass; still CSS clip+rim, not true 3D liquid glass |
| 3 | CSS blur vs real liquid glass | **partial** — CSS blur/saturate + experimental `feImage` lab; liquid glass **missing** |
| 4 | Glassy dashboard composition | **partial** — 12-col / surface-plate / honest empties; polish vs refs incomplete |
| 5 | Full dashboard density / multi-card glass | **missing** — Feed/Map/Ascend exist; not ref-parity remodel |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `e112defe` (e2e worker harden + tablet/a11y)

| Check | Result |
|---|---|
| Playwright harden | Local `timeout` 90s, `expect` 15s, `workers: 2` (was 4), `actionTimeout` 20s, `navigationTimeout` 45s; `reuseExistingServer` unchanged |
| Full e2e (`pnpm test:e2e`, reuseExistingServer `:3001`) | **202 passed · 2 failed · 12 skipped** (16.2m). Log: `qa/evidence/e2e-full-suite-workers2.log` |
| Full-suite failures (names) | (1) `authenticated-nav` athlete sidebar / full menu — `profile-full-menu` click timeout [mobile-chrome]; (2) `landing-motion` showcase keyboard ArrowRight stayed on "Train" [mobile-chrome] |
| Serial recheck (`--workers=1`, those 2 specs × 3 projects) | **6/6 PASS** (`qa/evidence/e2e-serial-recheck-workers2-failures.log`) — load flakes, not product regressions |
| Tablet + a11y | 768×1024 + 1024×768 Feed / Dashboard / Map → `qa/evidence/zenith-tablet/*.png` + `a11y-report.json` |
| A11y fixes | `ShellMain` now has `id="main"` (skip-link target); skip-link voltline focus styles; `.eos-surface-plate` `:focus-visible` ring + min 44px interactive children; reduced-motion still honored (`a11y-report`: skip/main/focus/reducedMotion true, undersizedTargets []) |
| Unit | `elite-shell.test.tsx` → **4/4 PASS** (includes `#main` assertion) |
| Android / Wear / iOS runtime | Still **NOT_RUNTIME_VERIFIED** |

### Honest status vs five references

| Reference | Status |
|---|---|
| 1. Curved rail glass | Landed earlier; still the desktop chrome SoT — not reopened this pass |
| 2. Persona sheet glass | Landed earlier; multimodal companion still incomplete vs product vision |
| 3. Glass lab / surface-plate | Shared plate focus rings + hit targets tightened this pass; lab experimental `feImage` unchanged |
| 4. Dashboard / Ascend composition | Tablet shots show honest `NOT_CONNECTED`; desktop 12-col exists — remodel polish incomplete |
| 5. Feed / Map / 4+FAB mobile chrome | Tablet Feed + Map captured; Map still honest “spots unavailable”; device runtime unverified |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `76a2eed0` (full e2e + Coach desktop glass)

| Check | Result |
|---|---|
| Full e2e (`pnpm test:e2e`, reuseExistingServer `:3001`) | From log: **~191 passed · 12 failed · 12 skipped** (suite finished tests then hung on teardown; runner killed). Failures were multi-worker timeouts/load (map-tiles, nav, live-session, morning-handshake, booking, landing-motion, perf-startup, safari auth) — **not** clearly caused by this turn’s Coach UI. Skips = **BLOCKED_ENV** (not PASS). |
| Serial recheck (live-session / morning-handshake / phase9-auth / phase9-booking) | **18/18 PASS** (`qa/evidence/e2e-flake-serial-after-full.log`) |
| Coach desktop | Dashboard `lg:grid-cols-12` bento; roster/sessions 7/5 `eos-surface-plate`. Honest empty alerts/earnings/payouts; seed coach KPIs zeroed (`—` / 0); roster map count from real `athleteCount` (no invented 34). |
| Unit | coach-os-dashboard + roster/sessions layout + select-coach-metrics → **6/6 PASS** |
| Evidence | `qa/evidence/zenith-coach/coach-dashboard-1440x900.png`, `coach-roster-1440x900.png`, `coach-sessions-1440x900.png` |
| Android / Wear / iOS runtime | Still **NOT_RUNTIME_VERIFIED** |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `c6e6ba4a` (mobile QA + e2e flake harden + Help/Appearance/Notifications)

| Check | Result |
|---|---|
| Mobile 390×844 | Feed / Map / TRAIN / Ascend / Profile / Persona — stacked, no horizontal overflow found. Evidence: `qa/evidence/zenith-mobile/*-390x844.png` |
| E2E flake harden | Product: coach roster `Open {name}` → Next `Link`. Helpers: sequential dual-tab open + poll. Specs: Open Inês URL retry, community POST wait, Safari Continue `force` + selected sport assert. |
| Parallel recheck (4 specs × 3 projects) | After harden: **18/18 PASS** (`e2e-flake-parallel-recheck2.log`). Pre-harden parallel was 13/18. |
| Serial recheck `--workers=1` | **18/18 PASS** (`e2e-flake-serial-recheck.log`) |
| Desktop glass | Help + Appearance + Notifications → `eos-surface-plate` / 12-col. Sessions + Nutrition already 12-col. Shots: `qa/evidence/zenith-help/`, `zenith-appearance/`, `zenith-notifications/` |
| Android / Wear / iOS runtime | Still **NOT_RUNTIME_VERIFIED** (no device/Xcode) |

Credential skips remain **BLOCKED_ENV** (not PASS). Production stays NO-GO. Remodel not complete.

## Pass from HEAD `e78c7ce0` (Persona polish + Marketplace + e2e)

| Surface | Change | Evidence 1440×900 |
|---|---|---|
| Persona | Deeper sheet glass + rim chrome aligned with rail/surface-plate; opaque `eos-carbon` fallback; honest no-sensors copy kept | `qa/evidence/zenith-persona/persona-sheet-before-1440x900.png` → `persona-sheet-after-1440x900.png` |
| Marketplace | Asymmetric 12-col / 7+5 with `eos-surface-plate`; empty directory stays empty (no invented coaches) | `qa/evidence/zenith-marketplace/marketplace-before-1440x900.png` → `marketplace-after-1440x900.png` |

| Check | Result |
|---|---|
| Unit | `persona-sheet.test.tsx` + `coaches-directory.test.tsx` → **2/2 PASS** |
| Full e2e (`pnpm test:e2e`, reuseExistingServer `:3001`) | **199 passed · 5 failed · 12 skipped** (12.6m). Failures: worker flakes (auth Open Inês / Find a coach page-closed, community reaction, safari Continue click) — **not** caused by this turn’s UI. Serial recheck `--workers=1` → **18/18 PASS**. Skips = **BLOCKED_ENV** (not PASS). |
| Android / Wear assemble | `:app:assembleDebug` + `:wear:assembleDebug` → **BUILD SUCCESSFUL**. Runtime still **NOT_RUNTIME_VERIFIED**. iOS: no Xcode on this host → **NOT_RUNTIME_VERIFIED**. |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `c7b1cd58` (Map / TRAIN / Ascend / Profile desktop)

Shared `.eos-surface-plate` glass (rail/feed-aligned) + asymmetric 12-col / 7+5 layouts. Honest empty / NOT_CONNECTED / missing HR kept. No invented biometrics.

| Surface | Change | Evidence 1440×900 |
|---|---|---|
| Map | Wide `zenith-map-stage` + rim chrome; spots unavailable banner honest | `qa/evidence/zenith-map/map-before-1440x900.png` → `map-after-1440x900.png` |
| TRAIN | Desktop bento 12-col; readiness/recovery stay missing when missing | `qa/evidence/zenith-train/train-before-1440x900.png` → `train-after-1440x900.png` |
| Ascend | Intelligence 7/5 columns; NOT_CONNECTED vitals intact | `qa/evidence/zenith-ascend/ascend-before-1440x900.png` → `ascend-after-1440x900.png` |
| Profile | Identity + devices + settings grid with `eos-surface-plate` | `qa/evidence/zenith-profile/profile-before-1440x900.png` → `profile-after-1440x900.png` |

| Check | Result |
|---|---|
| Unit (layout) | map + profile + ascend + train → **4 files / 7 tests PASS** |
| Full e2e | Not re-run this pass |
| Marketplace / Persona polish | Remaining gaps |
| Mobile / Wear / iOS runtime | Still **NOT_RUNTIME_VERIFIED** |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `54b62df2` (vitest 3 + tinypool)

| Check | Result |
|---|---|
| Bump | All workspace `vitest` specs → **^3.2.6** (resolved **3.2.7**); `@vitest/coverage-v8` → **^3.2.6** |
| Override | `tinypool` → **^2.1.2** (resolved **2.2.0**) — clears remaining vitest-transitive criticals |
| `pnpm install --frozen-lockfile` | Exit **0** |
| Web unit | **303 files / 1253 tests passed**, 2 files + 11 tests skipped (BLOCKED_ENV RLS) |
| Desktop unit | **6/6 PASS** |
| Re-audit | **0 critical** (was 4). Remaining: 18 low / 81 moderate / 50 high |

Production stays NO-GO. Remodel not complete.

## Pass from HEAD `80eefe8f` (audit remaining criticals)

| Check | Result |
|---|---|
| Before | **6 critical** — `proxy-addr@2.0.7`, Vitest UI (`vitest` findings on web/desktop/`elite-core-wasm`), `tinypool`×2 |
| Compatible fix | Override `proxy-addr@>=2 <3` → **^2.0.8**. Bump `vitest` to **^3.2.6** only on packages already on vitest 3 (`elite-core-wasm`, `strava-integration`) |
| `pnpm install --frozen-lockfile` | Exit **0** |
| After | **4 critical** remaining |
| BLOCKED | `vitest@2.1.9` on `apps/web` + `apps/desktop` — fix needs `>=3.2.6` (major 2→3) |
| BLOCKED | `tinypool@1.1.1` (GHSA-5gmw / GHSA-85c8) via vitest — fix needs `>=2.1.2`; vitest 3/5 still depends on `tinypool ^1.1.1`; forcing 2.x is a breaking major with no upstream support |

### P1 glass / rail / persona milestone (landed, remodel still incomplete)

| Surface | Change | Evidence 1440×900 |
|---|---|---|
| Curved rail | Deeper plate blur (28px + saturate), specular inset edges, brighter/thicker SVG rim | `qa/evidence/zenith-rail/rail-glass-before-1440x900.png` → `rail-glass-after-1440x900.png` |
| Persona sheet | Shared `eos-persona-sheet` glass material (`data-glass=1`), no opaque `#070B14` slab | `qa/evidence/zenith-persona/persona-sheet-before-1440x900.png` → `persona-sheet-after-1440x900.png` |
| Glass lab | Five backdrops unchanged; level 2 title/caption honestly marked experimental `feImage` | `qa/evidence/zenith-glass/glass-lab-after-1440x900.png` |

Unit: `persona-sheet.test.tsx` + `glass-lab.test.tsx` → **2/2 PASS**. Dashboard asymmetric composition not further changed this slice. Production stays NO-GO. Remodel not complete.

### Full Playwright suite (reuseExistingServer `:3001`)

| Run | Result |
|---|---|
| Full suite after e2e product fixes | **198 passed · 6 failed · 12 skipped** (13.0m, exit 1). Failures were load/timeouts (`ERR_ABORTED` Open Inês race, `/feed` goto under workers) |
| Serial recheck of those 6 classes | **10/10 PASS** (`desktop-chrome` + `mobile-safari`, `--workers=1`) |
| Credential skips | Still **BLOCKED_ENV** (12 skips; map-spots / shell mapa / nutrition hub links) — see `docs/qa/E2E_AUTH_SECRETS.md` |
| Product fixes landed | Demo admin `fc-demo-session`; admin KPI zeros on DB error; LOCAL_DEMO community memory path (TD-06); reaction assert via aria-label; Open Inês click-then-wait |

### Android / Wear assemble

`:app:assembleDebug` and `:wear:assembleDebug` → **EXIT 0** on this host. Device/runtime still **NOT_RUNTIME_VERIFIED**. Production stays **NO-GO**. Remodel **not** complete.

## P0 batch (prior — through `80eefe8f`)

HEAD before: `b4dca807`. After: see `git log` — security audit, Android string parity, iOS simulator plist placeholder, Playwright CI pin, then E2E hardening. Push: `feat/zenith-complete-redesign-2026` only. `gh` remains unauthenticated. Main was not touched.

### 1) pnpm audit — original 3 criticals

| Check | Result |
|---|---|
| Before | `next@15.5.25` (GHSA-2464), `cross-spawn@7.0.6`, `websocket-driver@0.7.5` — 3 critical |
| Fix | `next` → `^15.5.28` (resolved **15.5.29**), overrides `cross-spawn@>=7 <8` → **7.1.2**, `websocket-driver@<0.8` → **0.8.3**. Playwright pinned **1.60.0**; CI E2E runner **ubuntu-24.04** + chromium launch assert |
| `pnpm install --frozen-lockfile` | Exit **0** |
| Re-audit | Original three criticals cleared. Remaining advisories still reported (text audit after fix: **158** total, **6 critical** including `proxy-addr`, `tinypool`×2, Vitest UI path, and others). Not claimed zero-critical. Commit `422219b2` |

### 2) StringResourcesParityTest — PASS

Localized map radius (`athlete_map_radius_km`) for pt-PT/en/es. Strengthened key parity across `values` / `values-en` / `values-es` for app, athlete, coach, design-ui. Filled athlete `values-es` gaps via `scripts/sync-athlete-es-strings.mjs` (151 curated kept, 1131 filled from pt-PT). `.\gradlew.bat :app:testDebugUnitTest --tests com.fitconnect.android.i18n.StringResourcesParityTest` → **BUILD SUCCESSFUL**. Commit `9afc0788`.

### 3) iOS GoogleService-Info.plist — PASS (static) / NOT_RUNTIME_VERIFIED

Simulator path copies `GoogleService-Info.plist.example` (`REPLACE_ME`) when the live plist is absent (`scripts/ios-sim-test` + `ios.yml`). TestFlight still injects `IOS_GOOGLE_SERVICE_INFO_PLIST`. `node scripts/check-ios-parity.mjs`, `ios-device-check.mjs`, `check-ios-testflight.mjs` → OK. No Xcode on this Windows host → runtime **NOT_RUNTIME_VERIFIED**. Commit `b36272fd`.

### 4) Playwright CI browser pin — PASS (config)

`.github/workflows/ci.yml` `test-e2e`: `runs-on: ubuntu-24.04`, `@playwright/test` **1.60.0**, `pnpm exec playwright install chromium --with-deps`, plus a launch assert before specs. E2E is not marked done for CI until a green Actions run is read (`gh` still unauthenticated).

### 5) Targeted E2E retest — PASS (69/69)

Against `http://localhost:3001` (demo LOCAL_DEMO), Node 22.23.5:

`pnpm exec playwright test --project=mobile-chrome --project=desktop-chrome --project=mobile-safari tests/e2e/train-journey.spec.ts tests/e2e/live-session.spec.ts tests/e2e/morning-handshake.spec.ts tests/e2e/phase9-booking.spec.ts tests/e2e/visual-regression.spec.ts tests/e2e/landing-motion.spec.ts --workers=2`

**69 passed (7.5m), exit 0.** Fixes: WebKit scroll via `window.scrollBy` (mouse.wheel NOT_SUPPORTED), train-journey wait between gotos, demo open helper race soft-reload + Open Inês wait, booking dialog waits + LOCAL_DEMO memory fallback when configured DB is unreachable, win32 pixel snapshots gated to linux-only (`NOT_BASELINE_REVIEWED` — no blind snapshot update). Assertions not weakened. Product hrefs unchanged.

Full suite was **not** rerun this pass; prior full run was 159/21/36. Remaining suite risk outside these files is unverified.

### 6) Credential skips — BLOCKED_ENV (docs)

`docs/qa/E2E_AUTH_SECRETS.md` lists `FC_E2E_EMAIL`, `FC_E2E_PASSWORD`, `FC_E2E_COACH_EMAIL`, `FC_E2E_COACH_PASSWORD`. Real-account specs still skip without them. `signInDemo` now falls back to LOCAL_DEMO `__FC_DEMO_USER__` when those secrets are absent (no secrets in code).

Android/Wear/iOS device runtime: still **NOT_RUNTIME_VERIFIED**. Production stays **NO-GO**. The remodel is **not** complete.

## Prior Playwright full suite (historical)

Exit code **1**. **159 passed, 21 failed, 36 skipped**. The six failure classes above were the recorded set; targeted retest after fixes is in the P0 batch section.

## Desktop dashboard composition — not a finished remodel

Inside the elite shell, `AthleteOsDashboard` uses a 12-column grid from `lg`. The readiness hero is the wide primary panel (`lg:col-span-7 xl:col-span-8`, `#dashboard-primary-panel`) and keeps the honest `NOT_CONNECTED`, missing HR, and missing sleep states. No scores were invented. The secondary column (`lg:col-span-5 xl:col-span-4`, `#dashboard-desktop-tools`) holds the existing sessions list plus quick actions and profile. That tools block stays `hidden` below `lg`. The map stays a full-width band. `ActivityFeedLive`, `IntegrationsHub`, and `GamificationPanel` are not mounted in the shell. There is no second sidebar. Below `lg` the page stays one column. The sessions header wraps so the narrower column does not clip its actions.

`pnpm --filter @fitconnect/web exec vitest run components/dashboard/os/athlete-os-dashboard.test.tsx components/dashboard/dashboard-shell.test.tsx` on Node v22.23.5: **exit 0**. 2 files, 3 tests passed (dashboard 1, shell 2). No production build this pass. The dev server on port 3001 was left running.

Screenshot at 1440×900 after the layout rendered: `qa/evidence/zenith-dashboard/athlete-dashboard-1440x900.png` from `http://localhost:3001/dashboard?demo=athlete`.

Still not done: E2E, Android/Wear/iOS runtime, and production. Production stays NO-GO. The remodel is not complete.

## Glass test lab — not a finished remodel

`pnpm --filter @fitconnect/web build` on Node v22.23.5 / pnpm 9.15.9, with no concurrent `next dev` on the same `.next` directory: **exit 0**. `/inbox`, `/map`, and `/insights` were generated. The earlier `PageNotFoundError` ENOENT was a race with the dev server, not a missing page.

The glass lab is on the existing auth-gated `/zenith-os` page. It stays in `PROTECTED_PREFIXES`, the authenticated menu, and `AthleteMenu.WEB_ONLY`. Five backdrops (light interior, dark sport, map, chart, video motion) each show CSS blur, level 1 tint+blur+rim, level 2 `feImage` displacement of that same backdrop file, and opaque carbon. Level 2 is labeled experimental. The old card that displaces its own gradient is named as a self-displacing gradient, not page refraction.

`components/zenith/glass-lab.test.tsx`: 1 passed. Web typecheck after that test import fix: exit 0.

Screenshot at 1440×900: `qa/evidence/zenith-glass/zenith-os-glass-lab-1440x900.png`.

Still not done: dashboard composition, E2E, Android/Wear/iOS runtime, and production. Production stays NO-GO.

## Desktop rail waist — in progress, not a finished remodel

`pnpm build` from the repo root on Node v22.23.5 / pnpm 9.15.9: **exit 1**. Failing package `@fitconnect/web`. Next compiled, then `Failed to collect page data for /inbox` with `PageNotFoundError` ENOENT also for `/map` and `/insights`. Those page files exist. This is not a zenith-os package failure and not the glow-token sync, so it was not patched. The production build removed `apps/web/.next` while dev was listening on port 3001, and that listener then returned 500. A new `pnpm dev` was started on port 3001 so the rail screenshots could be taken.

The desktop rail is no longer only `border-radius`. `AuthenticatedSideRail` clips a translucent plate to a waist path and strokes the same curve with an SVG rim. Opaque carbon remains the fallback when backdrop blur is unavailable or contrast is increased. Athlete destinations, the single active pill, collapse, and the phone bar were left in place.

Screenshots at 1440×900, `http://localhost:3001/feed?demo=athlete`:
- Before: `qa/evidence/zenith-rail/rail-before-1440x900.png`
- After: `qa/evidence/zenith-rail/rail-after-1440x900.png`

Unit tests after the shape change: `authenticated-nav.test.tsx` 4 passed, `elite-shell.test.tsx` 3 passed (7/7).

Still not done: Glass Lab, dashboard composition, E2E, Android/Wear/iOS runtime, and production. Production stays NO-GO.

## P0 lockfile — accepted class committed

HEAD before this pass: `b99dcfccf702b8544791e666f88a9933e13a54b0`. Node v22.23.5 and pnpm 9.15.9. UI was not started. Production remains NO-GO. The remodel is not complete.

| Check | Result |
|---|---|
| `pnpm install --filter @fitconnect/zenith-os` | Exit 0. Diff `pnpm-lock.yaml \| 17 +++++++++++++----`. Added `packages/zenith-os` (`typescript` 5.9.3, `vitest` 2.1.9, both already in the lockfile). Only other version movement: `legacy-javascript` 0.0.3 → 0.0.4 under `@paulirish/trace_engine@0.0.59`. No eslint or recharts version change and no `deprecated` drop on this regeneration. Committed as `dd1d932e2f2e92d6e94ce1af6c2857be29fba8cb` |
| `pnpm install --frozen-lockfile` | Exit 0. `Lockfile is up to date, resolution step is skipped`. Done in 3.9s |
| `pnpm tokens:kotlin` | Exit 0. Rewrote `EliteSurfaceTokens.kt` |
| `pnpm tokens:kotlin:check` | Exit 0. `check OK -- EliteSurfaceTokens.kt is in sync`. Glow alphas now match design-tokens: `glowIris` rgba(108, 99, 255, 0.16) → `0x296C63FF`, `glowVolt` rgba(200, 255, 0, 0.14) → `0x24C8FF00`. Committed as `d85a2dc8ceb44b86a0f09e91ddd6e9c1571a2969` |
| Push | `b99dcfcc..d85a2dc8` to `origin/feat/zenith-complete-redesign-2026`. Main was not pushed |
| `pnpm lint` | Exit 0. Turbo: 1 successful (`@fitconnect/web` next lint). Warnings only, no errors |
| `pnpm typecheck` | Exit 0. Turbo: 8 successful, 8 total, 1m44s |
| `pnpm --filter @fitconnect/web test` | Exit 0. 302 files passed, 2 files skipped. 1252 tests passed, 11 skipped. The 11 skips are `describe.skipIf(!DATABASE_URL \|\| !LIVE_RLS)` in activities RLS, identity RLS, and community Strava. Those 11 are BLOCKED_ENV, not PASS |
| Not run | build, coverage, integration, pact, e2e, lighthouse, Android/Wear Gradle, iOS. `gh` is still unauthenticated, so CI was not re-read. No screenshots. No UI |

Earlier rejected attempts stay in the section below. The accepted diff did not include the eslint/recharts `deprecated` metadata drops.

Next: CI on this SHA is not yet re-read. Visual work stays stopped until that is confirmed, and even then the remodel is not complete. Demo content is still last.

## P0 lockfile — earlier stop, superseded

HEAD at that check: `015893ef75a5590dce2f609f9fc73d049513a713`. That lockfile was not committed.

| Check | Result |
|---|---|
| `gh run list --branch feat/zenith-complete-redesign-2026 --limit 15` | FAIL. `gh auth login` required. CI was not re-read. Prior snapshot stands: Semgrep+Gitleaks run 47963157144 PASS; main CI run 47963157145 FAIL at `pnpm install --frozen-lockfile`; Android Kotlin run 47963156330 FAIL at `pnpm tokens:kotlin:check`; Wear assembleDebug PASS (assemble only); iOS static parity run 47963157131 PASS; iOS simulator was in progress and is not PASS |
| Node | `.nvmrc` is `22`. `packageManager` is `pnpm@9.15.9`. System Node stays `v26.7.0` at `C:\Program Files\nodejs\node.exe`. nvm 1.2.2 already had 25.9.0 and 20.19.0. Installed `22.23.5` under `C:\Users\duhqu\AppData\Local\nvm\v22.23.5` without removing other versions. Lockfile commands used that binary via PATH. Did not run `nvm use` and did not rewrite the lockfile on Node 26 |
| `pnpm install --filter @fitconnect/zenith-os` (Node 22.23.5, pnpm 9.15.9) | Exit 0. Diff `pnpm-lock.yaml \| 17 +++++++++++++----`. Added the `packages/zenith-os` importer (`typescript` ^5.6.3 → 5.9.3, `vitest` ^2.1.9 → 2.1.9, both already in the lockfile). Also bumped transitive `legacy-javascript` 0.0.3 → 0.0.4 under `@paulirish/trace_engine@0.0.59`. Wider than the zenith-os importer. Not committed. Lockfile restored |
| `pnpm install --fix-lockfile --filter @fitconnect/zenith-os --ignore-scripts --offline --prefer-offline` | Exit 0. Diff `pnpm-lock.yaml \| 19 +++++++++++++------`. Same importer plus the `legacy-javascript` bump, and it dropped `deprecated` notes on `eslint@9.39.5` and `recharts@2.15.4`. Still wider. Not committed. Lockfile restored to HEAD |
| `pnpm install --frozen-lockfile` on restored HEAD | Exit 1. `ERR_PNPM_OUTDATED_LOCKFILE`. specifiers in the lockfile `{}` don't match `packages/zenith-os/package.json` `{"typescript":"^5.6.3","vitest":"^2.1.9"}` |
| `pnpm tokens:kotlin` / `pnpm tokens:kotlin:check` | NOT RUN. Frozen install is not green |
| lint, typecheck, test, build, coverage, integration, pact, e2e, lighthouse | NOT RUN. Not SKIPPED-as-PASS |
| Android / Wear / iOS runtime | NOT RUN this pass. No new visual files. No screenshots |

Next: accept or reject the extra lockfile hunks (patch bump of `legacy-javascript` 0.0.3→0.0.4, and the eslint/recharts `deprecated` metadata drops). Do not hand-edit `pnpm-lock.yaml`. Do not start UI or motion until a Node 22 lockfile passes `pnpm install --frozen-lockfile` and `pnpm tokens:kotlin:check`.

| Field | Value |
|---|---|
| Phase | 3 through 8 recorded below. Production is still not a launch |
| 1 Deep audit | Closed in `docs/design/ZENITH_PHASE_01_DEEP_AUDIT.md` |
| 2 Design system | Closed in `docs/design/DESIGN.md`. Inter, floor `#070B14`, voltline `#C8FF00` |
| 3 Global UI | Help is a 7/5 desktop grid and stacks at 390px. Appearance and privacy use the same 12-column split. Wearables use three columns from `lg`. Inbox stays a reading column at `lg:max-w-3xl`. `/zenith-os` is in the account menu and in the server protected prefixes |
| 4 Motion | The web ladder is 150 / 220 / 400 ms and matches `@fitconnect/zenith-os`. Reduced motion zeroes it. No Three.js, Tweakpane, or postprocessing in the app |
| 5 Features | Persona opens as a desktop sheet (`lg:max-w-3xl`) and still says it has no live sensors. Feed, map, train, ascend, profile, sessions, achievements, and nutrition keep their earlier desktop layouts and their honest empty states |
| 6 Mobile and Wear | Android `bottomTabs` stays four destinations; the phone bar matches decision 30. Wear theme already uses Elite surface colors and Inter. No device was attached, so Wear and Android were not launched. iOS cannot run on this Windows host |
| 7 Visual QA | Checked at 1440×900 (Help, Appearance, dashboard, Persona) and 390×844 (Help stacks, phone bar is Feed, Map, TRAIN, Ascend, Profile). Not a full route matrix and not an accessibility audit |
| 8 Production | On `d85a2dc8`: lint exit 0, typecheck 8/8, web unit 1252 passed and 11 DB/RLS skips BLOCKED_ENV. E2E and a production deploy were not run. Production stays NO-GO |
| Problems | `gh` is not authenticated, so the new SHA is not confirmed on GitHub Actions. System Node on PATH is still v26.7.0; Node 22.23.5 was used for install, tokens, lint, typecheck, and web tests. Live RLS tests need `DATABASE_URL` and `LIVE_RLS` |
| Next | Re-read CI when `gh` is authenticated. UI and motion were not started. Demo content is still last, and only as labelled LOCAL_DEMO. It has not been added. The remodel is not complete |

Screenshots for this block: Help at desktop and phone, Appearance at desktop, Persona sheet on desktop.

### P1 Feed editorial column (from `e955e087`)

| Surface | Change | Evidence |
|---|---|---|
| Feed desktop | Sticky `eos-feed-editorial` glass plate; honest empty title/body; real `FeedNextAction`; next-action no longer duplicated in the stream at `lg+` | `qa/evidence/zenith-feed/feed-editorial-before-1440x900.png` → `feed-editorial-after-1440x900.png` |

Unit: `feed-editorial-column.test.tsx` → PASS. No invented posts/HR. Remodel incomplete. Production NO-GO.
