# Investor demo smoke — public + auth-gated checklist

**VERSION:** 1.0 · **DATE:** 2026-09-24 · **CLASSIFICATION:** INTERNAL

Run against local (`PORT=3001`) or https://fitconnect-phi.vercel.app.

## Public (no auth)

| Route | Expect | Result |
| --- | --- | --- |
| `/` | Landing renders | PENDING_RUN |
| `/investors` | Investor hub, no secrets | PENDING_RUN |
| `/pricing` | Pricing (treat marketing numbers as unverified) | PENDING_RUN |
| `/privacy` | Privacy policy | PENDING_RUN |
| `/terms` | Terms | PENDING_RUN |
| `/api/health` | 200 JSON | PENDING_RUN |

## Authenticated athlete (Firebase session)

| Route | Expect | Result |
| --- | --- | --- |
| `/feed` | Feed + next action | PENDING_RUN |
| `/map` | Sports Intelligence Map | PENDING_RUN |
| `/train` | TRAIN | PENDING_RUN |
| `/dashboard` | Ascend/intelligence | PENDING_RUN |
| `/profile` | Profile | PENDING_RUN |
| `/nutrition` | Nutrition | PENDING_RUN |

## Hard fails

- Visible stack traces
- Fabricated metrics with no source label
- Strava sessions in Feed
- Secret Spot exact coordinates to unauthorized users
- Console leaking tokens

## Commands

```powershell
cd apps/web; $env:PORT=3001; pnpm dev
# separate shell:
pnpm smoke
curl http://localhost:3001/api/health
curl -I http://localhost:3001/investors
```
