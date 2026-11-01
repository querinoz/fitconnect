# Security & Data Risks — baseline

| Risk | Severity | Evidence | Action |
|---|---|---|---|
| DEMO data would land in prod DB (no isolation) | Critical | single SUPABASE/DATABASE_URL; no tenant column | Separate DEMO Supabase + Firebase projects (owner) |
| `SUPABASE_SERVICE_ROLE_KEY` + `DATABASE_URL` in local `.env.local` on dev PC | High | presence only | Keep out of git (gitleaks present); never ship to demo client |
| DEMO_MODE as public env flag can synthesize data (HR, Strava) | Medium | 49 files | Ensure prod builds hard-disable; server guards exist (`isProductionSecurityMode`) |
| Health (HRV, sleep), location (spots, GPS), voice data | High (GDPR art. 9) | domains present | Consent + DPA review |
| Admin account used for testing has prod privileges; email manually verified 2026-11-01 | Medium | session | Use dedicated demo accounts |
| RLS: 28 migration files enable RLS, 136 policies; live RLS tests not run | Medium | grep | Run P0 live RLS suite against a non-prod DB |
| Strava tokens encrypted (STRAVA_TOKEN_ENCRYPTION_KEY) | Info | code | OK |
| Typecheck failure in test guard file | Low | tsc | fix |
