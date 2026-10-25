# FitConnect UI implementation matrix (Phase A baseline)

Generated 2026-10-24 from source at `feat/fitconnect` @ `d4d4ae46` (worktree `D:\fitconnect-latest`). Read-only inventory: no product code was changed in Phase A.

**Method.** A static scanner (`docs/implementation/phase-a/inv.mjs`, raw output `inventory.json`) walked `apps/web/app`, `apps/web/components`, `apps/web/lib`, `android/**/*.kt` and `iosApp/**/*View.swift`, then the high-risk findings below were re-read by hand. Counts of controls are static counts of `onClick`/`href`/`<form>`/`onSubmit` in the route file itself (not its imported components), so they are a lower bound. `auth` is a heuristic for a recognised auth helper in the file; every `auth=no` API row needs manual confirmation (several use `requireCoachId`/`requireAthleteId`/`resolveIntegrationAthlete`, which *are* auth). Status column legend: `EXISTS` (route present, not verified at runtime in this run), `NOT_VERIFIED` (iOS: no Mac), `ORPHAN` (code with no caller).

Runtime/visual verification of each route was NOT done in Phase A. Acceptance criteria per route = spec §13 Definition of Done.

## 1. Web pages (63)

| Route | File | Client | onClick | href | forms | auth helper | loading.tsx | error.tsx | i18n | Spec target | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | `apps/web/app/page.tsx` | n | 0 | 0 | 0 | layout/none | n | y | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/@modal/(.)pricing` | `apps/web/app/@modal/(.)pricing/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Subscription | EXISTS |
| `/@modal/(.)signin` | `apps/web/app/@modal/(.)signin/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/@modal/(.)signup` | `apps/web/app/@modal/(.)signup/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Auth | EXISTS |
| `/@modal/(.)trainer/[id]` | `apps/web/app/@modal/(.)trainer/[id]/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | TRAIN | EXISTS |
| `/achievements` | `apps/web/app/(app)/achievements/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/admin` | `apps/web/app/admin/page.tsx` | n | 0 | 0 | 0 | layout/none | n | y | n | Admin (internal) | EXISTS |
| `/admin/analytics` | `apps/web/app/admin/analytics/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Admin (internal) | EXISTS |
| `/admin/athletes` | `apps/web/app/admin/athletes/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Admin (internal) | EXISTS |
| `/admin/coach-verification` | `apps/web/app/admin/coach-verification/page.tsx` | y | 3 | 0 | 0 | layout/none | n | n | n | Coach / marketplace | EXISTS |
| `/admin/payments` | `apps/web/app/admin/payments/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Admin (internal) | EXISTS |
| `/app/mobile` | `apps/web/app/app/mobile/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/ascend` | `apps/web/app/(app)/ascend/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Ascend | EXISTS |
| `/brand` | `apps/web/app/brand/page.tsx` | y | 3 | 1 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/coach/athletes/[id]` | `apps/web/app/(app)/coach/athletes/[id]/page.tsx` | y | 0 | 4 | 0 | layout/none | n | n | y | Coach / marketplace | EXISTS |
| `/coach/athletes/[id]/plan` | `apps/web/app/(app)/coach/athletes/[id]/plan/page.tsx` | y | 0 | 1 | 0 | layout/none | n | n | n | Coach / marketplace | EXISTS |
| `/coach/dashboard` | `apps/web/app/(app)/coach/dashboard/page.tsx` | y | 2 | 0 | 0 | layout/none | y | n | n | Coach / marketplace | EXISTS |
| `/coach/earnings` | `apps/web/app/(app)/coach/earnings/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Coach / marketplace | EXISTS |
| `/coach/inbox` | `apps/web/app/(app)/coach/inbox/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Coach / marketplace | EXISTS |
| `/coach/profile` | `apps/web/app/(app)/coach/profile/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Perfil | EXISTS |
| `/coach/roster` | `apps/web/app/(app)/coach/roster/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Coach / marketplace | EXISTS |
| `/coach/sessions` | `apps/web/app/(app)/coach/sessions/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Coach / marketplace | EXISTS |
| `/coaches` | `apps/web/app/(app)/coaches/page.tsx` | y | 0 | 2 | 0 | layout/none | n | n | n | Coach / marketplace | EXISTS |
| `/community` | `apps/web/app/(marketing)/community/page.tsx` | y | 4 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/dashboard` | `apps/web/app/(app)/dashboard/page.tsx` | y | 2 | 2 | 1 | layout/none | y | n | y | Secondary (no explicit storyboard frame) | EXISTS |
| `/discover` | `apps/web/app/(marketing)/discover/page.tsx` | y | 14 | 1 | 0 | layout/none | n | n | y | Secondary (no explicit storyboard frame) | EXISTS |
| `/feed` | `apps/web/app/(app)/feed/page.tsx` | y | 1 | 3 | 0 | layout/none | n | n | y | Feed (spec §6 Feed, storyboard) | EXISTS |
| `/inbox` | `apps/web/app/(app)/inbox/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/insights` | `apps/web/app/(app)/insights/page.tsx` | y | 0 | 0 | 0 | layout/none | y | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/investors` | `apps/web/app/(marketing)/investors/page.tsx` | y | 0 | 4 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/ios` | `apps/web/app/(marketing)/ios/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/landing/[lang]` | `apps/web/app/landing/[lang]/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/map` | `apps/web/app/(app)/map/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Mapa (spec §6 Sports map) | EXISTS |
| `/martial-arts` | `apps/web/app/(app)/martial-arts/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/methodology` | `apps/web/app/(marketing)/methodology/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/mobile` | `apps/web/app/(marketing)/mobile/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/my-coach` | `apps/web/app/(app)/my-coach/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Coach / marketplace | EXISTS |
| `/notifications` | `apps/web/app/(app)/notifications/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | y | Notifications | EXISTS |
| `/nutrition` | `apps/web/app/(app)/nutrition/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/nutrition/grocery` | `apps/web/app/(app)/nutrition/grocery/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/nutrition/meals` | `apps/web/app/(app)/nutrition/meals/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/nutrition/recipes` | `apps/web/app/(app)/nutrition/recipes/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/onboarding/athlete` | `apps/web/app/(marketing)/onboarding/athlete/page.tsx` | y | 4 | 2 | 0 | layout/none | n | n | n | Onboarding | EXISTS |
| `/onboarding/coach` | `apps/web/app/(marketing)/onboarding/coach/page.tsx` | y | 2 | 0 | 0 | layout/none | n | n | n | Coach / marketplace | EXISTS |
| `/pricing` | `apps/web/app/(marketing)/pricing/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Subscription | EXISTS |
| `/privacy` | `apps/web/app/(marketing)/privacy/page.tsx` | n | 0 | 1 | 0 | layout/none | n | n | n | Support/legal | EXISTS |
| `/profile` | `apps/web/app/(app)/profile/page.tsx` | y | 0 | 2 | 0 | layout/none | n | n | n | Perfil | EXISTS |
| `/profile/coach` | `apps/web/app/(app)/profile/coach/page.tsx` | y | 2 | 1 | 0 | layout/none | n | n | y | Perfil | EXISTS |
| `/programs` | `apps/web/app/(marketing)/programs/page.tsx` | y | 3 | 3 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/programs/[id]` | `apps/web/app/(marketing)/programs/[id]/page.tsx` | y | 1 | 2 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/recovery` | `apps/web/app/(app)/recovery/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Ascend / recovery | EXISTS |
| `/sessions` | `apps/web/app/(app)/sessions/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/sessions/[id]/room` | `apps/web/app/(app)/sessions/[id]/room/page.tsx` | y | 0 | 1 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/settings` | `apps/web/app/(app)/settings/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Perfil / settings | EXISTS |
| `/settings/appearance` | `apps/web/app/(app)/settings/appearance/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Perfil / settings | EXISTS |
| `/settings/privacy` | `apps/web/app/(app)/settings/privacy/page.tsx` | y | 1 | 0 | 0 | layout/none | n | n | n | Perfil / settings | EXISTS |
| `/settings/wearables` | `apps/web/app/(app)/settings/wearables/page.tsx` | y | 1 | 3 | 0 | layout/none | n | n | n | Perfil / settings | EXISTS |
| `/signin` | `apps/web/app/(marketing)/signin/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Secondary (no explicit storyboard frame) | EXISTS |
| `/signup` | `apps/web/app/(marketing)/signup/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | Auth | EXISTS |
| `/terms` | `apps/web/app/(marketing)/terms/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | Support/legal | EXISTS |
| `/train` | `apps/web/app/(app)/train/page.tsx` | y | 0 | 0 | 0 | layout/none | n | n | n | TRAIN | EXISTS |
| `/trainer` | `apps/web/app/(marketing)/trainer/page.tsx` | n | 0 | 0 | 0 | layout/none | n | n | n | TRAIN | EXISTS |
| `/trainer/[id]` | `apps/web/app/(marketing)/trainer/[id]/page.tsx` | n | 0 | 2 | 0 | layout/none | n | n | n | TRAIN | EXISTS |

## 2. Web API / route handlers (97)

