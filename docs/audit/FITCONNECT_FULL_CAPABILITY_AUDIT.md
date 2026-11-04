# FITCONNECT™ / ZENITH — Full Application Capability Audit

## 1. Cover & metadata

| Field | Value |
|---|---|
| Product | FitConnect™ / Zenith |
| Audit date (UTC) | 2026-10-21T09:56:39Z |
| Branch | `cursor/zenith-gitleaks-perms-0445` |
| Commit | `16603e5ad95c3fdaa8601665f7eea5f6c7166bc8` |
| Working tree | clean (no local modifications at audit start) |
| Auditor role | Multidisciplinary static code audit (read-only on product code) |
| Method | Filesystem inventories + targeted source inspection; no deployments/migrations |
| Product code modified | **No** |

## 2. Executive summary

| Metric | Value |
| --- | --- |
| Applications / major modules inventoried | 10 |
| Pages & screens (web+android+wear+ios records) | 140 |
| — Web page.tsx | 60 |
| — Android *Screen.kt | 45 |
| — Wear OS surfaces (selected) | 7 |
| — iOS *View.swift | 28 |
| Features identified (domain inventory) | 42 |
| Features IMPLEMENTED_AND_VERIFIED (runtime) | 0 |
| Features PARTIALLY_IMPLEMENTED | 6 |
| Features UI_ONLY | 0 |
| Features MOCK_OR_DEMO | 3 |
| Features CONFIGURATION_MISSING | 6 |
| Own API route files (/api) | 92 |
| Own API method×path pairs | 138 |
| External integrations inventoried | 16 |
| Tables (CREATE TABLE hints in migrations) | 79 |
| Supabase migrations | 41 |
| Test suite groups | 8 |
| Critical blockers | 2 |
| Production readiness | NOT READY / NOT VERIFIED |

### Platform view (avoid double-counting shared packages)

| Platform | UI inventory | Notes |
|---|---|---|
| Web | 60 pages | Also hosts REST/API; packages consumed shared |
| Android phone | 45 screens | Modules: app, athlete, coach, telemetry, … |
| Wear OS | 7 surfaces | Plus phone listener services |
| iOS | 28 views | + Watch target separately |
| Shared packages | 12 workspace packages | Counted under Applications, not as screens |

## 3. Branch & commit

Verified via `git rev-parse` / `git status` / `git log -1` at audit start. HEAD subject: CI Lighthouse enablement commit on this branch.

## 4. Architecture map

```
[Web Next.js apps/web] --REST /api/v1, /api/stripe, /api/persona, /api/v1/mcp--> [Supabase Postgres + RLS]
        |                                      \--> [Firebase Auth Admin]
        |                                      \--> [Stripe, Strava, LiveKit, Geoapify, LLM/ElevenLabs]
        +--> [Convex] (messages/presence)
[Android app] --HTTPS API--> [apps/web]
[Android wear] --Wearable Data Layer--> [Android phone services]
[iOS FitConnect] --HTTPS API--> [apps/web]; HealthKit local
[packages/*] shared types/ai/maps/strava/db clients
[functions/] Firebase cloud functions
[elite-core/] Rust/WASM
[_archive/] frozen legacy mobile
```

## 5. Applications & modules

