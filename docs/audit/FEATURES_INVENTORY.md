# Features Inventory

**Audit:** 2026-10-21T09:56:39Z | `cursor/zenith-gitleaks-perms-0445` @ `16603e5ad95c3fdaa8601665f7eea5f6c7166bc8`

**Counting method:** Domain features traced from UI/routes/packages with file evidence. Planned-only items without code are omitted. n=42

| ID | Name | Platform | Status | Key evidence |
| --- | --- | --- | --- | --- |
| F-AUTH-001 | Firebase web authentication + session cookie gate | web | IMPLEMENTED_NOT_RUNTIME_VERIFIED | middleware redirects protected routes when Firebase configured and cookie missing; demo mode opens gate. |
| F-AUTH-002 | Android Firebase auth screens | android | IMPLEMENTED_NOT_RUNTIME_VERIFIED | AuthScreen.kt and AppDestinations present. |
| F-AUTH-003 | iOS Firebase auth with placeholder-plist guard | ios | PARTIALLY_IMPLEMENTED | FirebaseBootstrap skips configure on REPLACE_* placeholder plist; LocalDemoBanner present. |
| F-ROLE-001 | Athlete/Coach role + active mode | web+api | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Route handlers exist under identity. |
| F-ONB-001 | Onboarding athlete/coach marketing flows | web | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Pages + onboarding API route present. |
| F-FEED-001 | Community feed posts/reactions/comments | web+api | IMPLEMENTED_NOT_RUNTIME_VERIFIED | CRUD-ish route handlers for posts, comments, reactions, report. |
| F-MAP-001 | Training spots geo query + privacy of exact coords | web+api | IMPLEMENTED_NOT_RUNTIME_VERIFIED | GET notes Public spots never expose exact coordinates; filters kind/skill/certification; bbox/radius. |
| F-MAP-002 | Android Sports Intelligence Map | android | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Screen + nav route athlete/map. |
| F-TRAIN-001 | Train today / workout sessions | web+api | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Route handlers present. |
| F-TRAIN-002 | Android training / fight / strength surfaces | android | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Foreground TrainSessionService + FOREGROUND_SERVICE_HEALTH permission in manifest. |
| F-REC-001 | Readiness compute API (client-supplied inputs) | web+api | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Zod-validated hrv/sleep/strain body; formula in lib — source of metrics is caller, not auto-wearable in this route. |
| F-NUT-001 | Nutrition log/profile/targets/meals UI | web | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Multiple nutrition pages + API routes. |
| F-COACH-001 | Coach roster, bookings, earnings, programs | web+api | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Coach pages and coaches/* API tree present. |
| F-PAY-001 | Stripe checkout/subscribe/portal/connect/webhook | web+api | CONFIGURATION_MISSING | Handlers present; operational Stripe keys/webhook secret not verified in this environment; no live charge executed. |
| F-STRAVA-001 | Strava OAuth connect/sync/webhook/proxy | web+packages | CONFIGURATION_MISSING | Full package + many routes; client credentials/runtime OAuth not verified here. |
| F-WHOOP-001 | WHOOP ingestion webhook parser (envelope → pending fetch) | web | PARTIALLY_IMPLEMENTED | whoop.ts documents envelope has no scores; pendingFetch required; no proof of live WHOOP account linkage UI completing O |
| F-GARMIN-001 | Garmin ingestion provider | web | PARTIALLY_IMPLEMENTED | Provider module + tests exist; production OAuth/connect not verified as complete product flow. |
| F-HC-001 | Android Health Connect readers/sync | android | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Health permissions in app manifest; HC reader/sync classes; device grant not verified. |
| F-HK-001 | iOS HealthKit live + workout session | ios | PARTIALLY_IMPLEMENTED | HKLiveWorkoutBuilder gated @available(iOS 26.0,*); SensorHonesty present; runtime on device not verified. |
| F-AI-001 | Persona chat + voice HTTP routes | web+ai | CONFIGURATION_MISSING | requireAuth on chat; LLM provider + ELEVENLABS_API_KEY referenced in env usage; live model calls not executed. |
| F-AI-002 | MCP gateway catalog + dispatch | web | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Auth + rate limit; catalog lists many tools; dispatch not runtime-invoked in audit. |
| F-AI-003 | Persona tool registry (fitness/nutrition/spots/SOS) | packages/ai | IMPLEMENTED_NOT_RUNTIME_VERIFIED | 15 named tools including safety.activateSOS; permissions.requiresConfirmation for sensitive. |
| F-RT-001 | Realtime bridge + Convex presence/messages | web+convex | CONFIGURATION_MISSING | Code present; Convex deploy/runtime not verified (convex:dev scripts exist). |
| F-VID-001 | LiveKit video token | web | CONFIGURATION_MISSING | LIVEKIT_URL/API_KEY/SECRET env names referenced; live room not tested. |
| F-PUSH-001 | Push token register + FCM messaging service | web+android | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Route + Android messaging service present. |
| F-ADMIN-001 | Admin analytics/athletes/payments/coach-verification | web | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Admin pages present; authorization depth not fully traced in this pass. |
| F-GEO-001 | Geoapify-backed geo endpoint | web | CONFIGURATION_MISSING | GEOAPIFY_API_KEY in env name inventory; live geocode not called. |
| F-ACCT-001 | Account deletion request | web | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Route + account_deletion_requests table in migrations inventory. |
| F-MARTIAL-001 | Martial arts sessions/competitions/calibration | web | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Multiple martial-arts API routes + page. |
| F-ASCEND-001 | Ascend progression | web | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Route + ascend_* tables in migrations. |
| F-WEAR-001 | Wear OS workout companion + readiness inbox | wear_os | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Wear module + unit tests (honesty/source selection). |
| F-SIM-001 | Simulated wearable provider for telemetry tests | android | MOCK_OR_DEMO | Deterministic sample generator explicitly for tests without vendor SDKs. |
| F-DEMO-001 | NEXT_PUBLIC_DEMO_MODE open auth gate | web | MOCK_OR_DEMO | resolveProtectedRouteGate returns open when demoMode true. |
| F-IOS-DEMO-001 | iOS local demo catalog surfaces | ios | MOCK_OR_DEMO | DemoCatalog and localDemoAllowed patterns. |
| F-MSG-001 | Messaging inbox API | web | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Page + messages route. |
| F-NOTIF-001 | In-app notifications API | web | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Route present; notifications table in migrations. |
| F-DEVICES-001 | Devices status API | web | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Wearables settings page + devices status route. |
| F-TRPC-001 | tRPC adapter endpoint | web | PARTIALLY_IMPLEMENTED | Route file exists; procedure export pattern count via simple regex was low — verify router composition carefully; REST v |
| F-FIREBASE-FN-001 | Firebase Cloud Functions package | functions | NOT_VERIFIABLE | functions/ directory present; handlers not fully inventoried in this pass; runtime deploy not verified. |
| F-WATCH-IOS-001 | iOS Watch app target | ios_watch | PARTIALLY_IMPLEMENTED | Watch app entry + entitlements present; feature depth not fully mapped. |
| F-SOS-001 | Persona safety.activateSOS tool | packages/ai | STUB_OR_PLACEHOLDER | Tool registered; end-to-end emergency UX/telephony not verified as production SOS. |
| F-ANALYTICS-001 | Analytics events table + admin analytics page | web | IMPLEMENTED_NOT_RUNTIME_VERIFIED | Page + events API + analytics_events migration table. |

## Status totals

| Status | Count |
| --- | --- |
| CONFIGURATION_MISSING | 6 |
| IMPLEMENTED_NOT_RUNTIME_VERIFIED | 25 |
| MOCK_OR_DEMO | 3 |
| NOT_VERIFIABLE | 1 |
| PARTIALLY_IMPLEMENTED | 6 |
| STUB_OR_PLACEHOLDER | 1 |

## Feature details

### F-AUTH-001 — Firebase web authentication + session cookie gate

- **Platform:** web
- **Entry:** /signin,/signup + middleware
- **Files:** apps/web/middleware.ts, apps/web/lib/auth/middleware-auth.ts, apps/web/lib/firebase/client.ts
- **APIs:** /api/v1/identity/session, /api/v1/auth/config
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** middleware redirects protected routes when Firebase configured and cookie missing; demo mode opens gate.

### F-AUTH-002 — Android Firebase auth screens

- **Platform:** android
- **Entry:** AuthScreen / AppDestination.Auth
- **Files:** android/app/.../AuthScreen.kt
- **APIs:** identity session via API client
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** AuthScreen.kt and AppDestinations present.

### F-AUTH-003 — iOS Firebase auth with placeholder-plist guard

- **Platform:** ios
- **Entry:** AuthView
- **Files:** iosApp/FitConnect/Auth/AuthView.swift, iosApp/FitConnect/Auth/FirebaseBootstrap.swift, iosApp/FitConnect/Auth/LocalDemoBanner.swift
- **APIs:** n/a
- **Status:** `PARTIALLY_IMPLEMENTED`
- **Evidence:** FirebaseBootstrap skips configure on REPLACE_* placeholder plist; LocalDemoBanner present.

### F-ROLE-001 — Athlete/Coach role + active mode

- **Platform:** web+api
- **Entry:** /api/v1/identity/role,/active-mode
- **Files:** apps/web/app/api/v1/identity/role/route.ts, apps/web/app/api/v1/identity/active-mode/route.ts
- **APIs:** GET,PUT /api/v1/identity/role, PUT /api/v1/identity/active-mode
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Route handlers exist under identity.

### F-ONB-001 — Onboarding athlete/coach marketing flows

- **Platform:** web
- **Entry:** /onboarding/athlete,/onboarding/coach
- **Files:** apps/web/app/(marketing)/onboarding/athlete/page.tsx, apps/web/app/(marketing)/onboarding/coach/page.tsx
- **APIs:** /api/v1/identity/onboarding
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Pages + onboarding API route present.

### F-FEED-001 — Community feed posts/reactions/comments

- **Platform:** web+api
- **Entry:** /feed
- **Files:** apps/web/app/(app)/feed/page.tsx, apps/web/app/api/v1/community/posts/route.ts
- **APIs:** /api/v1/community/posts*
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** CRUD-ish route handlers for posts, comments, reactions, report.

### F-MAP-001 — Training spots geo query + privacy of exact coords

- **Platform:** web+api
- **Entry:** /map
- **Files:** apps/web/app/(app)/map/page.tsx, apps/web/app/api/v1/spots/route.ts, apps/web/lib/spots/repository.ts
- **APIs:** GET,POST /api/v1/spots
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** GET notes Public spots never expose exact coordinates; filters kind/skill/certification; bbox/radius.

### F-MAP-002 — Android Sports Intelligence Map

- **Platform:** android
- **Entry:** AthleteDest.MAP
- **Files:** android/athlete/.../SportsIntelligenceMapScreen.kt
- **APIs:** spots/geo likely
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Screen + nav route athlete/map.

### F-TRAIN-001 — Train today / workout sessions

- **Platform:** web+api
- **Entry:** /train
- **Files:** apps/web/app/(app)/train/page.tsx, apps/web/app/api/v1/training/today/route.ts, apps/web/app/api/v1/workout-sessions/route.ts
- **APIs:** /api/v1/training/today, /api/v1/workout-sessions
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Route handlers present.

### F-TRAIN-002 — Android training / fight / strength surfaces

- **Platform:** android
- **Entry:** TrainingScreen, CombatFightModeScreen, StrengthWorkoutScreen
- **Files:** android/athlete/.../TrainingScreen.kt, android/core-capture/.../TrainSessionService.kt
- **APIs:** telemetry/workout
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Foreground TrainSessionService + FOREGROUND_SERVICE_HEALTH permission in manifest.

### F-REC-001 — Readiness compute API (client-supplied inputs)

- **Platform:** web+api
- **Entry:** /recovery + POST /api/v1/readiness/compute
- **Files:** apps/web/app/api/v1/readiness/compute/route.ts, apps/web/lib/readiness/compute.ts
- **APIs:** POST /api/v1/readiness/compute, GET /api/v1/readiness
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Zod-validated hrv/sleep/strain body; formula in lib — source of metrics is caller, not auto-wearable in this route.

### F-NUT-001 — Nutrition log/profile/targets/meals UI

- **Platform:** web
- **Entry:** /nutrition*
- **Files:** apps/web/app/(app)/nutrition/page.tsx, apps/web/app/api/v1/nutrition/log/route.ts
- **APIs:** /api/v1/nutrition/*
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Multiple nutrition pages + API routes.

### F-COACH-001 — Coach roster, bookings, earnings, programs

- **Platform:** web+api
- **Entry:** /coach/*
- **Files:** apps/web/app/(app)/coach/dashboard/page.tsx, apps/web/app/api/v1/coaches/roster/route.ts
- **APIs:** /api/v1/coaches/*, /api/v1/bookings
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Coach pages and coaches/* API tree present.

### F-PAY-001 — Stripe checkout/subscribe/portal/connect/webhook

- **Platform:** web+api
- **Entry:** /pricing + stripe API
- **Files:** apps/web/app/api/stripe/checkout/route.ts, apps/web/app/api/stripe/webhook/route.ts
- **APIs:** /api/stripe/*
- **Status:** `CONFIGURATION_MISSING`
- **Evidence:** Handlers present; operational Stripe keys/webhook secret not verified in this environment; no live charge executed.

### F-STRAVA-001 — Strava OAuth connect/sync/webhook/proxy

- **Platform:** web+packages
- **Entry:** /settings/wearables + integrations routes
- **Files:** packages/strava-integration/src/oauth.ts, apps/web/app/api/v1/integrations/strava/connect/route.ts
- **APIs:** /api/v1/integrations/strava/*
- **Status:** `CONFIGURATION_MISSING`
- **Evidence:** Full package + many routes; client credentials/runtime OAuth not verified here.

### F-WHOOP-001 — WHOOP ingestion webhook parser (envelope → pending fetch)

- **Platform:** web
- **Entry:** /api/v1/ingestion/webhook
- **Files:** apps/web/lib/ingestion/providers/whoop.ts, apps/web/app/api/v1/ingestion/webhook/route.ts
- **APIs:** POST /api/v1/ingestion/webhook
- **Status:** `PARTIALLY_IMPLEMENTED`
- **Evidence:** whoop.ts documents envelope has no scores; pendingFetch required; no proof of live WHOOP account linkage UI completing OAuth.

### F-GARMIN-001 — Garmin ingestion provider

- **Platform:** web
- **Entry:** ingestion webhook
- **Files:** apps/web/lib/ingestion/providers/garmin.ts
- **APIs:** POST /api/v1/ingestion/webhook
- **Status:** `PARTIALLY_IMPLEMENTED`
- **Evidence:** Provider module + tests exist; production OAuth/connect not verified as complete product flow.

### F-HC-001 — Android Health Connect readers/sync

- **Platform:** android
- **Entry:** Telemetry / Health Connect
- **Files:** android/telemetry/.../HealthConnectSleepStepsReader.kt, android/telemetry/.../HealthDataRepository.kt, android/telemetry/.../HealthConnectDurableSync.kt
- **APIs:** POST /api/v1/telemetry
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Health permissions in app manifest; HC reader/sync classes; device grant not verified.

### F-HK-001 — iOS HealthKit live + workout session

- **Platform:** ios
- **Entry:** HealthKitLive / LiveWorkoutSession
- **Files:** iosApp/FitConnect/Health/HealthKitLive.swift, iosApp/FitConnect/Health/LiveWorkoutSession.swift, iosApp/FitConnect/Health/SensorHonesty.swift
- **APIs:** n/a
- **Status:** `PARTIALLY_IMPLEMENTED`
- **Evidence:** HKLiveWorkoutBuilder gated @available(iOS 26.0,*); SensorHonesty present; runtime on device not verified.

### F-AI-001 — Persona chat + voice HTTP routes

- **Platform:** web+ai
- **Entry:** /api/persona/chat,/voice
- **Files:** apps/web/app/api/persona/chat/route.ts, packages/ai/src/persona/orchestrator.ts, packages/ai/src/persona/voice.ts
- **APIs:** POST /api/persona/chat, GET,POST /api/persona/voice
- **Status:** `CONFIGURATION_MISSING`
- **Evidence:** requireAuth on chat; LLM provider + ELEVENLABS_API_KEY referenced in env usage; live model calls not executed.

### F-AI-002 — MCP gateway catalog + dispatch

- **Platform:** web
- **Entry:** /api/v1/mcp
- **Files:** apps/web/app/api/v1/mcp/route.ts, apps/web/lib/mcp/catalog.ts, apps/web/lib/mcp/gateway.ts
- **APIs:** GET,POST /api/v1/mcp
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Auth + rate limit; catalog lists many tools; dispatch not runtime-invoked in audit.

### F-AI-003 — Persona tool registry (fitness/nutrition/spots/SOS)

- **Platform:** packages/ai
- **Entry:** PersonaToolRegistry
- **Files:** packages/ai/src/persona/tools.ts, packages/ai/src/persona/permissions.ts
- **APIs:** n/a
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** 15 named tools including safety.activateSOS; permissions.requiresConfirmation for sensitive.

### F-RT-001 — Realtime bridge + Convex presence/messages

- **Platform:** web+convex
- **Entry:** /api/v1/realtime/bridge; convex/*
- **Files:** apps/web/app/api/v1/realtime/bridge/route.ts, convex/messages.ts, convex/presence.ts
- **APIs:** /api/v1/realtime/bridge
- **Status:** `CONFIGURATION_MISSING`
- **Evidence:** Code present; Convex deploy/runtime not verified (convex:dev scripts exist).

### F-VID-001 — LiveKit video token

- **Platform:** web
- **Entry:** /sessions/[id]/room
- **Files:** apps/web/app/api/v1/video/token/route.ts, apps/web/app/(app)/sessions/[id]/room/page.tsx
- **APIs:** POST /api/v1/video/token
- **Status:** `CONFIGURATION_MISSING`
- **Evidence:** LIVEKIT_URL/API_KEY/SECRET env names referenced; live room not tested.

### F-PUSH-001 — Push token register + FCM messaging service

- **Platform:** web+android
- **Entry:** push register
- **Files:** apps/web/app/api/v1/push/register/route.ts, android/app/.../FitConnectMessagingService.kt
- **APIs:** POST /api/v1/push/register
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Route + Android messaging service present.

### F-ADMIN-001 — Admin analytics/athletes/payments/coach-verification

- **Platform:** web
- **Entry:** /admin/*
- **Files:** apps/web/app/admin/page.tsx
- **APIs:** admin MCP tool admin_health
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Admin pages present; authorization depth not fully traced in this pass.

### F-GEO-001 — Geoapify-backed geo endpoint

- **Platform:** web
- **Entry:** /api/v1/geo
- **Files:** apps/web/app/api/v1/geo/route.ts
- **APIs:** GET /api/v1/geo
- **Status:** `CONFIGURATION_MISSING`
- **Evidence:** GEOAPIFY_API_KEY in env name inventory; live geocode not called.

### F-ACCT-001 — Account deletion request

- **Platform:** web
- **Entry:** POST /api/v1/account/delete
- **Files:** apps/web/app/api/v1/account/delete/route.ts
- **APIs:** POST /api/v1/account/delete
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Route + account_deletion_requests table in migrations inventory.

### F-MARTIAL-001 — Martial arts sessions/competitions/calibration

- **Platform:** web
- **Entry:** /martial-arts
- **Files:** apps/web/app/(app)/martial-arts/page.tsx, apps/web/app/api/v1/martial-arts
- **APIs:** /api/v1/martial-arts/*
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Multiple martial-arts API routes + page.

### F-ASCEND-001 — Ascend progression

- **Platform:** web
- **Entry:** /achievements + ascend API
- **Files:** apps/web/app/(app)/achievements/page.tsx, apps/web/app/api/v1/ascend/progression/route.ts
- **APIs:** /api/v1/ascend/progression
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Route + ascend_* tables in migrations.

### F-WEAR-001 — Wear OS workout companion + readiness inbox

- **Platform:** wear_os
- **Entry:** WearMainActivity
- **Files:** android/wear/.../WearWorkoutCompanion.kt, android/wear/.../WearReadinessInbox.kt
- **APIs:** phone sync via Wearable listeners
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Wear module + unit tests (honesty/source selection).

### F-SIM-001 — Simulated wearable provider for telemetry tests

- **Platform:** android
- **Entry:** SimulatedProviderSource
- **Files:** android/telemetry/.../SimulatedProviderSource.kt
- **APIs:** n/a
- **Status:** `MOCK_OR_DEMO`
- **Evidence:** Deterministic sample generator explicitly for tests without vendor SDKs.

### F-DEMO-001 — NEXT_PUBLIC_DEMO_MODE open auth gate

- **Platform:** web
- **Entry:** middleware
- **Files:** apps/web/lib/auth/middleware-auth.ts
- **APIs:** n/a
- **Status:** `MOCK_OR_DEMO`
- **Evidence:** resolveProtectedRouteGate returns open when demoMode true.

### F-IOS-DEMO-001 — iOS local demo catalog surfaces

- **Platform:** ios
- **Entry:** DemoCatalog / FitRuntime
- **Files:** iosApp/FitConnect/SharedAdapters/DemoCatalog.swift, iosApp/FitConnect/SharedAdapters/FitRuntime.swift
- **APIs:** n/a
- **Status:** `MOCK_OR_DEMO`
- **Evidence:** DemoCatalog and localDemoAllowed patterns.

### F-MSG-001 — Messaging inbox API

- **Platform:** web
- **Entry:** /inbox
- **Files:** apps/web/app/(app)/inbox/page.tsx, apps/web/app/api/v1/messages/route.ts
- **APIs:** GET,POST /api/v1/messages
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Page + messages route.

### F-NOTIF-001 — In-app notifications API

- **Platform:** web
- **Entry:** notifications API
- **Files:** apps/web/app/api/v1/notifications/route.ts
- **APIs:** GET,PATCH,POST,PUT /api/v1/notifications
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Route present; notifications table in migrations.

### F-DEVICES-001 — Devices status API

- **Platform:** web
- **Entry:** /settings/wearables
- **Files:** apps/web/app/(app)/settings/wearables/page.tsx, apps/web/app/api/v1/devices/status/route.ts
- **APIs:** GET,POST /api/v1/devices/status
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Wearables settings page + devices status route.

### F-TRPC-001 — tRPC adapter endpoint

- **Platform:** web
- **Entry:** /api/trpc/[trpc]
- **Files:** apps/web/app/api/trpc/[trpc]/route.ts, packages/api-client/src/router.ts
- **APIs:** /api/trpc/[trpc]
- **Status:** `PARTIALLY_IMPLEMENTED`
- **Evidence:** Route file exists; procedure export pattern count via simple regex was low — verify router composition carefully; REST v1 is primary surface.

### F-FIREBASE-FN-001 — Firebase Cloud Functions package

- **Platform:** functions
- **Entry:** functions/
- **Files:** functions/package.json
- **APIs:** n/a
- **Status:** `NOT_VERIFIABLE`
- **Evidence:** functions/ directory present; handlers not fully inventoried in this pass; runtime deploy not verified.

### F-WATCH-IOS-001 — iOS Watch app target

- **Platform:** ios_watch
- **Entry:** FitConnectWatchApp
- **Files:** iosApp/FitConnectWatch/FitConnectWatchApp.swift
- **APIs:** n/a
- **Status:** `PARTIALLY_IMPLEMENTED`
- **Evidence:** Watch app entry + entitlements present; feature depth not fully mapped.

### F-SOS-001 — Persona safety.activateSOS tool

- **Platform:** packages/ai
- **Entry:** Persona tools
- **Files:** packages/ai/src/persona/tools.ts
- **APIs:** n/a
- **Status:** `STUB_OR_PLACEHOLDER`
- **Evidence:** Tool registered; end-to-end emergency UX/telephony not verified as production SOS.

### F-ANALYTICS-001 — Analytics events table + admin analytics page

- **Platform:** web
- **Entry:** /admin/analytics
- **Files:** apps/web/app/admin/analytics/page.tsx
- **APIs:** /api/v1/events
- **Status:** `IMPLEMENTED_NOT_RUNTIME_VERIFIED`
- **Evidence:** Page + events API + analytics_events migration table.

