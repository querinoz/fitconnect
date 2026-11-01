# FitConnect — Baseline Product Audit (Phase 1–2)

> Baseline snapshot. Do not overwrite; later phases append new reports.

## 1. Branch, commit, date, method
- Repo: `querinoz/fitconnect`, checkout `D:\fitconnect-latest` (detached HEAD, equal to `origin/feat/fitconnect`)
- Commit audited: `a8f4bcf500529df261a9eef3eaac86885273a4d3` (2026-10-25 18:40 Europe/Lisbon, "feat(android): retire legacy English Today dashboard…")
- Audit date: 2026-11-01, ~07:30 Europe/Lisbon (WET)
- Method: static inventory (git ls-files / git grep / directory listing), env-var **name presence only** from `.env.local` (values never printed; Stripe key prefix checked = `sk_test`), re-read of `docs/audit/*` (latest matrix dated 2026-09-02 @ `7ee6811`; treated as stale hints only), and safe non-destructive checks: `apps/web` `tsc --noEmit` and `vitest run` with `FC_ALLOW_DB_TESTS` unset. Runtime evidence from the same session: Android emulator login (`admin@fitconnect.com`, Firebase email verified) + Map showing 300 OSM spots from `/api/v1/spots` (2026-11-01).
- Not run: Playwright E2E, Android Gradle tests in this pass, iOS (no macOS), `next build`, DB integration tests, pnpm audit, lint.

## 2. Executive summary
FitConnect is a large monorepo (Next.js web, native Android + Wear OS, SwiftUI iOS/watchOS, shared packages, Supabase/Postgres + Prisma). Breadth is high: 64 web pages, 103 web API route handlers, 45 files in `supabase/migrations`. Unit test suite is healthy (1226 tests passing). **However, there is no isolated DEMO environment**: "demo" today means `NEXT_PUBLIC_DEMO_MODE` (49 files) and Android `LOCAL_DEMO` flag (144 files) toggling in-memory/synthetic data inside the same codebase and pointing at the same single Supabase/Firebase project. `.env.local` has `NEXT_PUBLIC_DEMO_MODE="false"` and points at the real Supabase project. Only Strava has a real OAuth implementation; Garmin/WHOOP/Oura are catalog entries + simulated providers. Stripe is test-mode keys with a demo fallback. Persona AI falls back to deterministic offline when no LLM key. Webcams (Windy), Geoapify, LiveKit, ElevenLabs have code but **no keys present** in `.env.local`.

**Preliminary scores (honest):** DEMO READY ≈ 35/100 (navigable on Android/Web for some flows with an admin account; no investor accounts, no demo tenant, no curated media, wearables not labelled as simulated end-to-end). PRODUCTION READY ≈ 20/100 (typecheck fails, single shared project, no live payments, most integrations missing creds, prior audits list RLS/dual-source issues).

## 3. Platforms & modules
| Platform | Evidence | Status |
|---|---|---|
| Web (Next.js app router) `apps/web` | 64 `page.tsx`, 103 `route.ts` | IMPLEMENTED_NOT_RUNTIME_VERIFIED (unit tests pass; not served in this audit) |
| Android `android/` (modules: app, athlete, coach, ascend, community, core, core-capture, design, design-ui, foundation, geo, sports, telemetry, ai, shared, wear) | Map + login run on emulator 2026-11-01 | PARTIALLY_IMPLEMENTED (core flows runtime-verified: login, Feed home, Map spots) |
| Wear OS `android/wear` | 40 tracked files | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| iOS `iosApp/` (FitConnect, Watch, Widgets, Tests) | 87 Swift files in repo | NOT_VERIFIABLE (no macOS/Xcode here) |
| Desktop / browser extension `apps/desktop`, `apps/extension` | present | NOT_VERIFIABLE |
| Packages: ai, api-client, config, db, design-tokens, elite-core-wasm, maps, realtime-client, strava-integration, types, utils, zenith-core | present | see capability matrix |
| DB: `supabase/migrations` (45 files, latest `045_spots_public_hide_missing_at_source.sql`), `supabase/seed.sql`, `prisma/` (+ `prisma/seed.ts`) | dual schema owners (Supabase SQL + Prisma) | PARTIALLY_IMPLEMENTED |
| CI `.github/workflows`: android, ci, eas-preview, elite-core-rust, ios-testflight, ios, sast, security, vercel-deploy | present | NOT_VERIFIED (GitHub run status not checked) |