| Route | Methods | auth helper detected | File |
|---|---|---|---|
| `/api/health` | GET | **check** | `apps/web/app/api/health/route.ts` |
| `/api/persona/chat` | POST | y | `apps/web/app/api/persona/chat/route.ts` |
| `/api/persona/voice` | GET,POST | **check** | `apps/web/app/api/persona/voice/route.ts` |
| `/api/stripe/checkout` | POST | y | `apps/web/app/api/stripe/checkout/route.ts` |
| `/api/stripe/connect` | POST | y | `apps/web/app/api/stripe/connect/route.ts` |
| `/api/stripe/portal` | POST | y | `apps/web/app/api/stripe/portal/route.ts` |
| `/api/stripe/status` | GET | y | `apps/web/app/api/stripe/status/route.ts` |
| `/api/stripe/subscribe` | POST | y | `apps/web/app/api/stripe/subscribe/route.ts` |
| `/api/stripe/webhook` | POST | **check** | `apps/web/app/api/stripe/webhook/route.ts` |
| `/api/trpc-playground` | GET | **check** | `apps/web/app/api/trpc-playground/route.ts` |
| `/api/trpc/[trpc]` | - | y | `apps/web/app/api/trpc/[trpc]/route.ts` |
| `/api/v1/account/delete` | POST | y | `apps/web/app/api/v1/account/delete/route.ts` |
| `/api/v1/ai/chat` | POST | y | `apps/web/app/api/v1/ai/chat/route.ts` |
| `/api/v1/ai/readiness` | POST | **check** | `apps/web/app/api/v1/ai/readiness/route.ts` |
| `/api/v1/ai/route-agent` | POST | y | `apps/web/app/api/v1/ai/route-agent/route.ts` |
| `/api/v1/ascend/progression` | GET,PATCH,POST | y | `apps/web/app/api/v1/ascend/progression/route.ts` |
| `/api/v1/athletes/[athleteId]/readiness` | GET | **check** | `apps/web/app/api/v1/athletes/[athleteId]/readiness/route.ts` |
| `/api/v1/athletes/body-metrics` | GET,PUT | **check** | `apps/web/app/api/v1/athletes/body-metrics/route.ts` |
| `/api/v1/athletes/programs` | GET,POST | **check** | `apps/web/app/api/v1/athletes/programs/route.ts` |
| `/api/v1/athletes/tasks/toggle` | POST | **check** | `apps/web/app/api/v1/athletes/tasks/toggle/route.ts` |
| `/api/v1/auth/config` | GET | **check** | `apps/web/app/api/v1/auth/config/route.ts` |
| `/api/v1/bookings` | GET,POST | y | `apps/web/app/api/v1/bookings/route.ts` |
| `/api/v1/coach/activation` | GET,POST | y | `apps/web/app/api/v1/coach/activation/route.ts` |
| `/api/v1/coach/athlete-today` | GET | y | `apps/web/app/api/v1/coach/athlete-today/route.ts` |
| `/api/v1/coach/roster` | GET,POST | y | `apps/web/app/api/v1/coach/roster/route.ts` |
| `/api/v1/coaches/athletes/[id]` | GET | **check** | `apps/web/app/api/v1/coaches/athletes/[id]/route.ts` |
| `/api/v1/coaches/bookings` | GET,POST | **check** | `apps/web/app/api/v1/coaches/bookings/route.ts` |
| `/api/v1/coaches/discover` | GET | y | `apps/web/app/api/v1/coaches/discover/route.ts` |
| `/api/v1/coaches/earnings` | GET | **check** | `apps/web/app/api/v1/coaches/earnings/route.ts` |
| `/api/v1/coaches/favorites` | POST | **check** | `apps/web/app/api/v1/coaches/favorites/route.ts` |
| `/api/v1/coaches/programs` | GET,POST | **check** | `apps/web/app/api/v1/coaches/programs/route.ts` |
| `/api/v1/coaches/roster` | GET | **check** | `apps/web/app/api/v1/coaches/roster/route.ts` |
| `/api/v1/coaches/settings` | GET | **check** | `apps/web/app/api/v1/coaches/settings/route.ts` |
| `/api/v1/community/posts` | GET,POST | y | `apps/web/app/api/v1/community/posts/route.ts` |
| `/api/v1/community/posts/[id]/comments` | GET,POST,DELETE | y | `apps/web/app/api/v1/community/posts/[id]/comments/route.ts` |
| `/api/v1/community/posts/[id]/reactions` | GET,POST,DELETE | y | `apps/web/app/api/v1/community/posts/[id]/reactions/route.ts` |
| `/api/v1/community/posts/[id]/report` | POST | y | `apps/web/app/api/v1/community/posts/[id]/report/route.ts` |
| `/api/v1/context` | GET | y | `apps/web/app/api/v1/context/route.ts` |
| `/api/v1/devices/status` | GET,POST | y | `apps/web/app/api/v1/devices/status/route.ts` |
| `/api/v1/events` | GET,POST | y | `apps/web/app/api/v1/events/route.ts` |
| `/api/v1/firebase/public-config` | GET | **check** | `apps/web/app/api/v1/firebase/public-config/route.ts` |
| `/api/v1/geo` | GET | y | `apps/web/app/api/v1/geo/route.ts` |
| `/api/v1/identity/active-mode` | PUT | y | `apps/web/app/api/v1/identity/active-mode/route.ts` |
| `/api/v1/identity/me` | GET | y | `apps/web/app/api/v1/identity/me/route.ts` |
| `/api/v1/identity/onboarding` | GET,PUT | y | `apps/web/app/api/v1/identity/onboarding/route.ts` |
| `/api/v1/identity/profile` | GET,POST,PUT | y | `apps/web/app/api/v1/identity/profile/route.ts` |
| `/api/v1/identity/role` | GET,PUT | y | `apps/web/app/api/v1/identity/role/route.ts` |
| `/api/v1/identity/session` | POST,DELETE | **check** | `apps/web/app/api/v1/identity/session/route.ts` |
| `/api/v1/ingestion/webhook` | POST | **check** | `apps/web/app/api/v1/ingestion/webhook/route.ts` |
| `/api/v1/integrations/status` | GET | **check** | `apps/web/app/api/v1/integrations/status/route.ts` |
| `/api/v1/integrations/strava/activity` | GET | **check** | `apps/web/app/api/v1/integrations/strava/activity/route.ts` |
| `/api/v1/integrations/strava/callback` | GET | **check** | `apps/web/app/api/v1/integrations/strava/callback/route.ts` |
| `/api/v1/integrations/strava/coach` | GET | **check** | `apps/web/app/api/v1/integrations/strava/coach/route.ts` |
| `/api/v1/integrations/strava/connect` | GET | **check** | `apps/web/app/api/v1/integrations/strava/connect/route.ts` |
| `/api/v1/integrations/strava/disconnect` | POST | **check** | `apps/web/app/api/v1/integrations/strava/disconnect/route.ts` |
| `/api/v1/integrations/strava/endpoints` | GET | **check** | `apps/web/app/api/v1/integrations/strava/endpoints/route.ts` |
| `/api/v1/integrations/strava/sync` | POST | **check** | `apps/web/app/api/v1/integrations/strava/sync/route.ts` |
| `/api/v1/integrations/strava/v3/[...path]` | - | **check** | `apps/web/app/api/v1/integrations/strava/v3/[...path]/route.ts` |
| `/api/v1/integrations/strava/webhook` | GET,POST | **check** | `apps/web/app/api/v1/integrations/strava/webhook/route.ts` |
| `/api/v1/jobs/strava-sync` | POST | **check** | `apps/web/app/api/v1/jobs/strava-sync/route.ts` |
| `/api/v1/leads` | POST | **check** | `apps/web/app/api/v1/leads/route.ts` |
| `/api/v1/martial-arts` | GET | **check** | `apps/web/app/api/v1/martial-arts/route.ts` |
| `/api/v1/martial-arts/calibration` | GET,PUT | y | `apps/web/app/api/v1/martial-arts/calibration/route.ts` |
| `/api/v1/martial-arts/competitions` | GET,POST | y | `apps/web/app/api/v1/martial-arts/competitions/route.ts` |
| `/api/v1/martial-arts/profile` | GET,PUT | y | `apps/web/app/api/v1/martial-arts/profile/route.ts` |
| `/api/v1/martial-arts/sessions` | GET,POST | y | `apps/web/app/api/v1/martial-arts/sessions/route.ts` |
| `/api/v1/martial-arts/sessions/[id]/events` | POST | y | `apps/web/app/api/v1/martial-arts/sessions/[id]/events/route.ts` |
| `/api/v1/martial-arts/sessions/[id]/measurements` | POST | y | `apps/web/app/api/v1/martial-arts/sessions/[id]/measurements/route.ts` |
| `/api/v1/mcp` | GET,POST | y | `apps/web/app/api/v1/mcp/route.ts` |
| `/api/v1/messages` | GET,POST | y | `apps/web/app/api/v1/messages/route.ts` |
| `/api/v1/network` | GET,POST | y | `apps/web/app/api/v1/network/route.ts` |
| `/api/v1/notifications` | GET,POST,PUT,PATCH | y | `apps/web/app/api/v1/notifications/route.ts` |
| `/api/v1/nutrition/foods` | GET | y | `apps/web/app/api/v1/nutrition/foods/route.ts` |
| `/api/v1/nutrition/log` | GET,POST | y | `apps/web/app/api/v1/nutrition/log/route.ts` |
| `/api/v1/nutrition/meal-swap` | POST | y | `apps/web/app/api/v1/nutrition/meal-swap/route.ts` |
| `/api/v1/nutrition/profile` | GET,PUT | y | `apps/web/app/api/v1/nutrition/profile/route.ts` |
| `/api/v1/nutrition/targets` | GET,POST | y | `apps/web/app/api/v1/nutrition/targets/route.ts` |
| `/api/v1/push/register` | POST | y | `apps/web/app/api/v1/push/register/route.ts` |
| `/api/v1/readiness` | GET | **check** | `apps/web/app/api/v1/readiness/route.ts` |
| `/api/v1/readiness/compute` | POST | y | `apps/web/app/api/v1/readiness/compute/route.ts` |
| `/api/v1/realtime/bridge` | GET,POST | y | `apps/web/app/api/v1/realtime/bridge/route.ts` |
| `/api/v1/sessions` | GET | **check** | `apps/web/app/api/v1/sessions/route.ts` |
| `/api/v1/sessions/[id]` | PATCH,PUT | y | `apps/web/app/api/v1/sessions/[id]/route.ts` |
| `/api/v1/sessions/[id]/feedback` | POST | **check** | `apps/web/app/api/v1/sessions/[id]/feedback/route.ts` |
| `/api/v1/sports/identity` | GET,PUT | y | `apps/web/app/api/v1/sports/identity/route.ts` |
| `/api/v1/spots` | GET,POST | y | `apps/web/app/api/v1/spots/route.ts` |
| `/api/v1/spots/conditions` | GET | y | `apps/web/app/api/v1/spots/conditions/route.ts` |
| `/api/v1/squads/challenges/[id]` | GET,POST | y | `apps/web/app/api/v1/squads/challenges/[id]/route.ts` |
| `/api/v1/telemetry` | POST | y | `apps/web/app/api/v1/telemetry/route.ts` |
| `/api/v1/training/completions` | GET,POST | y | `apps/web/app/api/v1/training/completions/route.ts` |
| `/api/v1/training/today` | GET | y | `apps/web/app/api/v1/training/today/route.ts` |
| `/api/v1/video/token` | POST | y | `apps/web/app/api/v1/video/token/route.ts` |
| `/api/v1/workout-sessions` | GET,POST | y | `apps/web/app/api/v1/workout-sessions/route.ts` |
| `/auth/callback` | GET | **check** | `apps/web/app/auth/callback/route.ts` |
| `/ios/install` | GET | **check** | `apps/web/app/(marketing)/ios/install/route.ts` |
| `/zenith/scene/[file]` | GET | **check** | `apps/web/app/zenith/scene/[file]/route.ts` |
| `/zenith/screen/[lang]/[file]` | GET | **check** | `apps/web/app/zenith/screen/[lang]/[file]/route.ts` |

