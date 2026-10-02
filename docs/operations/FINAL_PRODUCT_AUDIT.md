# FINAL PRODUCT AUDIT — FitConnect™ Zenith

Single canonical audit; it replaces every partial status report. Statuses: **READY · READY_WITH_LIMITATION · NOT_READY · BLOCKED · HUMAN_DECISION_REQUIRED**.
Nothing below is claimed without a command, test, capture, hash or deployment id behind it. **No evidence = no PASS.**
Audit date: **2026-09-25** — run *Final production release closure + cinematic multi-sport scene engine + mobile performance*.
Runtime evidence comes from a production build (`next build` + `next start`, `NEXT_PUBLIC_DEMO_MODE=false`) in the cloud sandbox; the tree was then written back to `D:\fitconnect` and md5-verified.

| # | Area | Status |
| --- | --- | --- |
| 1 | Release | **NOT_READY** |
| 2 | Git | HUMAN_DECISION_REQUIRED (H2) |
| 3 | Landing | READY_WITH_LIMITATION |
| 4 | Video system | READY_WITH_LIMITATION (engine complete · no cleared footage) |
| 5 | Sport scenes | READY |
| 6 | Video assets + licensing | HUMAN_DECISION_REQUIRED (**H14 = ASSET_REQUIRED**) |
| 7 | Figma | BLOCKED (H13) |
| 8 | Mobile performance | **NOT_READY** (94 not demonstrated) |
| 9 | Desktop performance | READY |
| 10 | Accessibility | READY |
| 11 | Playwright | READY_WITH_LIMITATION |
| 12 | Web tests | READY |
| 13 | Database | READY_WITH_LIMITATION (H3b, H8) |
| 14 | Firebase / Vercel | HUMAN_DECISION_REQUIRED (H7, H2) |
| 15 | Android | BLOCKED (H4) |
| 16 | WearOS | BLOCKED (H4) |
| 17 | iOS | BLOCKED (H5) |
| 18 | Coach billing | HUMAN_DECISION_REQUIRED (H12) |
| 19 | Security | READY_WITH_LIMITATION |

## 1. Release status

**NOT_READY.** No release candidate is tagged. The web code is green (§12) and production Supabase now carries migrations 033–040 (§13), but: the work is uncommitted (H2), production still serves `c78c2fd` from another branch without Firebase web config (H7), native apps are unbuilt (H4/H5), Coach billing is not configured (H12), the landing has no licensed footage (H14) and the mobile Lighthouse target is not demonstrated (§8).

### Product areas (signed-in app)

Signed-in routes fail closed in the sandbox (`307 → /signin?error=auth_not_configured`: no Firebase web config, no test credentials — H7/H11), so these are verified by code and unit tests, not by an authenticated run.

| Area | Status | Evidence | Remaining |
| --- | --- | --- | --- |
| Feed | BLOCKED (runtime) | Social-first; next action from `/api/v1/training/today`; no fake people | Authenticated E2E (H7/H11) |
| Map | READY_WITH_LIMITATION | `training_spots` + Geoapify proxy; secret spots redacted server-side; **037–039 now in production** (`exact_lat` not readable by `anon`/`authenticated`) | Authenticated E2E; deploy after H2 |
| TRAIN · Ascend · Progression · Profile | BLOCKED (runtime) | Real endpoints; recovery `NOT_CONNECTED` where no source exists | Authenticated E2E |
| Nutrition | READY_WITH_LIMITATION | Server-side route protection; tables from `036` now in production | Authenticated E2E |
| Coach | HUMAN_DECISION_REQUIRED | Entitlement resolver + consent scopes; activation returns `NOT_CONFIGURED` | H12 |
| AI/MCP | READY | Caller-uid scoping; capability from server entitlement (`lib/mcp/gateway.test.ts`); fails closed without auth | — |

## 2. Git state

