# API & Integration Matrix — baseline @ a8f4bcf

## Own API (103 route handlers, apps/web/app/api)
Groups: v1 92 · stripe 6 · persona 2 · health 1 · trpc 1 · trpc-playground 1. Auth pattern: `requireAuth` / `requireAthleteId` (Firebase ID token) + `enforceRateLimit` (Upstash). Per-endpoint method/schema table: NOT_VERIFIED in this pass (no schemas invented); runtime-verified endpoint: `GET /api/v1/spots` (200 with auth, 2026-11-01).

Full list: health; persona/chat, persona/voice; stripe/checkout, connect, portal, status, subscribe, webhook; trpc/[trpc], trpc-playground; v1/account/delete; ai/chat, ai/readiness, ai/route-agent; ascend/progression; athletes/body-metrics, programs, tasks/toggle, [athleteId]/readiness; auth/config; bookings; coach/activation, athlete-today, roster; coaches/athletes/[id], bookings, discover, earnings, favorites, programs, roster, settings; community/posts, posts/[id]/comments, reactions, report; context; devices/status; events; firebase/public-config; geo; identity/active-mode, me, onboarding, profile, role, session; ingestion/webhook; integrations/status; integrations/strava/activity, callback, coach, connect, disconnect, endpoints, sync, v3/[...path], webhook; jobs/strava-sync; leads; martial-arts (+calibration, competitions, profile, sessions, sessions/[id]/events, measurements); mcp; messages; network; notifications; nutrition/foods, log, meal-swap, profile, targets; push/register; readiness, readiness/compute; realtime/bridge; sessions, sessions/[id], sessions/[id]/feedback; sports/identity; spots, spots/conditions, import-batches, photos/[photoId], sports, [id]/community, like, photos, report, review, reviews, webcams; squads/challenges/[id]; telemetry; training/completions, today; video/token; workout-sessions.

## External integrations
| Integration | Code | Env names present in `.env.local` | Mode | Classification |
|---|---|---|---|---|
| Firebase Auth/FCM | web + Android | NEXT_PUBLIC_FIREBASE_* (7) set; VAPID, APPCHECK absent | prod project | IMPLEMENTED_AND_VERIFIED (auth on Android) |
| Supabase/Postgres | SQL + Prisma | URL, ANON, SERVICE_ROLE, DATABASE_URL, DIRECT_URL set | single project | IMPLEMENTED_AND_VERIFIED (spots read) |
| Stripe | checkout/connect/portal/webhook + demo fallback | SECRET (sk_test), PUBLISHABLE, WEBHOOK set; PRICE_* absent | test | PARTIALLY_IMPLEMENTED |
| Strava | full OAuth, webhook, sync, encryption | CLIENT_ID/SECRET, VERIFY_TOKEN, ENC KEY, STATE SECRET set | real API | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| Garmin | catalog + Android simulator | none | — | MOCK_OR_DEMO |
| WHOOP / Oura | `providerConfiguredFromEnv` checks *_CLIENT_ID; no OAuth flow found | none | — | MOCK_OR_DEMO |
| Polar | Android provider ids | none | — | MOCK_OR_DEMO |
| Health Connect | Android readers | n/a | device | PARTIALLY_IMPLEMENTED |
| MapLibre | web + Android | n/a (tiles) | — | PARTIALLY_IMPLEMENTED (no basemap tiles on Android) |
| Geoapify | 5 files | GEOAPIFY_API_KEY absent | — | CONFIGURATION_MISSING |
| Windy webcams | lib/spots/webcams | absent | — | CONFIGURATION_MISSING |
| LiveKit | video/token | absent | — | CONFIGURATION_MISSING |
| OpenAI/Anthropic/Gemini | packages/ai | absent | offline fallback | MOCK_OR_DEMO |
| ElevenLabs | persona/voice | absent | — | CONFIGURATION_MISSING |
| Upstash Redis | rate limit | set | — | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| QStash | jobs | absent | — | CONFIGURATION_MISSING |
| PostHog / Sentry | | set | — | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| Convex realtime | | set (provider currently "broadcast") | — | NOT_VERIFIED |
| Instagram media | | set | — | NOT_VERIFIED |
| ImageKit | | absent | — | CONFIGURATION_MISSING |
| USDA FDC / OpenFoodFacts | nutrition | USDA absent | — | PARTIALLY_IMPLEMENTED |