## 3. Android / Wear screens (51 `*Screen`/`*Route` composables)

| Module | Composable | File | onClick (file) | empty onClick `{}` | hardcoded `Text("...")` literals | Status |
|---|---|---|---|---|---|---|
| app | `AuthScreen` | `android/app/src/main/java/com/fitconnect/android/ui/auth/AuthScreen.kt` | 12 | 0 | 0 | EXISTS |
| app | `SplashRoute` | `android/app/src/main/java/com/fitconnect/android/ui/navigation/FitConnectNavHost.kt` | 3 | 0 | 0 | EXISTS |
| app | `RoleGateRoute` | `android/app/src/main/java/com/fitconnect/android/ui/navigation/FitConnectNavHost.kt` | 3 | 0 | 0 | EXISTS |
| app | `FoundationScreen` | `android/app/src/main/java/com/fitconnect/android/ui/navigation/FitConnectNavHost.kt` | 3 | 0 | 0 | EXISTS |
| app | `CoachOnboardingScreen` | `android/app/src/main/java/com/fitconnect/android/ui/onboarding/CoachOnboardingScreen.kt` | 14 | 0 | 0 | EXISTS |
| app | `OnboardingScreen` | `android/app/src/main/java/com/fitconnect/android/ui/onboarding/OnboardingScreen.kt` | 16 | 0 | 0 | EXISTS |
| athlete | `ActivityRouteDetailScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/activity/ActivityRouteDetailScreen.kt` | 0 | 0 | 0 | EXISTS |
| athlete | `ActivityScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/activity/ActivityScreen.kt` | 8 | 0 | 0 | EXISTS |
| athlete | `RoutesHubScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/activity/RoutesHubScreen.kt` | 1 | 0 | 0 | EXISTS |
| athlete | `AthleteAiScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/ai/AthleteAiScreen.kt` | 1 | 0 | 0 | EXISTS |
| athlete | `AscendIntelligenceScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/ascend/AscendIntelligenceScreen.kt` | 6 | 0 | 0 | EXISTS |
| athlete | `CommunityScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/community/CommunityScreen.kt` | 9 | 0 | 0 | EXISTS |
| athlete | `DailyActivityScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/daily/DailyActivityScreen.kt` | 0 | 0 | 2 | EXISTS |
| athlete | `DiscoverScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/discover/DiscoverScreen.kt` | 13 | 0 | 12 | EXISTS |
| athlete | `FeedScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/feed/FeedScreen.kt` | 2 | 0 | 0 | EXISTS |
| athlete | `HomeScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/home/HomeScreen.kt` | 5 | 0 | 0 | EXISTS |
| athlete | `SportsIntelligenceMapScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/map/SportsIntelligenceMapScreen.kt` | 1 | 0 | 0 | EXISTS |
| athlete | `NotificationsScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/notifications/NotificationsScreen.kt` | 0 | 0 | 2 | EXISTS |
| athlete | `NutritionScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/nutrition/NutritionScreen.kt` | 6 | 0 | 12 | EXISTS |
| athlete | `ProfileScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/profile/ProfileScreen.kt` | 12 | 0 | 0 | EXISTS |
| athlete | `ProgramsScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/programs/ProgramsScreen.kt` | 4 | 0 | 5 | EXISTS |
| athlete | `RecoveryScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/recovery/RecoveryScreen.kt` | 0 | 0 | 3 | EXISTS |
| athlete | `SettingsScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/settings/SettingsScreen.kt` | 4 | 0 | 1 | EXISTS |
| athlete | `SleepScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/sleep/SleepScreen.kt` | 0 | 0 | 2 | EXISTS |
| athlete | `SportsScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/sports/SportsScreen.kt` | 1 | 0 | 4 | EXISTS |
| athlete | `TelemetryScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/telemetry/TelemetryScreen.kt` | 6 | 0 | 9 | EXISTS |
| athlete | `SportSelectorScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/train/SportSelectorScreen.kt` | 4 | 0 | 0 | EXISTS |
| athlete | `TrainPlanScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/train/TrainPlanScreen.kt` | 2 | 0 | 0 | EXISTS |
| athlete | `ZenithTrainScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/train/ZenithTrain.kt` | 7 | 0 | 0 | EXISTS |
| athlete | `CombatFightModeScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/training/CombatFightModeScreen.kt` | 5 | 0 | 0 | EXISTS |
| athlete | `TrainingScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/training/TrainingScreen.kt` | 7 | 0 | 0 | EXISTS |
| athlete | `SessionDetailScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/training/TrainingScreen.kt` | 7 | 0 | 0 | EXISTS |
| athlete | `PerformanceVaultScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/vault/PerformanceVaultScreen.kt` | 0 | 0 | 2 | EXISTS |
| athlete | `StrengthWorkoutScreen` | `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/workout/StrengthWorkoutScreen.kt` | 19 | 1 | 0 | EXISTS |
| coach | `CoachAiScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/ai/CoachAiScreen.kt` | 1 | 0 | 0 | EXISTS |
| coach | `AnalyticsScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/analytics/AnalyticsScreen.kt` | 0 | 0 | 0 | EXISTS |
| coach | `AthleteDetailScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/athletes/AthleteDetailScreen.kt` | 1 | 0 | 0 | EXISTS |
| coach | `AthletesScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/athletes/AthletesScreen.kt` | 3 | 0 | 0 | EXISTS |
| coach | `BookingsScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/bookings/BookingsScreen.kt` | 2 | 0 | 0 | EXISTS |
| coach | `CalendarScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/calendar/CalendarScreen.kt` | 5 | 0 | 0 | EXISTS |
| coach | `CoachFeedScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/feed/CoachFeedScreen.kt` | 4 | 0 | 0 | EXISTS |
| coach | `InboxScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/inbox/InboxScreen.kt` | 1 | 0 | 0 | EXISTS |
| coach | `NotificationsScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/notifications/NotificationsScreen.kt` | 0 | 0 | 0 | EXISTS |
| coach | `OverviewScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/overview/OverviewScreen.kt` | 9 | 0 | 0 | EXISTS |
| coach | `ProfileScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/profile/ProfileScreen.kt` | 10 | 0 | 0 | EXISTS |
| coach | `ProgramsScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/programs/ProgramsScreen.kt` | 6 | 0 | 0 | EXISTS |
| coach | `ProgramBuilderScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/programs/ProgramsScreen.kt` | 6 | 0 | 0 | EXISTS |
| coach | `RevenueScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/revenue/RevenueScreen.kt` | 0 | 0 | 0 | EXISTS |
| coach | `SessionsScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/sessions/SessionsScreen.kt` | 4 | 0 | 0 | EXISTS |
| coach | `SessionDetailScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/sessions/SessionsScreen.kt` | 4 | 0 | 0 | EXISTS |
| coach | `CoachSettingsScreen` | `android/coach/src/main/java/com/fitconnect/android/coach/ui/settings/CoachSettingsScreen.kt` | 0 | 0 | 0 | EXISTS |
| wear | `WearPersonaGlance` (voice + SOS) | `android/wear/.../WearPersonaGlance.kt` | 3 | 0 | 1 (`"SOS"`) | ORPHAN: no caller found in `android/wear` |