| Field | Value |
| --- | --- |
| Branch | `feat/fitconnect-roadmap-v10-v11` |
| HEAD | `09ab456` (feat(map): Sports Intelligence Map on training_spots + Geoapify) |
| Working tree (`D:\fitconnect`, after this run's write-back) | **Dirty, uncommitted:** 180 modified · 35 deleted · 288 untracked. `git diff --shortstat HEAD` = **213 files, +3,620 / −5,038** — identical on the device and in the cloud clone, and the 185 files written back this run were md5-verified one by one. Untracked includes device-only QA evidence under `docs/qa/` that this run did not touch |
| Commits by agents | **None.** Committing from the cloud session is refused by the environment's git policy, and the device bridge cannot write `.git`; pushing to `querinoz/fitconnect` needs the Claude GitHub App (not installed). Owner commits (H2). |
| Line endings | `.gitattributes` (`* text=auto`, LF for `*.sh`/`gradlew`, CRLF for `*.bat`/`*.cmd`, binaries marked). Owner step before committing: `git add --renormalize .` |
| Dependencies | `package.json` overrides + `pnpm-lock.yaml` changed (§19): `pnpm install` after pulling |
| RC tag | None |

### Cleanup this run

| Action | Items |
| --- | --- |
| Removed from the landing | the 8 pinned sport panels (scroll-jacked scroller, sweep, progress, `data-dim`) and their capture steps; `landingZenith` from the app i18n dictionaries (landing copy is server-only now); chapter-owned hero/Ascend art (the stage carries it); GSAP from the landing path |
| Replaced | 76 PNG captures in `design/visual-tests/landing/` → 112 WebP (6 sizes + reduced motion) |
| Temporary, verified then removed | 3 synthetic video fixtures + their `SCENE_VIDEOS` records (`public/zenith/landing/video/` does not exist); the `HEAD` comparison worktree (`git worktree list` = 1 entry) |
| Earlier this session (still uncommitted) | superseded landing (27 source files, 2 MP4s, 4 snapshot baselines), `elite-auth-role-toggle.tsx`, `SupabaseAuthRepository.kt` — 35 tracked deletions in total, all in git history |
| Retained — owner review | `Claude outputs/` stale copies, root screenshots with no other copy, `.env.local.backup-before-firebase` (never read), APKs, local logs — all git-ignored |

## 3. Landing status

**READY_WITH_LIMITATION.** The 14-chapter landing was kept (no redesign) and turned into one continuous world: a fixed scene stage behind every chapter, one athlete changing sport underneath the product, one telemetry line and HUD running through the whole page. Spec and results: `design/landing/DIRECTION.md` §10–§11.

| Item | Result |
| --- | --- |
| Narrative | *one athlete → many sports → one intelligence → one ecosystem → FitConnect™* — the arc label (≥ 1280 px) and the journey index (chapter 02) name each phase |
| Architecture | Server Components, prerendered per locale (`/landing/[lang]`, 6 locales, `dynamicParams = false`); `/` rewritten by `middleware.ts` (`?lang=` → cookie → `Accept-Language` → `pt`; the URL stays `/`; `Vary: Cookie, Accept-Language`); six client islands + language sync; static SVG/HTML fragments cached for a day |
| First load | `/` **136 kB** JS (was 215 kB), route chunk 143 B |
| Final CTA | summit scene + TRAIN phone + *Start your journey* (EN/PT/ES/FR/DE/IT) |
| Truth | Every claim maps to code (DIRECTION §7). No users, ratings, testimonials, partner logos or prices; previews labelled *Product preview* / *Example data* |
| Leakage | Rendered HTML of all 6 locales scanned: no demo stores, test users, private repository URLs, debug panels, secret endpoints, credentials or internal report paths (0 hits) |
| SEO | `generateMetadata` per locale (title, description, OG, hreflang alternates), JSON-LD with `inLanguage`, `<html lang>` set before paint; Lighthouse SEO 100 |
| Visual QA | 375×812 · 390×844 · 430×932 · 1440×900 · 1600×900 · 1920×1080 + reduced motion at 390/1440: **no horizontal overflow, 0 console errors, 0 failed requests**, stage scene = declared scene on every chapter (World captured mid-cycle by design) — `design/visual-tests/landing/capture*.json`, 112 WebP |
| Limitations | footage (H14, §6) · mobile 94 not demonstrated (§8) · Figma frames (H13, §7) |

## 4. Video system status

**READY_WITH_LIMITATION** — engine complete and verified in Chromium; it plays nothing until a clip is cleared (H14).

| Piece | Where | What it does |
| --- | --- | --- |
| Scene data | `apps/web/lib/landing/scene-journey.ts` | `JOURNEY` (chapter → sport → arc), `WORLD_CYCLE`, `SCENE_VIDEOS` (desktop + mobile renditions, posters, `objectPosition`, duration, licence record), `clearedVideo()` / `licenceGate()`, `planVideos()` |
| Markup | `components/landing/zenith/scene-stage.tsx` | one layer per sport: art (inline SVG for the runner, cached SVG files for the rest), `<video preload="none">` without a source, scrim, thread; prioritised AVIF `<picture>` for the first scene once it has a cleared poster |
| Runtime | `components/landing/zenith/scene-engine.ts` | IntersectionObserver hand-over; World cycle; `pickSource()` (portrait crop on phones, WebM/VP9 where supported); `applyVideo()` (poster once decoded, fade in on `playing`, detach on unload) |
| Encoding | `scripts/landing-encode-video.sh` | one licensed master → H.264 + VP9 at 1920×1080 and 720×1280 focal crop, AVIF posters, audio stripped (fails if any remains), prints the `SCENE_VIDEOS` record |

Loading rules (tested: `lib/landing/scene-journey.test.ts`, `components/landing/zenith/scene-engine.test.tsx`): first clip loads alone; next warmed only after the first scroll; previous paused with buffer; all others detached; one clip playing, at most three with a source; nothing during the World cycle; nothing under reduced motion or Save-Data; paused in a hidden tab.

Real-Chromium check with 3 temporary cleared fixtures (then removed): 390×844 first load requested only `run-720x1280.webm` + its poster; Feed → 1 playing / 3 attached; reduced motion and Save-Data → **0 media requests**; 1440×900 used the 1920×1080 renditions; Lighthouse with footage mobile 83–85 / desktop 99 (LCP unchanged).

## 5. Sport scenes implemented

**READY.** Only sports registered in `lib/sport-intelligence/sport-registry.ts` appear.

| Chapter | Sport on the stage | Product surface it carries |
| --- | --- | --- |
| 01 Hero · 02 Sports | Running | TRAIN phone in the hero; journey index |
| 03 Feed | Football | FEED |
| 04 Readiness & recovery | Swimming | Recovery |
| 05 Train | Tennis | TRAIN |
| 06 Sports Intelligence Map | Cycling | MAP |
| 07 Nutrition | Strength | Nutrition |
| 08 Intelligence · 09 Ecosystem | Mountain biking | Sport intelligence |
| 10 Ascend · 11 Coach | Brazilian Jiu-Jitsu (`MARTIAL_ARTS` · `bjj`) | Progression · Coach |
| 12 Devices · 14 Start | Summit (hiking) | every line converges → FitConnect™ |
| 13 Sport World (climax) | accelerating cycle run → ride → football → tennis → swim → bjj → mtb → lift → **basketball → boxing → rowing** → summit, headline word morphs with the stage | the whole ecosystem |

Deviations from the brief, decided or forced: **motocross → mountain biking** (owner decision; motocross is not a registered sport). **Surf not shown** (not a registered sport; the water legs are swimming and rowing) — MAP is carried by cycling. **Basketball** appears in the World climax, not in Feed (Feed is carried by football).

## 6. Video assets + licensing state

**HUMAN_DECISION_REQUIRED — H14 = ASSET_REQUIRED.** `SCENE_VIDEOS = {}`; no footage or photography with an established commercial licence exists, so none was shipped and every scene renders original telemetry art. No video was scraped or hot-linked; `clearedVideo()` refuses a clip without `status: "cleared"`, source, licence terms, reference, ISO clearance date, same-origin files, a mobile rendition and ≤ 12 s duration (tested).

Ledger, shot list (12 scenes, one production grade), sourcing routes and the four clearing steps: `docs/operations/landing-video-assets.md`. Routes tried: generated footage (Everygen: no active plan — purchase is an owner decision); stock libraries (paid licences; hosts outside the sandbox allowlist).

## 7. Figma state

**BLOCKED (H13).** File `ZynrYiAZztfSagbTQZotFA`: 11 colour variables + `Zenith Components` (40 icon components) from an earlier run; phones 3:118/3:126/3:134/3:142 are scaffolds; no Landing frames. The account is on a Starter team (20 MCP calls/month, 6 used); **no Figma call was spent in this run** so the quota stays for the frame build. The frame spec is `design/landing/DIRECTION.md` §4 + §10–§11.

## 8. Mobile performance

**NOT_READY — target 94 not demonstrated.** Lighthouse 12.8.2, simulated Slow 4G + 4× CPU, `next start` on a 2-CPU sandbox shared with the server (`design/visual-tests/landing/lighthouse/summary.json`):

| Run | Perf | A11y | BP | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Final build (3 runs) | **85 · 88 · 91** | 100 | 100 | 100 | 3.1–3.7 s | 120–250 ms | 0 |
| Side by side — new (5 runs) | 84–88 (median 86) | 100 | 100 | 100 | 3.8 s | 50–220 ms | 0 |
| Side by side — previous landing `HEAD` (5 runs) | 85–89 (median 88) | 94 | 100 | 100 | 3.7–3.9 s | 90–150 ms | 0.001 |
| New, with temporary footage (3 runs) | 83–85 | 100 | 100 | 100 | 3.8–3.9 s | 200–260 ms | 0 |

Done without removing the experience: Server Components + prerender per locale, landing copy out of the client bundle, static markup instead of flight payload, lazy SVG/HTML fragments, no GSAP and no Lenis on touch devices, no grain/backdrop blur on phones, Syne `display: swap` (headline paints in the fallback font). First load 215 → 136 kB; DOM 2,761 → 1,334.
Why not 94 here: both landings sit on the same LCP floor (~3.7 s, the hero headline over simulated Slow 4G on this box); the previous landing measured 94 on Vercel. Next: measure the Vercel preview after H2 (PageSpeed on the preview URL, 3 runs) before cutting anything else.

## 9. Desktop performance

**READY.** New landing **99 · 99 · 100** (LCP 0.8–0.9 s, TBT 0 ms, CLS 0) vs previous 98 · 99 — no regression. With temporary footage: 99.

## 10. Accessibility

**READY.** `node scripts/landing-a11y.mjs` (axe-core 4.11.4, WCAG 2.0/2.1/2.2 A+AA + best practice, each chapter audited on screen) → `design/visual-tests/landing/a11y.json`:

| Run | Violations | Keyboard | Structure |
| --- | --- | --- | --- |
| 390×844 | **0** | 52 stops, all with a visible ring; first stop *Skip to content* | 1 `h1`, 13 `h2`; header/nav/main/footer |
| 1440×900 | **0** | 56 stops, all visible | same |
| 390×844 reduced motion | **0** | 52, all visible | 0 running animations, 0 hidden content, no World cycle, no video |

Lighthouse accessibility **100** mobile and desktop (previous landing 94). The stage, thread and HUD are `aria-hidden`; the journey index carries the same information as text.

## 11. Playwright

**READY_WITH_LIMITATION.** `PLAYWRIGHT_BASE_URL=http://localhost:3002 npx playwright test tests/e2e/landing-motion.spec.ts <scene-stage specs> --project=desktop-chrome --project=mobile-chrome` against the final build: **26 passed, 2 failed**. The 2 failures (`should_reflect_app_toggle_on_dataset_motion`, both projects) sign in through the `LOCAL_DEMO` flow, which a `DEMO_MODE=false` build correctly refuses — environment, not a landing defect. Authenticated E2E stays BLOCKED (H7/H11).

## 12. Web tests

**READY.**

| Command | Result |
| --- | --- |
| `apps/web: npx tsc --noEmit -p tsconfig.json` | 0 errors |
| `apps/web: npx vitest run` | **232 files passed, 2 skipped · 918 tests passed, 11 skipped, 0 failed** (rerun after the last source edit) |
| `apps/web: npx next lint` | 0 errors · 18 warnings, none in landing files (pre-existing `<img>` / hook-deps in marketing, trainer and shell components) |
| `npx turbo run typecheck test --filter='./packages/*'` | typecheck 6/6 · test 6/6 |
| `NEXT_PUBLIC_DEMO_MODE=false npx next build` | exit 0 · `/` and `/landing/[lang]` 136 kB first load · scene SVGs and screen fragments prerendered |
| `node scripts/db-migration-chain-check.mjs` | 40 migrations · 27/27 checks · 016 byte-identical |
| `node scripts/check-ios-parity.mjs` | OK |

New tests this run: `lib/landing/scene-journey.test.ts` (14), `components/landing/zenith/scene-engine.test.tsx` (7), `lib/landing/static-markup.test.tsx` (4, identical to `renderToStaticMarkup`), `tests/landing-middleware.test.ts` (6), `tests/landing-static-routes.test.ts` (3), `zenith-landing.test.tsx` (14).

## 13. Database

**READY_WITH_LIMITATION.**

| Item | Value |
| --- | --- |
| Migration 016 | **UNCHANGED** — sha256 `91e28a717ab56da23d66d82392e187dfa3a35b826f5c7b779445e00eb8f40ca9` (repo = `HEAD` = device), asserted by the chain check |
| Local chain | 40 migrations · 27/27 RLS/identity/spot-privacy checks (PGlite) |
| Production `beuiammeedpovdkmhluw` | **033 → 040 applied 2026-09-25** with owner approval, one by one after a policy snapshot (H3 resolved): recorded `20260925150313` (033) … `20260925150612` (040); 23 recorded migrations in total. Verified after apply: coach self-grant / self-promote → `42501`; `exact_lat` not readable by `anon`/`authenticated`; new tables RLS-forced; backfill 2 athlete capabilities + 2 athlete roles. No reset, no data deletion, no forced migration |
| Security advisor (re-read 2026-09-25 21:05) | **0 ERROR** · 17 INFO `rls_enabled_no_policy` (deny-all server tables, intentional) · 4 WARN: `fc_haversine_m` mutable `search_path`; `grant_default_athlete_capability()` executable by `anon` and by `authenticated` (2 lints — it is a `RETURNS trigger` SECURITY DEFINER function with `search_path=public`, so a direct RPC call cannot run it, but the grant should go); leaked-password protection off (H8) |
| Fix for the 3 function WARNs | Migration `041` was **not** applied: the agent policy refuses new production DDL without its own review. Owner SQL in H3b (§20) |

## 14. Firebase / Vercel

**HUMAN_DECISION_REQUIRED (H7, H2).**

| Item | Value |
| --- | --- |
| Production deployment | `dpl_FzKvWebfUdxtyLQZFPZELgtzVYhK` = `c78c2fd`, branch `feat/elite-os-v2` (2026-09-16). None of this session's work is deployed |
| Vercel env (names only, values never read) | `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, 5 × `STRAVA_*`, `NEXT_PUBLIC_CONVEX_URL`, `NEXT_PUBLIC_REALTIME_PROVIDER`, `NEXT_PUBLIC_DEMO_MODE=false`. **No `NEXT_PUBLIC_FIREBASE_*`**, no Stripe, no Geoapify, no Upstash |
| Production health (`c78c2fd`) | firebase web SDK reported ok (older build); Stripe not configured; rate limiter in-memory |
| Consequence | The current code reads Firebase web config from env and fails closed without it: once H2 deploys, every signed-in route redirects to `/signin?error=auth_not_configured` until the owner adds the Firebase variables |

## 15. Android

**BLOCKED (H4).** The cloud sandbox has Java 21 + Gradle 8.14.3 but no Android SDK; Maven Central and Google Maven are refused by the proxy (`connect_rejected`), so no dependency resolves. Kotlin changes (Zenith nav/dock/map, athlete-first identity) statically reviewed only; no removed symbol has callers.

## 16. WearOS

**BLOCKED (H4).** Same toolchain gap; the `wear` module is unbuilt and untested in this run.

## 17. iOS

**BLOCKED (H5).** No macOS/Xcode. `node scripts/check-ios-parity.mjs` → **OK** (athlete-first auth view, capabilities from server) — static only.

## 18. Coach billing

**HUMAN_DECISION_REQUIRED (H12).** No fake checkout exists. `/api/v1/coach/activation` returns `NOT_CONFIGURED` while Stripe has no `coach` price and webhook secret in the environment; the entitlement states (NOT_COACH · CHECKOUT_REQUIRED · PAYMENT_PENDING · COACH_ACTIVE · COACH_EXPIRED · COACH_CANCELLED · NOT_CONFIGURED) come from one resolver (`lib/identity/access.ts → hasEntitlement()`); expiry removes coach access (chain check).

## 19. Security

**READY_WITH_LIMITATION.**

| Item | Status | Evidence |
| --- | --- | --- |
| Secrets | READY | Pattern scan of every changed/untracked text file: 0 keys/tokens/passwords. No test-admin password anywhere (never created, never logged) |
| Landing exposure | READY | 6-locale HTML scan clean (§3); landing never mounts auth, analytics or demo stores (`tests/marketing-runtime-isolation.test.ts`); screen fragments send `X-Robots-Tag: noindex` |
| Route protection | READY | Every `app/(app)/*` segment protected server-side (test); signed-in routes 307 → sign-in on the prod build |
| Dependencies (`pnpm audit --prod`) | READY_WITH_LIMITATION | 0 critical · 0 moderate · **1 high**: `deepmerge-ts 7.1.5` via `packages/db > @prisma/client > prisma > @prisma/config` (config-load time, no request path; fix needs a Prisma major) |
| Database | READY_WITH_LIMITATION | 0 advisor ERROR; 3 function WARNs (H3b) + leaked-password protection (H8) |
| Credentials in history | HUMAN_DECISION_REQUIRED | `09ab456` committed a QA password in `docs/auth/FIREBASE_ROLE_CLAIM.md` (redacted in the tree) → retire those QA users; Strava secret rotation (H7) |
| MCP | READY | Caller-uid scoping, capability from entitlement, fails closed without auth |

## 20. Remaining human blockers

| ID | What | Why agents cannot | Impact |
| --- | --- | --- | --- |
| H2 | Review + commit the working tree, push | Git policy in the cloud session; no `.git` writes over the bridge; GitHub App not installed | Nothing reaches CI/Vercel |
| H3b | Close 3 function advisor WARNs | New production DDL refused by agent policy | Advisor WARNs |
| H4 | Android + WearOS build/tests/Maestro | No Android SDK; Maven blocked | Android/Wear unverified |
| H5 | iOS build + tests | No macOS/Xcode | iOS unverified |
| H6 | Investor mailbox + domain | Legal/infra ownership | `/investors` contact |
| H7 | Firebase web config in Vercel; hosted Firebase→Supabase JWT trust; Strava secret rotation; retire QA users from the committed password | Credentials | Production sign-in fails closed after deploy |
| H8 | Supabase leaked-password protection | Dashboard setting | Advisor WARN |
| H9 | Raise, valuation, cap table, trademark | Founder/legal | Investor package |
| H10 | Confirm a non-production environment for test-account cleanup | Only one Firebase and one Supabase project exist; cannot be proven non-production | Cleanup not run |
| H11 | `TEST_ADMIN_PASSWORD` secret + service account for the test admin | Agents never handle that password | Admin journey + authenticated E2E |
| H12 | Stripe `coach` price + webhook | Pricing and live keys | Coach cannot be activated |
| H13 | Figma plan (or quota reset) | Billing | Landing/phone frames not in Figma |
| H14 | Licensed footage for 12 scenes | Licensing/purchase decision | Stage shows telemetry art, not video |

## 21. Exact next owner actions

1. **Commit (H2)** on `D:\fitconnect`: `git add --renormalize .` → `git status` review → `git add -A` → `git commit` on a branch → `pnpm install` → push. Open the PR and let CI run.
2. **Vercel env (H7)** — add `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID` (optional: `…_MEASUREMENT_ID`, App Check keys) to Preview and Production **before** the preview is promoted (session verification uses Firebase JWKS — no admin key needed for it); configure the hosted Firebase→Supabase JWT trust; rotate the Strava client secret; retire the QA users created with the committed password.
3. **Measure the preview** — PageSpeed Insights (mobile, 3 runs) on the preview URL; record in §8. If < 94, the next lever is the hero headline font path, not the scene engine.
4. **Supabase (H3b + H8)** — in the SQL editor (signature verified in production): `ALTER FUNCTION public.fc_haversine_m(double precision, double precision, double precision, double precision) SET search_path = pg_catalog, public;` and `REVOKE EXECUTE ON FUNCTION public.grant_default_athlete_capability() FROM anon, authenticated, public;` (the trigger keeps working: triggers do not need `EXECUTE` for the caller); enable leaked-password protection; re-run the security advisor — expected: 0 ERROR, 0 WARN, the 17 intentional INFO.
5. **Footage (H14)** — license or commission the 12-scene set in `docs/operations/landing-video-assets.md`; for each master run `scripts/landing-encode-video.sh <master> <scene> <focal-x>`, commit the files, paste the record with `status: "cleared"` + source + licence + reference + date. No code change beyond that.
6. **Coach billing (H12)** — create the Stripe `coach` price(s) and the webhook endpoint; add `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` and `STRIPE_PRICE_COACH_MONTHLY` and `STRIPE_PRICE_COACH_ANNUAL` (key format: `lib/stripe/plans.ts → stripePriceEnvKey`) to Vercel.
7. **Native (H4/H5)** — on the Windows machine: `cd android && ./gradlew :app:assembleDebug :app:testDebugUnitTest :wear:assembleDebug :wear:testDebugUnitTest`, install, run the Maestro flows; on a Mac: Xcode 26 build + unit tests + simulator.
8. **Test environment (H10/H11)** — create a non-production Firebase + Supabase pair, set `FITCONNECT_ENV` and `FITCONNECT_TEST_FIREBASE_PROJECTS`, inject `TEST_ADMIN_PASSWORD` as a secret, run `scripts/identity/test-admin-bootstrap.mjs`, then the cleanup script in dry-run first.
9. **Figma (H13)** — upgrade or wait for the quota reset, then build the Landing Desktop/Mobile frames from DIRECTION §4 + §10–§11.
10. **Business (H6/H9)** — confirm the investor mailbox/domain; founder/legal items.
