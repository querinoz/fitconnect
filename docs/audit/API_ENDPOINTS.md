# API Endpoints Inventory

**Audit:** 2026-10-21T09:56:39Z | `cursor/zenith-gitleaks-perms-0445` @ `16603e5ad95c3fdaa8601665f7eea5f6c7166bc8`

**Counting method:**  
- Route handler files: `apps/web/**/route.ts` under `/api` → **92** files  
- Method exports detected via `export async function METHOD` / `export function METHOD` / `export const METHOD` → **138** method×path pairs  
- Non-API `route.ts` (marketing ios install, zenith assets, auth callback) excluded from own-API totals (see full list in JSON)

Auth column is heuristic (`requireAuth` common on `/api/v1/*`); open each file for exact rules. Schemas not invented.

| Method | Path | File | Auth (heuristic) | Status |
| --- | --- | --- | --- | --- |
| GET | /api/health | apps/web/app/api/health/route.ts | public_or_mixed | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/persona/chat | apps/web/app/api/persona/chat/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/persona/voice | apps/web/app/api/persona/voice/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/persona/voice | apps/web/app/api/persona/voice/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/stripe/checkout | apps/web/app/api/stripe/checkout/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/stripe/connect | apps/web/app/api/stripe/connect/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/stripe/portal | apps/web/app/api/stripe/portal/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/stripe/status | apps/web/app/api/stripe/status/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/stripe/subscribe | apps/web/app/api/stripe/subscribe/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/stripe/webhook | apps/web/app/api/stripe/webhook/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| UNKNOWN | /api/trpc/[trpc] | apps/web/app/api/trpc/[trpc]/route.ts | inspect_file | NOT_VERIFIABLE |
| GET | /api/trpc-playground | apps/web/app/api/trpc-playground/route.ts | inspect_file | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/account/delete | apps/web/app/api/v1/account/delete/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/ai/chat | apps/web/app/api/v1/ai/chat/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/ai/readiness | apps/web/app/api/v1/ai/readiness/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/ai/route-agent | apps/web/app/api/v1/ai/route-agent/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/ascend/progression | apps/web/app/api/v1/ascend/progression/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PATCH | /api/v1/ascend/progression | apps/web/app/api/v1/ascend/progression/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/ascend/progression | apps/web/app/api/v1/ascend/progression/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/athletes/[athleteId]/readiness | apps/web/app/api/v1/athletes/[athleteId]/readiness/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/athletes/body-metrics | apps/web/app/api/v1/athletes/body-metrics/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PUT | /api/v1/athletes/body-metrics | apps/web/app/api/v1/athletes/body-metrics/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/athletes/programs | apps/web/app/api/v1/athletes/programs/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/athletes/programs | apps/web/app/api/v1/athletes/programs/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/athletes/tasks/toggle | apps/web/app/api/v1/athletes/tasks/toggle/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/auth/config | apps/web/app/api/v1/auth/config/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/bookings | apps/web/app/api/v1/bookings/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/bookings | apps/web/app/api/v1/bookings/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/coach/activation | apps/web/app/api/v1/coach/activation/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/coach/activation | apps/web/app/api/v1/coach/activation/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/coach/athlete-today | apps/web/app/api/v1/coach/athlete-today/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/coach/roster | apps/web/app/api/v1/coach/roster/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/coach/roster | apps/web/app/api/v1/coach/roster/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/coaches/athletes/[id] | apps/web/app/api/v1/coaches/athletes/[id]/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/coaches/bookings | apps/web/app/api/v1/coaches/bookings/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/coaches/bookings | apps/web/app/api/v1/coaches/bookings/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/coaches/discover | apps/web/app/api/v1/coaches/discover/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/coaches/earnings | apps/web/app/api/v1/coaches/earnings/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/coaches/favorites | apps/web/app/api/v1/coaches/favorites/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/coaches/programs | apps/web/app/api/v1/coaches/programs/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/coaches/programs | apps/web/app/api/v1/coaches/programs/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/coaches/roster | apps/web/app/api/v1/coaches/roster/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/coaches/settings | apps/web/app/api/v1/coaches/settings/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| DELETE | /api/v1/community/posts/[id]/comments | apps/web/app/api/v1/community/posts/[id]/comments/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/community/posts/[id]/comments | apps/web/app/api/v1/community/posts/[id]/comments/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/community/posts/[id]/comments | apps/web/app/api/v1/community/posts/[id]/comments/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| DELETE | /api/v1/community/posts/[id]/reactions | apps/web/app/api/v1/community/posts/[id]/reactions/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/community/posts/[id]/reactions | apps/web/app/api/v1/community/posts/[id]/reactions/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/community/posts/[id]/reactions | apps/web/app/api/v1/community/posts/[id]/reactions/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/community/posts/[id]/report | apps/web/app/api/v1/community/posts/[id]/report/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/community/posts | apps/web/app/api/v1/community/posts/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/community/posts | apps/web/app/api/v1/community/posts/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/context | apps/web/app/api/v1/context/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/devices/status | apps/web/app/api/v1/devices/status/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/devices/status | apps/web/app/api/v1/devices/status/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/events | apps/web/app/api/v1/events/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/events | apps/web/app/api/v1/events/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/firebase/public-config | apps/web/app/api/v1/firebase/public-config/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/geo | apps/web/app/api/v1/geo/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PUT | /api/v1/identity/active-mode | apps/web/app/api/v1/identity/active-mode/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/identity/me | apps/web/app/api/v1/identity/me/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/identity/onboarding | apps/web/app/api/v1/identity/onboarding/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PUT | /api/v1/identity/onboarding | apps/web/app/api/v1/identity/onboarding/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/identity/profile | apps/web/app/api/v1/identity/profile/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/identity/profile | apps/web/app/api/v1/identity/profile/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PUT | /api/v1/identity/profile | apps/web/app/api/v1/identity/profile/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/identity/role | apps/web/app/api/v1/identity/role/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PUT | /api/v1/identity/role | apps/web/app/api/v1/identity/role/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| DELETE | /api/v1/identity/session | apps/web/app/api/v1/identity/session/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/identity/session | apps/web/app/api/v1/identity/session/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/ingestion/webhook | apps/web/app/api/v1/ingestion/webhook/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/integrations/status | apps/web/app/api/v1/integrations/status/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/integrations/strava/activity | apps/web/app/api/v1/integrations/strava/activity/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/integrations/strava/callback | apps/web/app/api/v1/integrations/strava/callback/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/integrations/strava/coach | apps/web/app/api/v1/integrations/strava/coach/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/integrations/strava/connect | apps/web/app/api/v1/integrations/strava/connect/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/integrations/strava/disconnect | apps/web/app/api/v1/integrations/strava/disconnect/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/integrations/strava/endpoints | apps/web/app/api/v1/integrations/strava/endpoints/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/integrations/strava/sync | apps/web/app/api/v1/integrations/strava/sync/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| DELETE | /api/v1/integrations/strava/v3/[...path] | apps/web/app/api/v1/integrations/strava/v3/[...path]/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/integrations/strava/v3/[...path] | apps/web/app/api/v1/integrations/strava/v3/[...path]/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/integrations/strava/v3/[...path] | apps/web/app/api/v1/integrations/strava/v3/[...path]/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PUT | /api/v1/integrations/strava/v3/[...path] | apps/web/app/api/v1/integrations/strava/v3/[...path]/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/integrations/strava/webhook | apps/web/app/api/v1/integrations/strava/webhook/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/integrations/strava/webhook | apps/web/app/api/v1/integrations/strava/webhook/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/jobs/strava-sync | apps/web/app/api/v1/jobs/strava-sync/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/leads | apps/web/app/api/v1/leads/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/martial-arts/calibration | apps/web/app/api/v1/martial-arts/calibration/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PUT | /api/v1/martial-arts/calibration | apps/web/app/api/v1/martial-arts/calibration/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/martial-arts/competitions | apps/web/app/api/v1/martial-arts/competitions/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/martial-arts/competitions | apps/web/app/api/v1/martial-arts/competitions/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/martial-arts/profile | apps/web/app/api/v1/martial-arts/profile/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PUT | /api/v1/martial-arts/profile | apps/web/app/api/v1/martial-arts/profile/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/martial-arts | apps/web/app/api/v1/martial-arts/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/martial-arts/sessions/[id]/events | apps/web/app/api/v1/martial-arts/sessions/[id]/events/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/martial-arts/sessions/[id]/measurements | apps/web/app/api/v1/martial-arts/sessions/[id]/measurements/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/martial-arts/sessions | apps/web/app/api/v1/martial-arts/sessions/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/martial-arts/sessions | apps/web/app/api/v1/martial-arts/sessions/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/mcp | apps/web/app/api/v1/mcp/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/mcp | apps/web/app/api/v1/mcp/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/messages | apps/web/app/api/v1/messages/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/messages | apps/web/app/api/v1/messages/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/network | apps/web/app/api/v1/network/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/network | apps/web/app/api/v1/network/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/notifications | apps/web/app/api/v1/notifications/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PATCH | /api/v1/notifications | apps/web/app/api/v1/notifications/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/notifications | apps/web/app/api/v1/notifications/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PUT | /api/v1/notifications | apps/web/app/api/v1/notifications/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/nutrition/foods | apps/web/app/api/v1/nutrition/foods/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/nutrition/log | apps/web/app/api/v1/nutrition/log/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/nutrition/log | apps/web/app/api/v1/nutrition/log/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/nutrition/meal-swap | apps/web/app/api/v1/nutrition/meal-swap/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/nutrition/profile | apps/web/app/api/v1/nutrition/profile/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PUT | /api/v1/nutrition/profile | apps/web/app/api/v1/nutrition/profile/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/nutrition/targets | apps/web/app/api/v1/nutrition/targets/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/nutrition/targets | apps/web/app/api/v1/nutrition/targets/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/push/register | apps/web/app/api/v1/push/register/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/readiness/compute | apps/web/app/api/v1/readiness/compute/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/readiness | apps/web/app/api/v1/readiness/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/realtime/bridge | apps/web/app/api/v1/realtime/bridge/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/realtime/bridge | apps/web/app/api/v1/realtime/bridge/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/sessions/[id]/feedback | apps/web/app/api/v1/sessions/[id]/feedback/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PATCH | /api/v1/sessions/[id] | apps/web/app/api/v1/sessions/[id]/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PUT | /api/v1/sessions/[id] | apps/web/app/api/v1/sessions/[id]/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/sessions | apps/web/app/api/v1/sessions/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/sports/identity | apps/web/app/api/v1/sports/identity/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| PUT | /api/v1/sports/identity | apps/web/app/api/v1/sports/identity/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/spots | apps/web/app/api/v1/spots/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/spots | apps/web/app/api/v1/spots/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/squads/challenges/[id] | apps/web/app/api/v1/squads/challenges/[id]/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/squads/challenges/[id] | apps/web/app/api/v1/squads/challenges/[id]/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/telemetry | apps/web/app/api/v1/telemetry/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/training/completions | apps/web/app/api/v1/training/completions/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/training/completions | apps/web/app/api/v1/training/completions/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/training/today | apps/web/app/api/v1/training/today/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/video/token | apps/web/app/api/v1/video/token/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| GET | /api/v1/workout-sessions | apps/web/app/api/v1/workout-sessions/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| POST | /api/v1/workout-sessions | apps/web/app/api/v1/workout-sessions/route.ts | requireAuth_likely | IMPLEMENTED_NOT_RUNTIME_VERIFIED |

## Notes

- `/api/trpc/[trpc]`: methods marked UNKNOWN (Next adapter export shape differs).
- Stripe webhook + Strava webhook + ingestion webhook: signature/secret verification must be confirmed before production trust.
- Persona/MCP/AI routes: authenticated + often rate-limited; LLM side effects not executed in audit.
