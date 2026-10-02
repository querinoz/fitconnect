# Changelog

All notable product milestones are recorded here. Dates are UTC calendar days of the engineering merge tip unless noted.

Format inspired by Keep a Changelog. Status labels: **Added** · **Changed** · **Fixed** · **Security** · **Docs**.

## [Unreleased] — branch `feat/fitconnect-roadmap-v10-v11`

### Added
- Sports Intelligence Map™ on `training_spots` + Geoapify (server-side) + MapLibre athlete `/map`
- Zenith Canva parity tokens, dock (Feed · Map · TRAIN · Ascend · Profile), visual-compare tooling
- Investor-readiness documentation pack under `docs/investor-readiness/`, `docs/investor/`, `docs/business/`, `docs/ip/`
- Public `/investors` hub (Level 1 — PUBLIC only)

### Changed
- Athlete mobile dock TRAIN FAB uses ChevronUp (Canva reference)
- Android bottom IA includes Map tab; Ascend label on intelligence surface

### Security
- Secret exposure audit: `docs/security/SECRET_EXPOSURE_AUDIT.md`

## Prior milestones (summary)

| Milestone | Evidence |
| --- | --- |
| P0-SEC StravaConnection RLS close | Migration `024` · 2026-09-10 |
| P1-DATA migrations `017`–`021` | Applied / recorded production 2026-09-10 |
| Phase 1 offline (rest notify, HC write opt-in, export, share) | Commits `ca0e469` / `e5b4950` |
| Elite OS neu-glass Android waves 0–6 | `docs/design/ELITE_OS_NEU_GLASS.md` |

Production release remains **NO-GO** until human gates clear — see README Current State.
