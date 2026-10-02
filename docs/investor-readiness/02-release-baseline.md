# FitConnect — Release Baseline

| Field | Value |
| --- | --- |
| **VERSION** | 1.0 |
| **Date** | 2026-09-24 |
| **Classification** | CONFIDENTIAL |
| **Baseline SHA** | `09ab456` (tip of `feat/fitconnect-roadmap-v10-v11` at doc date) |
| **Prod URL** | https://fitconnect-phi.vercel.app |

---

## Purpose

Freeze what “shipped vs branch tip vs production” means so investor and release conversations do not conflate AVD-verified code with production GO.

---

## Environments

| Environment | Definition | Status |
| --- | --- | --- |
| **Branch tip** | `feat/fitconnect-roadmap-v10-v11` @ `09ab456` | Active engineering line (V10–V12 + map + Phase 1 offline) |
| **Production web** | Vercel `fitconnect-phi.vercel.app` | Live site; **behind tip** for V10–V12 pages/APIs (404s documented) |
| **Android Final (debug)** | V12 Final APK artifact (prior gate SHA may differ) | AVD gates PASS historically; Play-signed release **NOT VERIFIED** |
| **Production mobile stores** | Play / App Store | **NOT YET** — PRODUCTION NO-GO |

---

## Must preserve

| Item | Why |
| --- | --- |
| Migration `016` (unified identity) | Firebase ↔ DB capability model |
| Firebase Auth | Canonical IdP |
| Supabase/Postgres RLS | Strava-never-social + identity isolation |
| Health Connect core | Architecture SoT |
| Strava personal-only constraint | Legal / API agreement |

---

## GO criteria (checklist — all required)

- [ ] SECURITY: live RLS / PostgREST exposure re-certified; no token tables readable by `anon`
- [ ] DEPENDENCIES: critical advisories closed or formally accepted with LEGAL_REVIEW_REQUIRED
- [ ] AUTH: Firebase Auth paths verified; account deletion human ops complete where pending
- [ ] PAYMENTS: Stripe demo exited **or** payment UI removed from prod
- [ ] PROMOTE: tip features intended for launch actually on prod URL
- [ ] MOBILE: Play signing + at least one physical-device smoke
- [ ] COMPLIANCE: privacy policy / ToS / DPA aligned with actual processors (LEGAL_REVIEW_REQUIRED)
- [ ] METRICS: analytics events defined; baseline “zero users” acknowledged until measured

**Until all checked:** status remains **PRODUCTION NO-GO**.

---

## Evidence pointers (repo)

- `docs/qa/FITCONNECT_V12_FINAL_RELEASE_GATE.md`
- `docs/qa/AUTONOMOUS_FINAL_REPORT.md`
- `docs/automation/HUMAN_HANDOFF.md`
- `docs/security/P0_SEC_EXIT_GATE.md` / live RLS certs
- `AGENTS.md` / `.cursor/rules/fitconnect-architecture.mdc`
