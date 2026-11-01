# Production Gap Analysis — baseline

Top 10 PROD gaps:
1. `tsc --noEmit` fails (3 errors, tests/setup/db-guard.test.ts) → CI red.
2. Single Supabase + Firebase project shared by dev/demo/prod; no environment isolation.
3. Dual schema ownership (Supabase SQL migrations vs Prisma) and dual/triple data sources (posts, bookings, XP) — prior audits; applied migration state on remote not verified.
4. Stripe live mode not configured (only sk_test; no price IDs; Connect payouts unverified).
5. Garmin/WHOOP/Oura/Polar have no real OAuth/partner agreements; Apple Health unverified.
6. AI vendor keys, ElevenLabs, LiveKit, Geoapify, Windy, QStash, ImageKit, VAPID, App Check not configured.
7. Security verification not re-run: RLS live tests (`P0_SEC_LIVE_RLS`), SAST/ZAP, pnpm audit, secret scanning status unknown.
8. Health/location/voice data: consent flows, DPA, GDPR records, data retention not verified.
9. Release: iOS TestFlight/Play Store builds, signing, Vercel prod env not verified; E2E (Playwright/Maestro) not run.
10. Observability/ops: Sentry/PostHog present but alerting, backups, incident runbooks not verified.
