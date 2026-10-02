# ARCHITECTURE_CONTRACT

Invariants every agent preserves. Violations are FAIL regardless of tests.

1. Identity: Firebase Auth → Firebase UID → `identity_profiles` → `user_roles` → RLS (`public.firebase_uid()`). ONE LOGIN. No second auth system.
2. Migration `016_p1_data_canonical.sql` is immutable. Corrections go in later migrations. A migration that has never applied anywhere may be fixed in place only when it cannot apply (037 precedent) — record why in the file.
3. RLS is forced on every table (029). Client roles never receive exact spot coordinates or creator ids (039 column grants). Certification/moderation fields are server-assigned (038).
4. Every migration chain change passes `node scripts/db-migration-chain-check.mjs` (PGlite) before any hosted apply.
5. One source per domain: sports (`lib/sport-intelligence/sport-registry.ts`), spots (`training_spots`), today's session (`adaptTodaySession` via `useTodaySportEngine` / `GET /api/v1/training/today`), readiness (`GET /api/v1/readiness`), nutrition targets (`planning-engine` via `/api/v1/nutrition/targets`), progression (`/api/v1/ascend/progression`).
6. Honesty states: `LOADING · AVAILABLE · EMPTY · MISSING · UNAVAILABLE · NOT_CONNECTED · ERROR · OFFLINE · PERMISSION_DENIED`. No HRV / sleep / readiness / location / performance value without a source. Demo data only under `NEXT_PUBLIC_DEMO_MODE=true` and labelled LOCAL_DEMO.
7. Strava never social. Feed is social-first, never a metrics dashboard.
8. IA: FEED · MAP · [TRAIN FAB] · ASCEND(/dashboard) · PROFILE. TRAIN = action hub, ASCEND = intelligence hub, MAP = first-class discovery. Flow MAP → SPOT → AI context → TRAIN → SESSION → PROGRESSION → DASHBOARD.
9. Public/private boundary: public pages never link the private repo, never show internal notes, never claim unverified traction.
