# Product Capability Matrix — baseline @ a8f4bcf (2026-11-01)

| Domain | Web | Android | Data source | Classification | Evidence / note |
|---|---|---|---|---|---|
| Auth (Firebase) | signin/signup/onboarding | Auth, email verify | Firebase project (single) | IMPLEMENTED_AND_VERIFIED (Android) | Emulator login admin@fitconnect.com 2026-11-01 |
| Roles athlete/coach/admin | `/admin/*`, `/coach/*` | RoleGate | `user_roles` | IMPLEMENTED_NOT_RUNTIME_VERIFIED | |
| Feed / community posts, comments, reactions, report | `/feed`, `/community` | Feed (home) | `v1/community/posts*` (SQL + memory fallback per prior audit) | PARTIALLY_IMPLEMENTED | No DEMO profiles/media seeded |
| Photos/videos in posts | | | ImageKit/Instagram env names | PARTIALLY_IMPLEMENTED | Instagram token present; ImageKit vars absent |
| Map spots | `/map` | Mapa | `v1/spots` (OSM import, mig. 042–045) | IMPLEMENTED_AND_VERIFIED (Android) | 300 spots shown; basemap tiles not rendering (dark bg) |
| Spot reviews/likes/photos/report | | | `v1/spots/[id]/*` | IMPLEMENTED_NOT_RUNTIME_VERIFIED | |
| Spot webcams | | | Windy (`WINDY_WEBCAMS_API_KEY`) | CONFIGURATION_MISSING | key absent → status response |
| Spot conditions/weather | | | `v1/spots/conditions` | IMPLEMENTED_NOT_RUNTIME_VERIFIED | |
| Training (today, completions, workout sessions) | `/train`, `/sessions` | TRAIN | `v1/training/*`, `v1/workout-sessions` | PARTIALLY_IMPLEMENTED | Guided set logging previously MISSING |
| Live session / video room | `/sessions/[id]/room` | | LiveKit `v1/video/token` | CONFIGURATION_MISSING | LIVEKIT_* absent |
| Ascend (XP, levels, progression) | `/ascend`, `/achievements` | Ascend | `v1/ascend/progression` + local engines | PARTIALLY_IMPLEMENTED | triple source flagged |
| Recovery / readiness / HRV / sleep | `/recovery`, `/insights` | Ascend | `v1/readiness*` | PARTIALLY_IMPLEMENTED | needs wearable data; synthetic in demo |
| Wearables: Strava | `/settings/wearables` | | real OAuth + webhook + sync | IMPLEMENTED_NOT_RUNTIME_VERIFIED | creds present |
| Wearables: Garmin, WHOOP, Oura, Polar | catalog | SimulatedProviderSource | none | MOCK_OR_DEMO | no OAuth code / creds |
| Health Connect | | readers | device | PARTIALLY_IMPLEMENTED | |
| Apple Health | | | iOS | NOT_VERIFIABLE | |
| Marketplace (coaches, programs, bookings) | `/coaches`, `/programs`, `/trainer/[id]` | coach module | `v1/coaches/*`, `v1/bookings` (Prisma+SQL dual) | PARTIALLY_IMPLEMENTED | |
| Coach OS (roster, earnings, inbox, plans) | `/coach/*` | coach | `v1/coach*` | PARTIALLY_IMPLEMENTED | Android LocalCoachRepository in-memory |
| Persona AI chat | assistant | ai module | `persona/chat`, `v1/ai/*`; OpenAI/Anthropic/Gemini | MOCK_OR_DEMO | no LLM key → offline deterministic |
| Persona voice | | | ElevenLabs | CONFIGURATION_MISSING | |
| MCP | | | `v1/mcp` | IMPLEMENTED_NOT_RUNTIME_VERIFIED | |
| Payments | `/pricing`, `/admin/payments` | | Stripe test + `lib/stripe/demo.ts` | MOCK_OR_DEMO / test | `sk_test` key; price IDs absent |
| Nutrition | `/nutrition/*` | | OpenFoodFacts/USDA | PARTIALLY_IMPLEMENTED | USDA key absent |
| Martial arts | `/martial-arts` | sports | `v1/martial-arts/*` | IMPLEMENTED_NOT_RUNTIME_VERIFIED | |
| Notifications / push | `/notifications` | FCM | `v1/push/register` | IMPLEMENTED_NOT_RUNTIME_VERIFIED | VAPID key absent |
| Messaging/inbox | `/inbox` | | `v1/messages` | IMPLEMENTED_NOT_RUNTIME_VERIFIED | |
| Privacy / account delete | `/settings/privacy` | | `v1/account/delete` | IMPLEMENTED_NOT_RUNTIME_VERIFIED | |
| Analytics / errors | | | PostHog, Sentry | IMPLEMENTED_NOT_RUNTIME_VERIFIED | keys present |
| Admin | `/admin/*` (5) | | | IMPLEMENTED_NOT_RUNTIME_VERIFIED | |
| iOS / watchOS | | | | NOT_VERIFIABLE | |

Web pages (64): (app) achievements, ascend, coach/athletes/[id], coach/athletes/[id]/plan, coach/dashboard, coach/earnings, coach/inbox, coach/profile, coach/roster, coach/sessions, coaches, dashboard, feed, help, inbox, insights, map, martial-arts, my-coach, notifications, nutrition, nutrition/grocery, nutrition/meals, nutrition/recipes, profile, profile/coach, recovery, sessions, sessions/[id]/room, settings, settings/appearance, settings/privacy, settings/wearables, train · (marketing) community, discover, investors, ios, methodology, mobile, onboarding/athlete, onboarding/coach, pricing, privacy, programs, programs/[id], signin, signup, terms, trainer, trainer/[id] · @modal pricing, signin, signup, trainer/[id] · admin, admin/analytics, admin/athletes, admin/coach-verification, admin/payments · app/mobile · brand · landing/[lang] · / (root).
