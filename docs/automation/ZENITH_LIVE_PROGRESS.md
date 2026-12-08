# Zenith live progress

Updated: 2026-12-08. Branch `feat/zenith-complete-redesign-2026`. Production remains NO-GO. The remodel is not complete.

## Two E2E failures checked — not a finished remodel

The full Playwright suite was not rerun. Visual snapshots were not updated. Assertions were not weakened. The other failures stay as recorded in the Playwright section below (morning-handshake timeout, booking dialog, visual diffs, mobile-safari `mouse.wheel`). 21 e2e failures remain. Production stays NO-GO.

**live-session / dashboard error boundary.** Not a stable render throw in `athlete-os-dashboard.tsx` or the shell. The dev server log for that run has Prisma/pg `ENOTFOUND` (`postgres.beuiammeedpovdkmhluw`) and route compiles, and no `TypeError`, `ReferenceError`, or chunk-load error for `/dashboard`. The route boundary only prints a digest, and the failure snapshot had none. A single replay after the suite, same demo athlete, Pixel 7 viewport, `http://localhost:3001/dashboard`: the page rendered `NOT_CONNECTED`, two `Find a coach` links, and `route-error` count 0. Context/nutrition requests returned 500 and were caught; they did not take down the tree. This was a one-off race under the 4-worker suite. No retry loop was added.

**mobile-safari train-journey.** The spec calls `page.goto("/achievements")` and then `page.goto("/coaches")` without waiting for the client router to settle. WebKit reported the second navigation interrupted by a navigation to `/achievements` — the first goto still in flight. The same spec passed on desktop-chrome and mobile-chrome. Product hrefs are unchanged and correct: Coaches is `/coaches` (`authenticated-ia`, command palette). Achievements / phone Ascend is `/achievements`. `dashboardPathForRole("athlete")` is `/dashboard`, not `/achievements`. The spec was not edited.

## Playwright E2E — executed, not a finished remodel

Command from `D:\fitconnect` on Node v22.23.5 / pnpm 9.15.9, with `CI` unset: `pnpm test:e2e`. That is `pnpm --filter @fitconnect/web test:e2e`, which runs `playwright test`. `playwright.config.ts` already uses `baseURL` `http://localhost:3001` and `reuseExistingServer: !process.env.CI`, so the suite reused the dev server on port 3001. It did not start a second Next server and did not delete `apps/web/.next`. Port 3001 was not killed. `pnpm build` was not run.

Exit code **1**. 216 tests in 23 files, 3 projects (mobile-chrome, mobile-safari, desktop-chrome). **159 passed, 21 failed, 36 skipped** (11.2m). Skipped is not PASS.

The 36 skips are BLOCKED_ENV. Twelve tests skip on each project because `FC_E2E_EMAIL` / `FC_E2E_PASSWORD` (and the coach pair) are unset — `signInTestAccount`, `signInDemo`, and the map-spots guard — or because the nutrition link test hits the auth gate without a session (`v9-nutrition-meals-grocery.spec.ts`).

First real failures. None were selectors that assumed the old rectangular rail, the glass lab, or a single dashboard column. No assertion was weakened. No test file was changed.

1. `[mobile-chrome] live-session.spec.ts` — athlete `/dashboard` rendered the route error boundary ("This screen couldn't load"), so the link `Find a coach` was absent. A single replay after the suite loaded the same dashboard with `NOT_CONNECTED` and two `Find a coach` links, and no route error. During the suite the dev log showed Prisma/pg `ENOTFOUND` for tenant `postgres.beuiammeedpovdkmhluw`.
2. `[mobile-chrome] morning-handshake.spec.ts` — 60s timeout; coach page closed while waiting for `/coach/athletes/a-ines` after "Open Inês".
3. `phase9-booking.spec.ts` on mobile-chrome, mobile-safari, and desktop-chrome — dialog text "Session booked" was not found.
4. `visual-regression.spec.ts` — missing win32 snapshots for the landing hero, devices section, and pricing page, plus pixel diffs on discover and pricing (height and content, not the rail or dashboard). Playwright wrote six missing actual PNGs into `visual-regression.spec.ts-snapshots/`. Those files were deleted and were not committed.
5. `[mobile-safari] landing-motion.spec.ts` (four tests) and one devices visual test — `mouse.wheel` is not supported in mobile WebKit.
6. `[mobile-safari] train-journey.spec.ts` — `page.goto("/coaches")` was interrupted by a navigation to `/achievements`.

Android: `adb devices` printed only `List of devices attached`. Android runtime is NOT_RUNTIME_VERIFIED. Wear runtime is NOT_RUNTIME_VERIFIED. No system image was downloaded. iOS on this Windows host is NOT_RUNTIME_VERIFIED (no Xcode). No device screenshots were fabricated.

Production stays NO-GO. The remodel is not complete.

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