## 4. iOS (SwiftUI) views (28) — NOT_VERIFIED (no Mac, decision 23)

| View | Button( count | empty action |
|---|---|---|
| `iosApp/FitConnect/Athlete/AnalysisView.swift` | 1 | 0 |
| `iosApp/FitConnect/Athlete/AscendView.swift` | 0 | 0 |
| `iosApp/FitConnect/Athlete/AthleteBookingsView.swift` | 0 | 0 |
| `iosApp/FitConnect/Athlete/AthleteNotificationsView.swift` | 0 | 0 |
| `iosApp/FitConnect/Athlete/AthleteProfileView.swift` | 4 | 1 |
| `iosApp/FitConnect/Athlete/AthleteProgramsView.swift` | 0 | 0 |
| `iosApp/FitConnect/Athlete/AthleteSettingsView.swift` | 0 | 0 |
| `iosApp/FitConnect/Athlete/DashboardView.swift` | 0 | 0 |
| `iosApp/FitConnect/Athlete/DiscoverView.swift` | 0 | 0 |
| `iosApp/FitConnect/Athlete/FeedView.swift` | 0 | 0 |
| `iosApp/FitConnect/Athlete/HomeView.swift` | 4 | 0 |
| `iosApp/FitConnect/Athlete/MapActivityView.swift` | 0 | 0 |
| `iosApp/FitConnect/Athlete/MessagesView.swift` | 0 | 0 |
| `iosApp/FitConnect/Athlete/TelemetryView.swift` | 0 | 0 |
| `iosApp/FitConnect/Athlete/TrainHomeView.swift` | 3 | 0 |
| `iosApp/FitConnect/Athlete/VaultView.swift` | 0 | 0 |
| `iosApp/FitConnect/Athlete/WorkoutView.swift` | 0 | 0 |
| `iosApp/FitConnect/Auth/AuthView.swift` | 3 | 0 |
| `iosApp/FitConnect/Coach/AthletesView.swift` | 0 | 0 |
| `iosApp/FitConnect/Coach/CalendarView.swift` | 1 | 0 |
| `iosApp/FitConnect/Coach/CoachBookingsView.swift` | 0 | 0 |
| `iosApp/FitConnect/Coach/CoachNotificationsView.swift` | 0 | 0 |
| `iosApp/FitConnect/Coach/CoachProfileView.swift` | 2 | 0 |
| `iosApp/FitConnect/Coach/CoachProgramsView.swift` | 0 | 0 |
| `iosApp/FitConnect/Coach/CoachSettingsView.swift` | 0 | 0 |
| `iosApp/FitConnect/Coach/InboxView.swift` | 1 | 0 |
| `iosApp/FitConnect/Coach/OverviewView.swift` | 0 | 0 |
| `iosApp/FitConnect/Coach/RevenueView.swift` | 0 | 0 |

## 6. Confirmed defects, top 20 (hand-verified in current code)

| # | Severity | Item | Evidence | Category |
|---|---|---|---|---|
| 1 | ~~High (security)~~ **Retracted 2026-10-24 — false positive** | `GET /api/v1/workout-sessions?userId=<other>` was reported as leaking private rows. Re-review: the route filters every row with `canSelectWorkoutSession` (owner sees all; others only `public`+`shareable`). Regression tests added in f003bb0b (`tests/api/workout-sessions-visibility.test.ts`). | `apps/web/app/api/v1/workout-sessions/route.ts` | No vulnerability |
| 2 | High (security/cost) | `POST /api/persona/voice` has no auth and no rate limit; calls the TTS provider when `ELEVENLABS_API_KEY` is set and echoes raw `error.message`. | `apps/web/app/api/persona/voice/route.ts:17-30` | Persona route auth |
| 3 | High (fake data) | Live workout engine synthesises heart rate (`simHr = 148 + 12*sin(t/18)`) whenever no sensor reading exists, feeding `hrSamples` and HR zones. | `android/core-capture/.../LiveActivityEngine.kt:394-397` | Fabricated metric |
| 4 | High (fake data) | Android Activity/Ascend/Discover readiness uses `AthleteContentResolver` (package `demo`) which fills missing HRV/sleep/steps with `AthleteDemoCatalog` fallbacks and a readiness chart template. Labelled `LOCAL_DEMO`, but values are still rendered in the real app. | `android/athlete/.../demo/AthleteContentResolver.kt:29-125`; callers `ActivityScreen.kt:130,319`, `AscendIntelligenceScreen.kt:141`, `DiscoverScreen.kt` | Demo path in prod |
| 5 | Medium | Notifications are stored in process memory (`source: "memory"`); lost on every serverless cold start, not shared across instances. Read/unread state not persisted. | `apps/web/app/api/v1/notifications/route.ts:14-22` | Non-persistent feature |
| 6 | Medium | `ascend/progression` accepts `userId` from query/body when `auth.demo` is true; safe only if demo can never be true in prod. `NEXT_PUBLIC_DEMO_MODE` is SET in both `.env.local` files (value not inspected) and is a client-exposed flag. | `apps/web/app/api/v1/ascend/progression/route.ts:20,75`; `lib/auth/supabase/client.ts isDemoMode()` | Demo path reachability |
| 7 | Medium | `workout-sessions` GET returns `source: "LOCAL_DEMO"` with empty items when the DB is not configured, instead of an explicit UNAVAILABLE. | `workout-sessions/route.ts:29-31` | Dishonest state label |
| 8 | Medium | `WearPersonaGlance` (voice + SOS glance) has no caller: SOS on the watch is unreachable. | `android/wear/.../WearPersonaGlance.kt:44` | Orphan / dead feature |
| 9 | Medium (RLS) | Legacy RLS policies still key on `auth.uid()` (Supabase Auth) while identity is Firebase: migrations 001, 003, 011, 012, 021. Later migrations 027/028/030-033 lock tables to server-only/anon read-only, so client paths may be closed, but effective policy state was NOT verified against the live DB (no DB access in Phase A). | `supabase/migrations/*` grep | RLS/Firebase identity mismatch |
| 10 | Low (a11y) | Status chips rendered as clickable `EliteChip` with `onClick = {}` (announced as buttons, do nothing). | `StrengthWorkoutScreen.kt:349`, `design-ui/maps/FitConnectRouteMap.kt:87` | Dead control |
| 11 | Low (i18n) | Signup terms checkbox label hardcoded English: "I agree to the Terms of Service and Privacy Policy." | `apps/web/components/auth-shell.tsx:~496` | Untranslated |
| 12 | Low (i18n) | Android screens with hardcoded `Text("...")` literals: Discover 12, Nutrition 12, Telemetry 9, Programs 5, Sports 4, Recovery 3, Daily Activity 2, Notifications 2, Sleep 2, Vault 2, Settings 1. | section 3 | Untranslated |
| 13 | Low (i18n) | 77 web JSX text nodes outside `t()` flagged by the scanner (see section 5, needs per-item triage). | section 5 | Untranslated |
| 14 | Low | `FakeNotificationGateway` lives in `android/foundation/src/main` (production source set); confirm it is not bound in release DI. | `android/foundation/.../notifications/FakeNotificationGateway.kt` | Fake in prod source set |
| 15 | Low | `/api/trpc-playground` route exists in the production app (gated by `isDemoMode()` only). | `apps/web/app/api/trpc-playground/route.ts` | Dev surface in prod |
| 16 | Low | 40 API handlers have no auth helper the scanner recognised. Spot-checks show most use `requireAthleteId`/`requireCoachId`/`resolveIntegrationAthlete` (OK); still unreviewed: `martial-arts`, `leads` (rate-limited only, public by design?), `zenith/*`, `ios/install`, `health`. | section 2 | Needs review |
| 17 | Low | Web pages with no `loading.tsx`/`error.tsx` boundary next to them: see section 1 (`n` columns). | section 1 | Missing states |
| 18 | Low (perf) | 33 ESLint warnings incl. `<img>` instead of `next/image`, unused vars, hook deps. | `pnpm run lint` log | Quality |
| 19 | Info | iOS: 28 SwiftUI views, 19 `Button(`s, 1 empty action (`AthleteProfileView`). Not compiled (no Mac). | section 4 | NOT_VERIFIED |
| 20 | Info | `dangerouslySetInnerHTML`: 7 real uses. `frames.tsx` sanitises with DOMPurify; layout/landing uses inject constant bootstrap scripts, `JSON.stringify` JSON-LD/lang, and server-rendered static SVG. No user-controlled HTML found, but JSON-LD via `JSON.stringify` does not escape `</script>`; keep inputs constant. | `app/layout.tsx:77,83,87`, `landing/zenith/*` | Unsafe-render lead |

## 7. Historical leads re-verified (2026-10-24, code only)

| Lead | Current state | Evidence |
|---|---|---|
| Persona route trusts client `userId` | `persona/chat` now uses `requireAuth` and `auth.user.id` (fixed). `persona/voice` has **no auth at all** (open, item 2). | `app/api/persona/chat/route.ts:8,30` |
| Disabled signup continuation | Not reproduced: `signup-wizard.tsx` Continue is `disabled={!canContinue}` (validation-gated), submit `disabled={submitting}`. Runtime not exercised. | `components/auth/signup-wizard.tsx:302,320` |
| `dangerouslySetInnerHTML` | Still present (7 uses), no user-controlled input found (item 20). | see item 20 |
| Readiness/HRV placeholders | Web `/api/v1/readiness` returns `null` for missing HRV/score (honest). Android still fabricates (items 3, 4). | `app/api/v1/readiness/route.ts:26,55,61` |
| SOS locale default | No hardcoded Brazil found. Web `PersonaSOSCard` defaults to `NOT_CONFIGURED` with no number and no auto-call. Wear SOS glance unreachable (item 8). | `components/persona/persona-cards.tsx:288-315` |
| RLS / Firebase identity mismatch | Partially mitigated by server-only grants (027-033); legacy `auth.uid()` policies remain; live state unverified (item 9). | migrations grep |
| Client userId elsewhere | `reactions`, `push/register` reject mismatched `userId` (OK). `notifications` POST allows a different target only for admin or entitled coach with consented link (OK). `workout-sessions` GET filters by ownership/visibility (item 1 retracted, false positive). | route files |


## 5. Static flags (raw)

Counts: HARDCODED_STRING=77, DEMO=416, CLIENT_USERID=11, DANGEROUS_HTML=11, FAKE_METRIC=37, TODO=68, DEAD=9. Most `DEMO`/`FAKE_METRIC` hits are tests, gating code or provenance enums; only the hand-confirmed ones in section 6 are defects.


### DEAD (9)

- `android/athlete/src/main/java/com/fitconnect/android/athlete/ui/workout/StrengthWorkoutScreen.kt:349` — `onClick = {},`
- `android/design-ui/src/main/java/com/fitconnect/android/designui/catalog/DesignSystemCatalog.kt:203` — `EliteButton("Primary", onClick = {})`
- `android/design-ui/src/main/java/com/fitconnect/android/designui/catalog/DesignSystemCatalog.kt:204` — `EliteButton("Secondary", onClick = {}, variant = EliteButtonVariant.Secondary)`
- `android/design-ui/src/main/java/com/fitconnect/android/designui/catalog/DesignSystemCatalog.kt:205` — `EliteButton("Ghost", onClick = {}, variant = EliteButtonVariant.Ghost)`
- `android/design-ui/src/main/java/com/fitconnect/android/designui/catalog/DesignSystemCatalog.kt:206` — `EliteButton("Destructive", onClick = {}, variant = EliteButtonVariant.Destructive)`
- `android/design-ui/src/main/java/com/fitconnect/android/designui/catalog/DesignSystemCatalog.kt:243` — `EliteButton("Primary loading", onClick = {}, loading = true)`
- `android/design-ui/src/main/java/com/fitconnect/android/designui/catalog/DesignSystemCatalog.kt:244` — `EliteButton("Primary success", onClick = {}, status = com.fitconnect.android.designui.components.EliteButtonSt`
- `android/design-ui/src/main/java/com/fitconnect/android/designui/catalog/DesignSystemCatalog.kt:398` — `EliteSettingsRow(title = "Appearance", trailing = "HONEYCOMB · SUBTLE", onClick = {})`
- `android/design-ui/src/main/java/com/fitconnect/android/designui/maps/FitConnectRouteMap.kt:87` — `onClick = {},`

### CLIENT_USERID (11)

- `apps/web/app/api/v1/ascend/progression/route.ts:20` — `const userId = auth.demo ? searchParams.get("userId") ?? auth.user.id : auth.user.id;`
- `apps/web/app/api/v1/ascend/progression/route.ts:75` — `const userId = auth.demo ? body.userId ?? auth.user.id : auth.user.id;`
- `apps/web/app/api/v1/community/posts/[id]/reactions/route.ts:41` — `if (body?.userId && body.userId !== auth.user.id) {`
- `apps/web/app/api/v1/notifications/route.ts:38` — `const targetUserId = body.userId?.trim() // auth.user.id;`
- `apps/web/app/api/v1/push/register/route.ts:23` — `if (body.userId && body.userId !== auth.user.id) {`
- `apps/web/app/api/v1/workout-sessions/route.ts:27` — `const targetUserId = url.searchParams.get("userId") ?? auth.user.id;`
- `apps/web/app/api/v1/workout-sessions/route.ts:66` — `if (!body?.sessionId // !body.userId // !body.idempotencyKey // !body.activityId) {`
- `apps/web/app/api/v1/workout-sessions/route.ts:69` — `if (!assertGuidedOwnership(auth.user.id, body.userId) // !assertOutdoorOwnership(auth.user.id, body.userId)) {`
- `apps/web/lib/fitness/complete-guided-workout.ts:61` — `${body.userId},`
- `apps/web/lib/fitness/complete-guided-workout.ts:84` — `${body.userId},`
- `apps/web/lib/fitness/complete-outdoor-activity.ts:76` — `${body.userId},`

### DANGEROUS_HTML (11)

- `apps/web/app/layout.tsx:77` — `dangerouslySetInnerHTML={{`
- `apps/web/app/layout.tsx:83` — `dangerouslySetInnerHTML={{`
- `apps/web/app/layout.tsx:87` — `<script dangerouslySetInnerHTML={{ __html: introBootstrapScript() }} />`
- `apps/web/components/landing/zenith/frames.tsx:57` — `if (html !== undefined) return { dangerouslySetInnerHTML: { __html: DOMPurify.sanitize(html, SCREEN_HTML_CONFI`
- `apps/web/components/landing/zenith/landing-page.tsx:22` — `<script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(lang)};` }} />`
- `apps/web/components/landing/zenith/landing-page.tsx:23` — `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />`
- `apps/web/components/landing/zenith/scene-stage.tsx:29` — `<div className="zl-stage__art" dangerouslySetInnerHTML={{ __html: renderStatic(<SceneArt id={scene} uid={`zls-`
- `apps/web/components/landing/zenith/sections-core.tsx:27` — `<div className="absolute inset-0" dangerouslySetInnerHTML={{ __html: renderStatic(<MapArt uid="zl-map" />) }} `
- `apps/web/lib/landing/static-markup.ts:6` — `* `dangerouslySetInnerHTML` keeps them out of the RSC payload as element trees (one string instead`
- `apps/web/lib/landing/static-markup.ts:87` — `if (key === "children" // key === "key" // key === "ref" // key === "dangerouslySetInnerHTML") continue;`
- `apps/web/lib/landing/static-markup.ts:134` — `const inner = props.dangerouslySetInnerHTML as { __html?: string } / undefined;`

### HARDCODED_STRING (77)

- `apps/web/app/(app)/coach/dashboard/page.tsx:88` — `<p className="eos-label-caps text-eos-voltline">Voltline demo</p>`
- `apps/web/app/(app)/coach/profile/page.tsx:23` — `<p className="font-semibold text-ink-50">Match my coach theme for athletes</p>`
- `apps/web/app/(app)/dashboard/page.tsx:143` — `<Link href="/settings/wearables">Connect a device</Link>`
- `apps/web/app/(app)/dashboard/page.tsx:146` — `<Link href="/onboarding/athlete">Finish onboarding</Link>`
- `apps/web/app/(app)/dashboard/page.tsx:208` — `<p className="eos-label-caps text-eos-voltline">Voltline demo</p>`
- `apps/web/app/(app)/error.tsx:20` — `<h1 className="font-display text-2xl font-bold">Dashboard error</h1>`
- `apps/web/app/(app)/error.tsx:27` — `<Link href={home}>Back to dashboard</Link>`
- `apps/web/app/(app)/sessions/[id]/room/page.tsx:89` — `<p className="mt-4 text-lg font-semibold text-ink-50">Demo video room</p>`
- `apps/web/app/(app)/settings/appearance/page.tsx:24` — `<p className="font-semibold text-ink-50">Match my coach</p>`
- `apps/web/app/(marketing)/investors/page.tsx:46` — `<h2 className="text-xl font-semibold text-eos-on-surface">Product surfaces</h2>`
- `apps/web/app/(marketing)/investors/page.tsx:80` — `<h2 className="text-xl font-semibold text-eos-on-surface">Request materials</h2>`
- `apps/web/app/(marketing)/onboarding/coach/page.tsx:184` — `<p className="text-sm font-semibold text-ink-200">Drop files or click to upload</p>`
- `apps/web/app/(marketing)/privacy/page.tsx:28` — `<h2 className="text-lg font-semibold">Health and location</h2>`
- `apps/web/app/(marketing)/programs/page.tsx:62` — `action={<RealtimeBadge>Programs live</RealtimeBadge>}`
- `apps/web/app/(marketing)/programs/[id]/page.tsx:35` — `<Link href="/programs">Browse programs</Link>`
- `apps/web/app/(marketing)/programs/[id]/page.tsx:161` — `<h2 className="text-sm uppercase tracking-[0.18em] text-ink-400">Sample workout</h2>`
- `apps/web/app/(marketing)/programs/[id]/page.tsx:202` — `<h2 className="text-sm uppercase tracking-[0.18em] text-ink-400 mb-4">Athlete results</h2>`
- `apps/web/app/(marketing)/trainer/[id]/page.tsx:190` — `<h2 className="font-display text-2xl font-semibold">About me</h2>`
- `apps/web/app/(marketing)/trainer/[id]/page.tsx:324` — `<h2 className="font-display text-2xl font-semibold">Athlete reviews</h2>`
- `apps/web/app/(marketing)/trainer/[id]/page.tsx:358` — `<p className="text-sm text-ink-400">Starting from</p>`
- `apps/web/app/brand/page.tsx:96` — `<h2 className="text-xs uppercase tracking-[0.18em] text-white/40 mb-4">Size tests</h2>`
- `apps/web/app/brand/page.tsx:108` — `<p className="mt-2 text-[10px] text-black/50">Black on white</p>`
- `apps/web/app/brand/page.tsx:112` — `<p className="mt-2 text-[10px] text-white/50">White on black</p>`
- `apps/web/app/brand/page.tsx:116` — `<p className="mt-2 text-[10px] text-neutral-700">Emboss test</p>`
- `apps/web/components/auth/elite/elite-auth.test.tsx:11` — `<p>Form body</p>`
- `apps/web/components/auth/signup-wizard.tsx:221` — `<Headline>Experience level</Headline>`
- `apps/web/components/auth/signup-wizard.tsx:262` — `<Headline>Create account</Headline>`
- `apps/web/components/auth-gate.tsx:129` — `<p className="text-lg font-semibold text-ink-100">Sign in required</p>`
- `apps/web/components/auth-gate.tsx:151` — `<Link href={`/signin?next=${encodeURIComponent(pathname)}`}>Sign in</Link>`
- `apps/web/components/booking/recovery-booking-modal.tsx:178` — `<Link href="/discover">Find a coach</Link>`
- `apps/web/components/coach/earnings-dashboard.tsx:172` — `<th className="px-4 py-3">Coach net</th>`
- `apps/web/components/coach/plan-builder.tsx:128` — `<h2 className="text-sm font-semibold text-ink-100">Exercise library</h2>`
- `apps/web/components/dashboard/dashboard-shell.test.tsx:39` — `<p>Dashboard body</p>`
- `apps/web/components/dashboard/dashboard-shell.test.tsx:53` — `<p>Legacy dashboard</p>`
- `apps/web/components/dashboard/integrations-hub.tsx:208` — `<p className="text-ink-500">Daily quota</p>`
- `apps/web/components/dashboard/os/ai-insights-panel.tsx:69` — `<LabelCaps className="text-eos-on-surface">Recovery needs your data</LabelCaps>`
- `apps/web/components/dashboard/os/coach-alerts.tsx:117` — `<span className="text-sm font-semibold text-ink-200">Net payout</span>`
- `apps/web/components/dashboard/os/hrv-chart-full.tsx:62` — `<p className="font-display text-base font-bold text-ink-100">Recovery trend</p>`
- `apps/web/components/dashboard/os/hrv-chart-full.tsx:78` — `<p className="font-display text-base font-bold text-ink-100">Recovery trend</p>`
- `apps/web/components/dashboard/os/readiness-card-full.test.tsx:33` — `headerAction={<button type="button">How it works</button>}`
- `apps/web/components/dashboard/os/sessions-panel.tsx:54` — `<Link href="/discover">Find a coach</Link>`
- `apps/web/components/dashboard/os/sessions-panel.tsx:83` — `<Link href="/discover">Find a coach</Link>`
- `apps/web/components/dashboard/os/sessions-panel.tsx:87` — `<Link href="/settings/wearables">Connect a device</Link>`
- `apps/web/components/elite-os/elite-os.test.tsx:31` — `render(<EliteButton>Start session</EliteButton>);`
- `apps/web/components/gamification/gamification-panel.tsx:138` — `<p className="text-xs font-bold uppercase tracking-wider text-volt-500">Super mission</p>`
- `apps/web/components/inbox/message-inbox.tsx:199` — `action={<RealtimeBadge>Live sync</RealtimeBadge>}`
- `apps/web/components/ios-install/installation-help.tsx:57` — `<li>Live workout</li>`
- `apps/web/components/ios-install/installation-help.tsx:58` — `<li>Background workout</li>`
- `apps/web/components/landing/zenith/frames.test.tsx:110` — `<span>Child copy</span>`
- `apps/web/components/loops/celebrations/streak-card.tsx:10` — `<p className="text-xs uppercase tracking-[0.18em] text-ink-400">Shared streak</p>`
- `apps/web/components/martial-arts/combat-desk.tsx:159` — `<p className="font-display text-2xl">Athlete combat profile</p>`
- `apps/web/components/martial-arts/combat-desk.tsx:199` — `<p className="font-display text-2xl">Manual confirmation</p>`
- `apps/web/components/martial-arts/martial-arts-experience.tsx:144` — `<dt className="eos-label-caps text-eos-telemetry">Rank system</dt>`
- `apps/web/components/mobile-app-launcher.tsx:187` — `<span className="block font-semibold text-ink-50">Sign in</span>`
- `apps/web/components/nutrition/grocery-experience.tsx:143` — `<h1 className="font-display text-3xl text-eos-on-surface">Shopping list</h1>`
- `apps/web/components/nutrition/grocery-experience.tsx:150` — `<Link href="/nutrition">Nutrition hub</Link>`
- `apps/web/components/nutrition/meal-plan-experience.tsx:192` — `<Link href="/nutrition">Nutrition hub</Link>`
- `apps/web/components/nutrition/meal-plan-experience.tsx:314` — `<Link href="/nutrition/recipes">Open recipes</Link>`
- `apps/web/components/nutrition/nutrition-experience.tsx:165` — `<h1 className="font-display text-3xl text-eos-on-surface">Fuel the session</h1>`
- `apps/web/components/nutrition/nutrition-experience.tsx:187` — `<Link href="/profile">Sport identity</Link>`
- `apps/web/components/nutrition/recipe-experience.tsx:147` — `<h1 className="font-display text-3xl text-eos-on-surface">Cook with context</h1>`
- `apps/web/components/nutrition/recipe-experience.tsx:154` — `<Link href="/nutrition">Nutrition hub</Link>`
- `apps/web/components/nutrition/recipe-experience.tsx:285` — `<Link href="/nutrition/meals">Swap into meal plan</Link>`
- `apps/web/components/profile/sports-identity-form.tsx:87` — `<p className="text-[10px] uppercase tracking-widest text-eos-on-surface-subtle">Primary sport</p>`
- `apps/web/components/profile/sports-identity-form.tsx:132` — `<p className="text-[10px] uppercase tracking-widest text-eos-on-surface-subtle">Primary goal</p>`
- `apps/web/components/shell/admin-shell.test.tsx:14` — `AdminNav: () => <nav data-testid="admin-nav">Admin nav</nav>`
- `apps/web/components/shell/admin-shell.test.tsx:21` — `<p>Admin panel</p>`
- `apps/web/components/shell/admin-shell.test.tsx:34` — `<p>Admin panel</p>`
- `apps/web/components/shell/elite/elite-app-page.test.tsx:9` — `<p>Panel body</p>`
- `apps/web/components/shell/route-modal.test.tsx:19` — `<p>Form content</p>`
- `apps/web/components/train/today-sport-engine.tsx:40` — `<p className="eos-label-caps text-eos-telemetry">Session blocks</p>`
- `apps/web/components/train/train-experience.tsx:603` — `<GhostButton onClick={finishNow}>Finish workout</GhostButton>`
- `apps/web/components/train/train-experience.tsx:863` — `<GhostButton onClick={onBack}>Back to catalog</GhostButton>`
- `apps/web/components/train/train-experience.tsx:982` — `<GhostButton onClick={props.onSkip}>Skip exercise</GhostButton>`
- `apps/web/components/trainer/coach-cockpit-preview.tsx:52` — `action={<RealtimeBadge>Live cockpit</RealtimeBadge>}`
- `apps/web/components/trainer/coach-cockpit-preview.tsx:78` — `<p className="font-display text-lg font-bold">Performance telemetry</p>`
- `apps/web/components/ui-glass/premium-system.test.tsx:18` — `<RealtimeBadge>Live sync</RealtimeBadge>`

## Android Zenith pass — 2026-10-24 (afternoon)

| Screen | Android athlete | Android coach | Data honesty | Commit | Capture |
|---|---|---|---|---|---|
| Feed (10) | Zenith greeting, tabs, FAB | Same Zenith feed (shared slot), inbox in header | real feed only | earlier today | android-*-feed-v2/v3 |
| TREINO (13) | Plano/Livre/Programas tabs, recommended hero | Sessões list (Zenith rows, pt-PT lifecycle) | real sessions | ede6f81a | android-athlete-train-v2, android-coach-sessions-v2 |
| Ascend (16) | Tabs, overall ring, tile grid, next step | Zenith KPI tiles; seeded 91/78/86/34%/€7420 hidden in demo | demo values → Sem dados | 48678fbc, f1b1de52, ede6f81a | android-athlete-ascend-*-v2, android-coach-ascend-v2 |
| Recuperação | Ring + tiles + styled trend, pt-PT; demo vitals/recs removed | — | measured or real API only | 68251d14 | android-athlete-recovery-v2 |
| Sono (17) | Ring + tiles + stages empty state, pt-PT | — | telemetry only; seeded 7h 18m no longer shown | 68251d14 | android-athlete-sleep-v2 |
| Painel (coach) | — | KPI tiles 2×2; revenue hidden in demo | demo revenue → Sem dados | ede6f81a | android-coach-dashboard-v2 |
| Map, Perfil, Conexões, Notificações, Definições, Ajuda | pending | pending | — | — | — |

### Update 2026-10-24 17:00 (Europe/Lisbon)
- Coach Painel: Zenith header + Agora card; seeded AI brief hidden in demo (590c22e5). Capture android-coach-dashboard-v3.
- Perfil (18) Android athlete: Zenith header "Perfil" + name/sessions/goals meta + volt "Menu completo" pill (62f9454b). Capture android-athlete-profile-v2. Hero/switcher sections below still legacy style; coach Perfil and web parity pending.
- Full menu re-captured opaque above the bar; Fight Mode/Insights → Modo combate/Análises (pt-PT, es) (49f85749). Capture android-athlete-full-menu-v4.
- Pending: Agora card buttons, Conexões, Notificações, Definições, Ajuda, TREINO live/summary. Map intentionally skipped (other agent).

### Update 2026-10-24 17:30 (Europe/Lisbon)
| Item | Status | Commit | Capture (zenith-2026-10-24/) |
|---|---|---|---|
| Agora buttons + app-wide calm buttons (flat pill, no glow/sheen) | done | 2e55012c | android-coach-dashboard-v4 |
| Calm headers (no hex badge / honeycomb divider) app-wide | done | 6cec45cf | android-athlete-settings-v2 |
| Notificações (Android) pt-PT, no raw deep links/UNREAD codes, seeded demo inbox hidden | done | 6cec45cf | android-athlete-notifications-v2 |
| Conexões categories/details localized pt-PT/en/es | done | a1fb7d5d | android-athlete-connections-v2 |
| TREINO live/rest/summary: pt-PT phase labels, localized progression, dev effort note removed | done | 0dedda54 | android-athlete-train-live-v2, -rest-v2, -summary-v3 |
| Perfil coach Zenith header; pt-PT string scan fixes | done | c7b8c64c | android-coach-profile-v3 |
| Perfil athlete full scroll (masked email) | reviewed | 62f9454b | android-athlete-profile-v3-s1..s4 |
| Web parity: Definições/Notificações/theme pt-PT | done | 0b2d2a78 | web-mobile-settings-v3, web-mobile-notifications-v3, web-mobile-profile-v2, web-mobile-coach-profile-v2 |
| Ajuda | blocked: no Help screen/route or content contract on Android or web (Feed "Ajuda" link opens Perfil) | — | — |
| Feeling rating on summary | not built: no feeling field in the workout-session contract | — | — |
| Map | skipped (other agent) | — | — |
Known: web /notifications stayed on "A carregar notificações…" during capture (API slow/hanging locally); remaining pt==en strings are proper nouns (sports, brands).

## Zenith pass 2026-10-24 (late): Perfil v4 + notifications diagnosis

- Android athlete Perfil (68dd946b): body follows mockup 18. Identity row (avatar, name, role, level/XP bar), devices card (Wearable/Saúde/Apps), menu rows (Conexões, Metas, Definições, Privacidade), experience switcher moved below. Seeded body metrics, medical and emergency fields are hidden in local demo. Captures: android-athlete-profile-v4-s1..s3, sbs-android-athlete-profile-v4.
- Android coach Perfil (f8872b90): flat identity ZCard, workspace ZMenuRow list replaces the button stack, switcher and appearance moved below. Captures: android-coach-profile-v4-s1..s2. Open item: the Inteligência desportiva cards still show catalog sport surfaces (e.g. Readiness 72) and need a data-source check.
- Web Perfil parity (/profile, /coach/profile): pending.
- Web notifications: not a bug. The dev route compiles on the first hit and takes longer than the 3.5 s capture wait. /api/notifications returns 200 in 679 ms with an empty postgres list, and the page shows "Sem notificações por agora." Capture: web-mobile-notifications-v4.
- Ajuda: blocked until Eduardo confirms its content. Map: skipped (owned by another agent).
- Checks: Gradle coach unit tests and installDebug ran locally. CI is unavailable (GitHub Actions blocked).
## Zenith pass 2026-10-24 (evening): web Perfil parity + coach honesty + test fixes

- Web /profile and /coach/profile follow mockup 18 through the shared ZenithProfileBody component: title with a compact "Menu completo" pill, identity card, devices card (athlete only), menu rows (athlete: Conexões, Metas, Definições, Privacidade; coach: Atletas, Sessões, Receita, Mensagens, Notificações, Definições), experience switcher below. The web level/XP bar is left out because the web has no real source for it. Captures: web-mobile-profile-v4, web-mobile-coach-profile-v4, sbs-web-profile-athlete-coach-v4.
- The experience switcher on web is now localized pt/en/es (it was hard-coded English).
- Android coach Inteligência desportiva: "Readiness 72 · trend · ACWR" and "Load risk" came from DefaultCoachSportsFacade feeding a fixed synthetic LoadSeries and ReadinessInputs, not real athlete data. They are replaced with "Sem dados de atletas ligados para esta modalidade." The seeded demo documents (threshold-warmup.pdf, drill-video.mp4) are hidden in local demo and an empty state is shown instead. Capture: android-coach-profile-v5-bottom.
- vitest: the 3 failures were caused by this Zenith work. tokens-sync: eaffbd37 set the CSS glows to 0.14/0.16, so packages/design-tokens now matches. menu-parity: the Android pt labels changed in 1f7ae28e and 49f85749, so the web pt labels now match ("Ascend · Painel", "Modo combate", "Análises").
- Checks: web tsc clean. vitest: 1221 passed, 11 skipped, 0 failed. Android athlete unit tests rerun with --rerun (85 tests, 0 failures). Coach and design-ui unit tests pass. installDebug OK. CI is unavailable.
## Zenith pass 2026-10-24 (night): screens 01-09, 20-23, coach es

- 01 Splash (Android e1994666): tagline "O teu mundo desportivo, num só lugar." plus a "Já tens conta? Entrar" link (logged-out only) that goes straight to sign-in. No artificial delay was added. Capture: android-splash-v1 / sbs-android-splash-v1.
- 02-04 Onboarding (Android): new pre-auth IntroPager, 3 pages (Treina melhor / Conecta a tua saúde / Explora a comunidade), bundled photos, dot indicator, Seguinte/Começar plus Saltar. The copy promises only shipped features (plans and workout metrics, Health Connect, feed and spots). Nothing is persisted locally. It replaces the old guest FoundationScreen. The post-sign-in athlete setup onboarding is unchanged. Captures: android-onboarding-1..3-v1 + sbs.
- 05 Login (Android): flat Zenith layout (no honeycomb, glass card, theme picker or intro gating), lockup, Bem-vindo, 12dp field gap, 44dp show/hide password, "Esqueceste a palavra-passe?", "ou" divider, Google/Apple shown only when identity core is configured, "Não tens conta? Regista-te". Web (97f6bcfe): on mobile the marketing aside and glow blobs are desktop-only, so the form is on the first screen. Web providers stay above the form (existing OAuthRow). Captures: android-login-v1, web-mobile-signin-v1 + sbs.
- 07 Verification/register: Android register/forgot/verify use a back button, shield or mail icon and title. There is no name field because the register contract has none. Web sign-up wizard is now pt/en/es and the simulated "Building your AI profile" step (timer-faked insight) was removed: Goals, Experience, Account. Captures: android-register-v1, android-forgot-v1, web-mobile-signup-v1 + sbs.
- 08 Role selection: not built on purpose. The product contract (unified account, athlete-first, Coach unlocked from Perfil; tests/identity/athlete-first) forbids a role choice at sign-up. Mode switching stays in Perfil.
- 09 Permissions: not built as a wall. Spec 6.4 requires in-context requests. Existing per-flow requests (Health Connect, location, notifications) stay. A permissions-status overview would be a new settings surface, pending a decision.
- 20 Marketplace (web 25bc9bbb): list layout with search, sport chips derived only from live data, one action per coach (profile), price only when the API returns one (no currency assumed), honest empty, error and retry states. The live directory is currently empty, so the empty state is captured. Android has no marketplace screen.
- 21 Marcação: not changed. The booking flow lives on /trainer/[id] and cannot be exercised while the directory is empty. No slots were invented.
- 22 Persona chat (web): pt-PT/en/es, pt-BR greetings and NOT_CONNECTED/engineering copy replaced, 3 free-text suggestions sent as messages, the "unknown" freshness tag hidden. Android has no Persona screen (AthleteMenu marks it "no Android equivalent yet"). 23 Voice not changed.
- Coach module values-es (801a9327): 321 entries, key parity with pt/en.
- Checks: Android app, coach and design-ui unit tests plus installDebug pass (StringResourcesParityTest updated for the new tagline). Web tsc clean. vitest: 1222 passed, 11 skipped, 0 failed. e2e helper signUpAthlete was updated for the 3-step wizard but not run (GitHub Actions blocked, no local e2e run).
## Zenith pass 2026-10-25: Ajuda (26)

- Web `/help` (new app/(app)/help/page.tsx): FAQ (5 accordion items, only about shipped features: Atleta/Treinador switch in Perfil, connecting devices, why "Sem dados", language/theme, privacy), "Enviar email ao suporte" via `mailto()` with FITCONNECT_CONTACT_EMAIL, and Legal links to /privacy and /terms. pt-PT default, en/es. Added a Menu completo entry "help" (group account, Ajuda/Help/Ayuda) and "/help" to the server protected prefixes.
- Android: shared `ZenithHelpScreen` in design-ui (strings dui_help_* in pt/en/es). Mail opens via ACTION_SENDTO, legal pages via ACTION_VIEW on https://fitconnect-phi.vercel.app/privacy|terms. Athlete: AthleteDest.HELP (`athlete/help`, deep link fitconnect://app/athlete/help) and AthleteMenu item "help" (parity with web). Coach: CoachDest.HELP (`coach/help`). Dead links fixed: athlete Feed side-sheet "Ajuda" and coach Feed side-sheet "Ajuda" used to open Perfil and now open Ajuda.
- Not built: "Reportar um problema" from the mockup, because there is no reporting backend; the support email covers it.
- Captures: android-help-v1, -open, -bottom; web-mobile-help-v1, -open (each with sbs-*, mockup 26).
- Checks: web tsc clean; vitest full run 1222 passed, 0 failed after adding /help to protected prefixes (the route-protection test caught the gap). Android design-ui, athlete, coach and app unit tests plus installDebug pass.

## Zenith pass 2026-10-25 (cont.): Android Persona (22), EN scan, Wear round

- 22 Persona (Android): new athlete screen `athlete/persona` (PersonaChatScreen) on the real POST /api/persona/chat (Firebase bearer via OkHttpApiClient). Leo/Maya picker, 3 suggestions sent as messages, user/assistant bubbles, "A pensar…" while waiting. Honest states: local demo session or 401/403 shows "A Persona requer uma conta real" with input disabled (nothing sent, nothing invented); other failures show an error with "Tentar outra vez" (resends the last message). Menu completo now has Persona (removed from WEB_ONLY, so web/Android parity holds). pt/en/es. Capture: android-persona-v1 + sbs (demo account, so the requires-account state). A live reply was not exercised: no real-account Android session and the :3002 API was not running.
- Leftover EN (Android): 40 hard-coded EN UI literals moved to pt/en/es resources in Programs, Sports, Daily activity, Performance vault, Telemetry, Nutrition and Discover. Left as is: proper nouns (Health Connect, FITCONNECT WATCH, martial-art names), local-demo seed titles in repositories, the debug-only Crashlytics card, and 3 templated lines (Discover price tier/booking header, Nutrition subtitle, Telemetry HC SDK line).
- Wear round (fitconnect_wear_round AVD): still open before this pass. The full-width "MAIS" button on the readiness page was clipped by the round bezel. It is now 75% width. Captures: wear-round-v1 (before), wear-round-v2 and v2-bottom (after), sbs-wear-round-before-after.
- Empty-state audit (scan): the screens touched show honest empty/unavailable copy (Sem dados, INDISPONÍVEL, Ainda sem programas, Sem sinais vitais em direto). No new fake values were found in the scanned literals.
- Checks: full web vitest measured this turn: 292 files passed, 2 skipped; 1222 tests passed, 11 skipped, 0 failed. Android athlete and app unit tests, wear unit tests, assembleDebug and install pass.

## Zenith pass 2026-10-25 (cont. 2): real-account Persona, web sign-in providers

- Persona, Android with a real account: blocked. The debug build has no `android/app/google-services.json` (gitignored; the build notes it only matches the release applicationId), so FIREBASE_CONFIGURED=false and the app uses LocalAuthRepository. Signing in with the QA admin on the emulator gives a LOCAL_DEMO session with no Firebase token, so Persona correctly shows the requires-account state. A temporary host proxy :3002→:3001 was used for the API and then stopped.
- Persona, real reply verified on web instead (QA admin, real Firebase session): POST /api/persona/chat returned 200, mode "online", grounded=false. The reply is the rule-based orchestrator fallback (packages/ai), not an LLM. It used pt-BR ("Fala, atleta!") and engineering text (NOT_CONNECTED); now pt-PT, e.g. "Olá! Sou o Leo. Ainda não tenho sensores, dados de saúde, Spots, clima nem transportes ligados, por isso não invento valores." Device replies too. Tests updated (tests/persona/persona-orchestrator.test.ts). Captures: web-mobile-persona-real-v1 (before), v2 (after) + sbs.
- ONLINE badge: it reflects `navigator.onLine` (device network), not a live Persona service health check. Accurate for connectivity, but it is not a service status.
- Web sign-in providers, checked against the Firebase project with createAuthUri (public web key, in-process only):
  - Google: CONFIGURED (provider enabled; code path signInWithGoogle).
  - LinkedIn: MISSING (OPERATION_NOT_ALLOWED; no code path).
  - Microsoft: MISSING (OPERATION_NOT_ALLOWED; no code path).
  - Apple: MISSING (OPERATION_NOT_ALLOWED; no Firebase code path).
  - Email/password: CONFIGURED.
  - Env (root .env.local): NEXT_PUBLIC_FIREBASE_* SET; no LinkedIn/Microsoft/Apple keys.
  The OAuthRow now shows only Google on the Firebase backend (it previously showed four buttons and three answered "method unavailable"). The demo backend is unchanged. Capture: web-mobile-signin-providers-v2 + sbs.
- Sign-up e2e helper: not run. Against local it would create a real account in the live Firebase project, which breaks the no-writes rule. It needs an emulator or a throwaway project.
- Checks: web tsc clean; full vitest 1222 passed, 11 skipped, 0 failed after the test update.

## 2026-10-25 (t71u/t72u): Zenith athlete setup, global calm pass, single worktree

- Athlete setup (Android, 7588ec29): rebuilt in the Zenith style. Back + "Passo N de 6" + thin progress, one title per step, chips, one full-width primary button. Removed the LOCAL_DEMO badge, "SYS.INIT · STEP n/6", "SYS.ONBOARD" loader, and the "Athlete Pro" plan card with simulated billing. Step 5 is now just a preference ("Como queres treinar?"). pt/en/es. Captures: android-athlete-setup-v2-s5, android-athlete-setup-v2-strip.
- Global calm (design-ui, 14ff6f8c): EliteSysLabel hides system-code labels (SYS.*, "... COMMAND", "... LANE", MODULE, PROTOCOL, "... OS"); the remaining overlines use a quiet label style instead of instrument mono. EliteOnboardingProgress has no SYS.INIT. EliteLoading has no SYS.* caption. HoneycombDivider is a plain hairline. HexBadge is round. HexStatus uses a quiet label style. This applies to every athlete/coach screen that uses these components. Coach setup subtitle "Iniciar centro de comando · …" removed.
- Still to review screen by screen: secondary Android screens (Programs, Discover, Settings, Telemetry, Nutrition, coach Athletes/Bookings/Calendar/Revenue/Inbox) and the web equivalents. The Feed "Explorar" tab shows no empty-state text when empty.
- Worktrees: D:\fitconnect-extras, D:\fitconnect-persona and D:\fc-map-wt removed (all HEADs were already on origin). fc-map-wt's uncommitted map e2e work was backed up to %TEMP%\fc-backup-fc-map-wt first. Remaining: D:\fitconnect (protected) and D:\fitconnect-latest. D:\fc-spots-localdb (not a git checkout; local spots DB helper) was left in place.

## Premium glass + neumorphism pass (t74s597, t75u, t76u), 2026-10-25
- Supersedes decision 30 (opaque bar). Bottom bar on Android and web is now a floating frosted-glass pill: 12dp side and 8dp bottom margin, 26dp radius, translucent fill, specular top highlight, deep drop shadow, and a Voltline glow on the TRAIN disc.
- Cards: translucent glass (Figma Zenith System tokens: fill about 6% white over Floor, 10% rim, 20dp radius) with neumorphic depth (dark bottom-right shadow, faint cool top-left highlight, inset rim). Android: `Modifier.zenithNeumorph` in ZenithGlass.kt, ZenithSpec card tokens. Web: overrides at the end of app/zenith-depth.css for .zn-glass, .fc-card, .glass, .premium-surface and .zn-bottom-bar.
- Android Telemetry, Nutrition, Discover and Programs are localized (pt/en/es) and calmed. The Explorar empty state has a title, body and a "Encontrar pessoas" CTA.
- Captures: sbs-android-glass-feed-profile-t76u.png and sbs-web-glass-feed-profile-t76u.png (PII masked).
- Open: the coach screens (Athletes, Bookings, Calendar, Revenue, Inbox) get the glass tokens through the shared components but were not individually recaptured. The Figma file is a token scaffold only, with no per-screen layouts.

### Premium pass, batch 2 (t75u, t76u)
- Web: 11 files had their hard-coded dark solid fills (#0B111C, #0D1522, #090F19, #121826 and similar, plus bg-eos-surface-container) replaced with the `.zn-glass-fill` utility (glass, blur and soft depth). The branded Strava share card and the map components were left alone (export art, and the map agent's area). Vitest: 1222 passed.
- Android: the athlete and coach screens use EliteCard, GlassCard or ZenithCard, which now all draw glass with neumorphic depth. The scan found no remaining solid card fills in athlete/coach.
- Captures: sbs-android-glass-athlete-all-t76u.png (storyboard + Ascend, Map, Discover, Nutrition, Programs, Settings, Telemetry) and sbs-web-glass-all-t76u.png (storyboard + Ascend, /coach, Help, Map, Nutrition, Programs, Settings, Train).
- Blocked: Android coach screens can't be captured because the QA session has no coach plan ("Coach não ativado") and turning it on would be a paid write. On web, /coach shows "Página não encontrada" for this account.