| Name | Path | Tech | Role |
| --- | --- | --- | --- |
| apps/web | apps/web | Next.js 15.5.x, React 19, Node (.nvmrc 22) | Primary web + API host |
| android (phone) | android/app + feature modules | Kotlin, Jetpack Compose | Athlete/Coach mobile |
| android/wear | android/wear | Wear OS Compose | Watch companion |
| iosApp/FitConnect | iosApp | SwiftUI, iOS 17+ (project.yml) | iOS client |
| iosApp/FitConnectWatch | iosApp/FitConnectWatch | watchOS SwiftUI | Apple Watch target |
| packages/* | packages | TS workspace packages | Shared libs |
| functions | functions | Firebase functions (Node) | Cloud functions |
| convex | convex | Convex | Realtime backend module |
| elite-core | elite-core | Rust/WASM companion | Native/compute core |
| _archive/apps-mobile-frozen-adr005 | _archive | archived | Legacy frozen mobile |

**Workspace packages:** ai, api-client, config, db, design-tokens, elite-core-wasm, maps, realtime-client, strava-integration, types, utils, zenith-core.

## 6–7. Pages & features

See `PAGES_AND_SCREENS.md` and `FEATURES_INVENTORY.md`.

## 8. APIs

See `API_ENDPOINTS.md`. Primary surface is Next.js App Router `route.ts` under `/api/v1/*` plus Stripe, Persona, health, tRPC adapter.

## 9. Integrations

See `INTEGRATIONS_INVENTORY.md`. None marked live-communication-proven in this audit.

## 10. Data model

See `DATABASE_INVENTORY.md`. Prisma (21 models) coexists with richer Supabase migration set (79 tables hinted) — treat as dual schema story requiring ops reconciliation.

## 11. Auth & security

See `SECURITY_FINDINGS.md`. Firebase cookie gate + demo open-mode are central. RLS policies exist in repo (~135 CREATE POLICY hits) but remote enforcement unverified.

## 12. AI / Persona / MCP

- HTTP: `/api/persona/chat`, `/api/persona/voice`, `/api/v1/ai/*`, `/api/v1/mcp`
- Package: `packages/ai` orchestrator, memory, voice, permissions, 15 persona tools
- Gateway catalog: `apps/web/lib/mcp/catalog.ts` (30+ tool names)
- Cursor `.mcp.json` defines Playwright/Firecrawl MCP for **dev/QA agents**, distinct from in-app FitConnect MCP gateway

## 13. Wearables & health

| Source | Implementation evidence | Metric honesty |
|---|---|---|
| Health Connect | android/telemetry HealthConnect* | Device runtime not verified |
| HealthKit | iosApp Health/* | iOS 26 builder gates; SensorHonesty |
| Strava | full OAuth/sync package + routes | Config missing here |
| WHOOP | webhook envelope parser → pendingFetch | Scores not invented from envelope (code comment) |
| Garmin | ingestion provider | Partial |
| SimulatedProviderSource | Android test doubles | Explicit MOCK |

Readiness: `POST /api/v1/readiness/compute` accepts client-provided HRV/sleep/strain — **not** automatically a wearable truth source.

## 14. Sports map & geo

- Tables: `training_spots`, audit/reports
- API: `/api/v1/spots`, `/api/v1/geo`
- Privacy notes in spots GET response
- Android: `SportsIntelligenceMapScreen`
- Exact private coordinates: intentionally not published in this report

## 15. Tests & quality

See `TESTS_AND_DEPLOYMENT.md`. **Zero test suites executed** in this environment.

## 16. CI/CD & deployment

Workflows listed above. Known external blocker: GitHub Actions spending/payment limits can prevent runners. Vercel production alias vs branch previews must be validated by humans with dashboard access — not verified here.

## 17. Simulated / incomplete / inaccessible

- NEXT_PUBLIC_DEMO_MODE open gate
- iOS DemoCatalog / LocalDemoBanner
- Android AthleteDemoCatalog / SimulatedProviderSource
- WHOOP/Garmin pending fetch / partial connect
- LiveKit/Stripe/LLM/Convex without proven config
- `_archive/apps-mobile-frozen-adr005`

## 18. Feature dependencies (high level)

Auth (Firebase) → Identity/role → domain APIs → UI  
Wearable sync → telemetry/readiness → Persona tools  
Spots DB → map UI / MCP list_public_spots  
Stripe → subscriptions/connect earnings  

## 19. Technical debt & limitations

- Dual Prisma vs Supabase schema surfaces
- Demo paths intertwined with production UI
- tRPC vs REST dual API story
- Audit limitation: no runtime verification

## 20. Production blockers

| ID | Severity | Title |
| --- | --- | --- |
| B1 | critical | GitHub Actions billing/spending limit blocks CI runners |
| B2 | critical | Production readiness not proven: secrets/config for Firebase, Supabase, Stripe, Strava, LiveKit, LLM not verified in this environment |
| B3 | high | Demo/local-demo paths can mask incomplete production data wiring on mobile |
| B4 | high | WHOOP/Garmin are ingestion parsers; full OAuth product connect not verified as complete |

## 21. Prioritized recommendations

1. Restore GitHub Actions billing/quota; get CI green on target branch.  
2. Verify production env: Firebase, DATABASE_URL, Stripe webhook, Strava, LiveKit, LLM keys — without committing secrets.  
3. Disable or strictly isolate demo mode in production.  
4. Prove WHOOP/Garmin end-to-end or label UI as unavailable.  
5. Reconcile Prisma vs Supabase as source of truth.  
6. Run vitest + Playwright + Android unit + iOS sim tests; attach evidence.  
7. Confirm Vercel production deployment points at intended git SHA.

## 22. Annex — methodology

1. Recorded branch/SHA/tree.  
2. Globbed pages, route handlers, screens, migrations.  
3. Parsed HTTP method exports and CREATE TABLE names with Python.  
4. Inspected middleware, spots, readiness, whoop, mcp, persona tools, wear/HC/HK samples.  
5. Did not install deps, run migrations, deploy, or call external APIs with credentials.  
6. Totals computed only from inventories in `AUDIT_SUMMARY.json`.

**Satellite files:** PAGES_AND_SCREENS.md, FEATURES_INVENTORY.md, API_ENDPOINTS.md, INTEGRATIONS_INVENTORY.md, DATABASE_INVENTORY.md, SECURITY_FINDINGS.md, TESTS_AND_DEPLOYMENT.md, AUDIT_SUMMARY.json
