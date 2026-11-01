# FITCONNECT DEMO vs PRODUCTION — Environment Architecture

Status: Phase 3 scaffold (2026-11-01). Code: `apps/web/lib/env/app-env.mjs`, `scripts/demo/`.

## Tiers
| APP_ENV | Data plane | Who | Seeds / simulators |
|---|---|---|---|
| `production` | Supabase prod + Firebase prod | Real users | **Forbidden** — boot/build throws |
| `demo` | Supabase `fitconnect-demo` + Firebase `fitconnect-demo` | Investors | Allowed (`DEMO_SEED_ENABLED=1`, `DEMO_SIMULATORS_ENABLED=1`) |
| `development` | Local / owner choice | Devs | Simulators allowed; seeds refused |

- `APP_ENV` (alias `FITCONNECT_ENV`) is **server-side only**. The data plane is never chosen from `NEXT_PUBLIC_*`.
- Unset `APP_ENV` on a Vercel production deploy resolves to `production`. Vercel production with `APP_ENV≠production` throws.
- `APP_ENV=production` throws if any of `DEMO_SUPABASE_URL`, `DEMO_SUPABASE_ANON_KEY`, `DEMO_SUPABASE_SERVICE_ROLE_KEY`, `DEMO_FIREBASE_PROJECT_ID`, `DEMO_FIREBASE_SERVICE_ACCOUNT_JSON`, `DEMO_SEED_ENABLED`, `DEMO_SIMULATORS_ENABLED`, or `NEXT_PUBLIC_DEMO_MODE=true` is present.
- `APP_ENV=demo` requires `DEMO_SUPABASE_URL` and refuses it if it equals `FITCONNECT_PROD_SUPABASE_URL`.
- Wired into `next.config.mjs` (build) via `assertEnvIsolation()`, next to the existing `assertDemoModeOffForProductionBuild()`.

## NEXT_PUBLIC_DEMO_MODE (legacy)
The existing flag stays for local "demo identity" paths (`isDemoFlagOn`) and is already blocked on Vercel production. It is **not** an isolation mechanism: it shares the production data plane. New synthetic data must only come from `scripts/demo/*` into the DEMO project, gated by `demoSeedsAllowed()`. Planned: the DEMO deployment sets `NEXT_PUBLIC_DEMO_BANNER=true` (UI label "DEMO — dados sintéticos / integrações simuladas") instead of relying on DEMO_MODE identity shortcuts.

Wiring of runtime clients to `DEMO_*` vars (Supabase server/client factories, Firebase Admin) is the next step; until then a DEMO deployment sets the normal `SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_*`/Firebase vars to the DEMO project values **in the DEMO Vercel project only**.

## Env var checklist (names only — values never in git)
Server (DEMO Vercel project / local `.env.demo.local`):
- `APP_ENV=demo`
- `DEMO_SUPABASE_URL`, `DEMO_SUPABASE_ANON_KEY`, `DEMO_SUPABASE_SERVICE_ROLE_KEY`, `DEMO_DATABASE_URL` (pooler, for migrations)
- `DEMO_FIREBASE_PROJECT_ID`, `DEMO_FIREBASE_SERVICE_ACCOUNT_JSON`
- `FITCONNECT_PROD_SUPABASE_URL` (public URL of prod, used only to prove DEMO≠prod)
- `DEMO_SEED_ENABLED=1`, `DEMO_SIMULATORS_ENABLED=1`
- Stripe: `STRIPE_SECRET_KEY` = **sk_test_** only; `STRIPE_WEBHOOK_SECRET` (test)
Client (DEMO project only): `NEXT_PUBLIC_SUPABASE_URL`/`ANON_KEY` = DEMO values, `NEXT_PUBLIC_FIREBASE_*` = DEMO web app config, `NEXT_PUBLIC_DEMO_BANNER=true`.

## Vercel: preview vs prod
- Recommended: a **separate Vercel project** `fitconnect-demo` (same repo, branch `feat/fitconnect` or `demo`), Production env of that project = `APP_ENV=demo`. Note: in that project `VERCEL_ENV=production` would trip the guard — so set `FITCONNECT_DEPLOY_ENV=demo` and use its **Preview** environment + a stable alias (e.g. `demo.fitconnect.app`), or keep demo on Preview of the main project with Preview-scoped env.
- Main project Production: `APP_ENV=production`, zero `DEMO_*` vars. Never deploy production from this work.

## Reset policy
- DEMO DB is disposable. `scripts/demo/reset-demo.mjs` (stub) will truncate synthetic tables and re-run seeds; nightly or before each investor session.
- Investor accounts are shared, synthetic (`investor@demo.fitconnect…`), no real PII. Data created by investors is wiped on reset.
- Migrations: apply the same `supabase/migrations` chain to DEMO (no RLS weakening, no migration 016 edits).

## Spots
OSM spots (Overpass/ODbL, attribution required) may be imported into the DEMO DB separately via `scripts/demo/seed-spots-osm.mjs`; prod spots table is never read/written by demo scripts.

## Honesty rule
Simulated integrations (Garmin, WHOOP, Strava without OAuth, Persona MCP tools, payments) must be labelled "Simulação" in UI. Stripe in DEMO is Test mode and labelled as such.

## Phase 3 wiring: data-plane selection and Vercel hosting role

**Supabase (server).** `apps/web/lib/env/data-plane.mjs#selectSupabaseConfig` is the only source for
`createSupabaseAdminClient`, `isSupabasePersistenceConfigured` and `createSupabaseRlsClient`.
- `APP_ENV=demo` -> `DEMO_SUPABASE_URL`, `DEMO_SUPABASE_ANON_KEY`, `DEMO_SUPABASE_SERVICE_ROLE_KEY` only. A missing DEMO var yields `null` (client disabled); it never falls back to production keys.
- otherwise -> `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (unchanged).
- In demo, if `NEXT_PUBLIC_SUPABASE_URL` is set (browser-inlined) it must be the same host as `DEMO_SUPABASE_URL`, else boot fails.
- Prisma `DATABASE_URL` is not tier-switched in code: the DEMO Vercel project must set its own `DATABASE_URL` to the DEMO database.

**Firebase.** Web config is `NEXT_PUBLIC_FIREBASE_*`, inlined at build, so the DEMO Vercel project sets those to the DEMO Firebase app. Guards: in demo, `NEXT_PUBLIC_FIREBASE_PROJECT_ID` must equal `DEMO_FIREBASE_PROJECT_ID`, and `DEMO_FIREBASE_PROJECT_ID` must differ from `FITCONNECT_PROD_FIREBASE_PROJECT_ID` when that is set. `selectFirebaseProjectId` gives the expected token audience per tier. No firebase-admin SDK is wired yet, so `DEMO_FIREBASE_SERVICE_ACCOUNT_JSON` is reserved, not used.

**Vercel hosting role.** `VERCEL_ENV=production` normally forces `APP_ENV=production`. A *dedicated* DEMO Vercel project may run `APP_ENV=demo` on its Production slot only when all of these hold:
1. `FITCONNECT_HOSTING_ROLE=demo` **or** `DEMO_ALLOW_VERCEL_PRODUCTION=1`;
2. `DEMO_SUPABASE_URL` set;
3. `FITCONNECT_PROD_SUPABASE_URL` set (reference to the prod project URL, no keys) and a different host.

The production FitConnect project must never set these markers: with `APP_ENV=production`, `FITCONNECT_HOSTING_ROLE=demo` or `DEMO_ALLOW_VERCEL_PRODUCTION=1` are treated as leaked DEMO config and the build fails.