## 4. Routes / screens
- Web pages: **64** (33 under `(app)`, 18 `(marketing)`, 4 `@modal` intercepts, 5 `admin`, `app/mobile`, `brand`, `landing/[lang]`, root). Full list in PRODUCT_CAPABILITY_MATRIX.md. Per-page runtime state: NOT_VERIFIED (no browser run this pass).
- Android top-level destinations (`AppDestinations.kt`): Splash, Guest, Auth, LoggedHome, RoleGate, Catalog, Error; athlete rail = Feed / Mapa / TRAIN / Ascend / Perfil (commit a8f4bcf). Coach rail still has a "Dashboard" tab in Map slot.
- Orphan/inaccessible audit per screen: NOT_VERIFIED this pass (needs click-through).

## 5. Features by state
See PRODUCT_CAPABILITY_MATRIX.md (30 domain rows). Rows by primary state (grep-counted): IMPLEMENTED_AND_VERIFIED 2, IMPLEMENTED_NOT_RUNTIME_VERIFIED 11, PARTIALLY_IMPLEMENTED 9, MOCK_OR_DEMO 3, CONFIGURATION_MISSING 3, NOT_VERIFIABLE 2, (row may carry a qualifier, e.g. Android-only).

## 6. APIs & integrations
103 route handlers: `v1/*` 92, `stripe/*` 6, `persona/*` 2, `health` 1, `trpc` 1, `trpc-playground` 1. Integrations detail: API_AND_INTEGRATION_MATRIX.md.

## 7. Data model & migrations
45 files in `supabase/migrations` (SQL + 1 manifest JSON), 28 contain `ENABLE ROW LEVEL SECURITY`, 136 `CREATE POLICY` occurrences. Prisma schema coexists (dual source of truth — flagged since 2026-09 audit). Applied-state vs remote DB: NOT_VERIFIED (no DB connection made by design). No `tenant_id`/environment column anywhere (0 matches) → DEMO data cannot be isolated by row today.

## 8. Auth / authz / RLS
Firebase Auth (web + Android) → server `requireAuth`/`requireAthleteId`; Supabase RLS with Firebase-UID identity (`identity_profiles`, `user_roles`). `auth-gate.tsx`: with DEMO off UI cannot invent users (good). Email-verification gate active on Android. Admin routes exist (`/admin/*`). See SECURITY_AND_DATA_RISKS.md.

## 9. Tests
- `apps/web vitest run` (DB tests disabled): **293 files passed, 2 skipped; 1226 tests passed, 11 skipped**, 82 s. IMPLEMENTED_AND_VERIFIED.
- `apps/web tsc --noEmit`: **FAILED — 3 errors (TS2352), all in `tests/setup/db-guard.test.ts`**. CI `pnpm typecheck` would fail on this commit.
- Android: 174 `*Test.kt` files tracked; Android tests reported passing in commit a8f4bcf session; not re-run here.
- Playwright E2E, Maestro (`.maestro/`), ZAP (`.zap/`) configs present — not run.

## 10. Build / CI / deployment problems
- Typecheck failure above. `next build` not run. Vercel deploy workflow exists; no deployment was made. iOS TestFlight pipeline unverifiable locally. Untracked `.local/` dir in checkout (local artefacts).

## 11. Mock / demo / placeholder resources
`NEXT_PUBLIC_DEMO_MODE` branches (49 files: auth-gate, ai-assistant, integrations/status seeds demo Strava, coach-strava-feed, stripe demo checkout, live-session synthetic HR); Android `LOCAL_DEMO` (144 files, `AthleteDemoCatalog.kt`, `SimulatedProviderSource.kt` for Garmin/WHOOP/etc.); `COMBAT_ALLOW_DEV_MOCK`; `lib/stripe/demo.ts`; `seedDemoStrava`. None of these are tenant-isolated.

## 12. Missing for DEMO → DEMO_GAP_ANALYSIS.md
## 13. Missing for production → PRODUCTION_GAP_ANALYSIS.md
## 14. Costs / credentials / services → DEPENDENCY_AND_COST_REGISTER.md
## 15. Risks → SECURITY_AND_DATA_RISKS.md
