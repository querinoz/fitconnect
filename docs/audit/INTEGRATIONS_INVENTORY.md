# Integrations Inventory

**Audit:** 2026-10-21T09:56:39Z | `cursor/zenith-gitleaks-perms-0445` @ `16603e5ad95c3fdaa8601665f7eea5f6c7166bc8`

Distinction: code present ≠ configured ≠ live communication proven.

| ID | Name | Code | Config | Live | Status | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| I-FIREBASE | Firebase Auth/App/FCM | yes | env names present | not_verified | CONFIGURATION_MISSING | apps/web/lib/firebase/*; NEXT_PUBLIC_FIREBASE_*; FIREBASE_ADMIN_* |
| I-SUPABASE | Supabase Postgres + RLS migrations | yes | DATABASE_URL/DIRECT_URL names | not_verified | CONFIGURATION_MISSING | 41 SQL migrations; 79 CREATE TABLE hints; RLS policy statements ~135 across migrations |
| I-STRIPE | Stripe Billing/Connect | yes | scripts stripe:*; webhook handler | not_verified | CONFIGURATION_MISSING | apps/web/app/api/stripe/* |
| I-STRAVA | Strava | yes | package + OAuth routes | not_verified | CONFIGURATION_MISSING | packages/strava-integration; /api/v1/integrations/strava/* |
| I-WHOOP | WHOOP | ingestion parser | webhook secret name INGESTION_WEBHOOK_SECRET | not_verified | PARTIALLY_IMPLEMENTED | apps/web/lib/ingestion/providers/whoop.ts |
| I-GARMIN | Garmin | ingestion parser | webhook | not_verified | PARTIALLY_IMPLEMENTED | apps/web/lib/ingestion/providers/garmin.ts |
| I-GEOAPIFY | Geoapify | geo route | GEOAPIFY_API_KEY | not_verified | CONFIGURATION_MISSING | env + /api/v1/geo |
| I-MAPLIBRE | MapLibre / map styles | packages/maps + Android/web map UIs | EXPO_PUBLIC_MAP_STYLE_URL / style URLs | not_verified | IMPLEMENTED_NOT_RUNTIME_VERIFIED | packages/maps; map screens |
| I-HEALTHCONNECT | Health Connect | android/telemetry | manifest health permissions | not_verified | IMPLEMENTED_NOT_RUNTIME_VERIFIED | HealthConnect* Kotlin classes |
| I-HEALTHKIT | HealthKit | iosApp Health/* | entitlements expected | not_verified | PARTIALLY_IMPLEMENTED | HealthKitLive.swift etc. |
| I-LIVEKIT | LiveKit | video token route | LIVEKIT_* env names | not_verified | CONFIGURATION_MISSING | /api/v1/video/token |
| I-ELEVENLABS | ElevenLabs voice | persona voice | ELEVENLABS_API_KEY | not_verified | CONFIGURATION_MISSING | env inventory + packages/ai voice |
| I-LLM | LLM provider (OpenAI/compatible via packages/ai) | packages/ai/src/llm-provider.ts | provider env (see llm-provider) | not_verified | CONFIGURATION_MISSING | orchestrator + llm-provider |
| I-CONVEX | Convex realtime | convex/*.ts | convex.json + scripts | not_verified | CONFIGURATION_MISSING | messages/presence/nudges/schema |
| I-IMAGEKIT | ImageKit | NEXT_PUBLIC_IMAGEKIT_* | public URL/path env | not_verified | NOT_VERIFIABLE | env names only in this pass |
| I-INSTAGRAM | Instagram publishing scripts | scripts + INSTAGRAM_* env | marketing scripts | not_verified | NOT_VERIFIABLE | package.json instagram:* scripts — marketing ops, not core athlete runtime |

## Env var *names* observed (values not disclosed)

Count of unique `process.env.*` names under apps/web|packages|scripts scan: **109**

Selected integration-related names:

DATABASE_URL, DIRECT_URL, ELEVENLABS_API_KEY, FIREBASE_ADMIN_PROJECT_ID, FIREBASE_SERVICE_ACCOUNT_JSON, GEOAPIFY_API_KEY, INGESTION_WEBHOOK_SECRET, INSTAGRAM_ACCESS_TOKEN, INSTAGRAM_PUBLIC_MEDIA_BASE_URL, INSTAGRAM_PUBLIC_VIDEO_BASE_URL, INSTAGRAM_PUBLISH_DELAY_MS, INSTAGRAM_USER_ID, LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL, NEXT_PUBLIC_DEMO_MODE, NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN, NEXT_PUBLIC_FIREBASE_APPCHECK_PROVIDER, NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY, NEXT_PUBLIC_FIREBASE_APP_ID, NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID, NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID, NEXT_PUBLIC_FIREBASE_PROJECT_ID, NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET, NEXT_PUBLIC_FIREBASE_VAPID_KEY, NEXT_PUBLIC_IMAGEKIT_PATH, NEXT_PUBLIC_IMAGEKIT_URL, NEXT_PUBLIC_LIVEKIT_URL, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_URL, OPENAI_API_KEY, QA_FIREBASE_TOKEN, STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_OAUTH_STATE_SECRET, STRAVA_TOKEN_ENCRYPTION_KEY, STRAVA_WEBHOOK_VERIFY_TOKEN, STRIPE_DEMO_WEBHOOK_SECRET, STRIPE_PRICE_ATHLETE_MONTHLY, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_PROCESSING, STRIPE_WEBHOOK_SECRET


## MCP tools (gateway catalog names)

Extracted from `apps/web/lib/mcp/catalog.ts` name fields (partial list in audit generator; see file for full): get_athlete_profile, get_readiness, get_recovery, get_sleep, get_hrv, create_workout, list_public_spots, create_booking, zenith_explain, admin_health, …

## Persona tools (`packages/ai/src/persona/tools.ts`)

fitness.getCurrentWorkout, fitness.getCalories, fitness.predictWorkoutTarget, fitness.getHeartRate, fitness.getRecovery, fitness.getSleep, nutrition.getPlan, nutrition.getPostWorkoutMeal, spots.search, weather.getSpotConditions, transport.getRoutes, devices.getConnectedDevices, camera.startRecording, camera.stopRecording, safety.activateSOS
