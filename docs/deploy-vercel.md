# FitConnect — Vercel deploy (step-by-step)

## Prerequisites

- [Vercel account](https://vercel.com/signup)
- Node 20 + pnpm (already in repo)
- GitHub repo: `querinoz/fitconnect`

## Step 1 — Login (one time)

```powershell
cd d:\fitconnect
pnpm dlx vercel@latest login
```

Complete the browser device flow when prompted.

## Step 2 — Link project

From the **monorepo root** (`D:\fitconnect`):

```powershell
pnpm vercel:link
```

- **Scope:** Querinoz Studio  
- **Link to existing project?** Yes → `fitconnect`  
- Creates `.vercel/project.json` at repo root (gitignored)

If the project was linked from `apps/web` with wrong Root Directory, run once:

```powershell
.\scripts\vercel-fix-monorepo.ps1
```

This sets **Root Directory = `apps/web`** (required for Next.js in a pnpm monorepo).

## Step 3 — Environment variables

In [Vercel Dashboard → Project → Settings → Environment Variables](https://vercel.com/docs/projects/environment-variables), add at minimum:

| Variable | Value (demo) |
|----------|----------------|
| `NEXT_PUBLIC_DEMO_MODE` | `true` |
| `NEXT_PUBLIC_REALTIME_PROVIDER` | `broadcast` |

Copy optional keys from `.env.example` when connecting Supabase/Neon/Stripe.

Or use the helper script:

```powershell
.\scripts\vercel-setup.ps1
```

## Step 4 — Preview deploy

```powershell
# always from monorepo root — uploads full repo
pnpm deploy:vercel
```

## Step 5 — Production deploy

```powershell
pnpm deploy:vercel:prod
```

Production URL: **https://fitconnect-querinoz.vercel.app** (after first successful deploy).

## Step 6 — GitHub integration (recommended)

1. Vercel Dashboard → **Add New Project** → Import `querinoz/fitconnect`
2. **Root Directory:** `apps/web`
3. Framework: Next.js (auto-detected)
4. Build command (from `apps/web/vercel.json`): `cd ../.. && pnpm turbo build --filter=@fitconnect/web`
5. Install command: `cd ../.. && pnpm install`

Every push to `main` deploys automatically.

## Step 7 — CI deploy secrets (optional)

For `.github/workflows/vercel-deploy.yml`:

| GitHub secret | Where to find |
|---------------|----------------|
| `VERCEL_TOKEN` | Vercel → Account Settings → Tokens |
| `VERCEL_ORG_ID` | `.vercel/project.json` → `orgId` |
| `VERCEL_PROJECT_ID` | `.vercel/project.json` → `projectId` |
| `NEXT_PUBLIC_FIREBASE_*` | Firebase web app public config (required when `NEXT_PUBLIC_DEMO_MODE=false`) |

Create GitHub **environment** named `production` and add the secrets.

## Production database migrations

Production applies SQL through the Supabase MCP `apply_migration` tracker, `supabase_migrations.schema_migrations`. That tracker has 017–040. `public.schema_migrations` only has `001_auth.sql` through `032_anon_is_read_only_includes_truncate.sql`, because 033–040 were applied on 2026-09-25 via MCP and were never inserted there.

`pnpm db:supabase:migrate` (`scripts/db-apply-supabase-migrations.mjs`) must not be used against production.

- It used to treat 033–040 as pending and re-run them. `033_spots_redact_and_analytics.sql` creates `training_spots_select_own` with no `IF NOT EXISTS` guard, so the re-run fails and rolls back before 041.
- The runner now refuses any non-localhost database URL unless `FITCONNECT_APPLY_PRODUCTION=1`. Do not set that flag for production. `.github/workflows/vercel-deploy.yml` calls this script and must not set the flag.
- On a database that does have the MCP tracker, a file whose name is already recorded there is skipped and then noted in `public.schema_migrations`, so 033–040 are not executed again. That idempotency does not make the command safe to point at production: anything absent from both trackers (041 and later) would still be applied.
- Do not use `prisma migrate deploy`. `public._prisma_migrations` records `20260518000000_strava_extended`, which is not in the repo. The repo's `20260907140000_init` would recreate existing Strava tables and create further tables without RLS.

Pending production SQL is applied only by a human, via Supabase MCP `apply_migration`, one file at a time. Migration 016 stays frozen. This change does not apply any migration.

## Production Firebase web config

A Vercel Production build (`VERCEL_ENV=production`) fails if any of these public keys is missing or still a placeholder: `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`. The error names the missing keys and does not accept fallback or demo values. Setting them in the Vercel project is HUMAN_DECISION_REQUIRED for the owner. Also still missing on Production, and not invented here: `NEXT_PUBLIC_APP_URL`, `INTEGRATION_AUTH_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `NEXT_PUBLIC_REALTIME_PROVIDER`.

## Verify

```bash
curl https://<your-deployment>/api/health
pnpm test:e2e:voltline   # against preview URL: set baseURL in playwright if needed
```

Demo accounts after deploy:

- `ines@fitconnect.local` / Athlete → `/dashboard?demo=1`
- `tomas@fitconnect.local` / Coach → `/coach/dashboard?demo=1`
- `marina@fitconnect.local` / Marina → multi-sport athlete dashboard
- `admin@fitconnect.local` / Admin → `/admin`
