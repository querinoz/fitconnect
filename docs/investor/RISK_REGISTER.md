# Risk Register

**VERSION:** 1.0 · **DATE:** 2026-09-24 · **CLASSIFICATION:** CONFIDENTIAL

| Risk | Description | Evidence | Mitigation | Status |
| --- | --- | --- | --- | --- |
| Product | Incomplete investor demo polish / visual parity | Canva diff FAIL | Pixel loop continues | OPEN |
| Technical | Dependency advisories historically critical | Project memory / lockfile | Upgrade verify | OPEN |
| Security | Secret rotation pending; prod GO blocked | SECRET_EXPOSURE_AUDIT | Rotate Strava secret; keep RLS | OPEN |
| Market | Crowded sportstech | Public category | Differentiation via architecture | WATCH |
| GTM | No measured acquisition | NOT YET MEASURED | Instrument analytics | OPEN |
| Regulatory / privacy | Health + location data | DATA_PRIVACY_AUDIT | LEGAL_REVIEW | OPEN |
| Dependency | Geoapify / Vercel / Firebase | Vendor list | Abstractions maps; multi-cloud plan | WATCH |
| Competition | Strava/WHOOP/Garmin | Capability matrix | Don’t clone; comply | WATCH |
| Capital | Runway / raise undefined | HUMAN_DECISION | Funding worksheet | OPEN |
| Team | Single-threaded founder risk | Observation | HUMAN_DECISION hiring | OPEN |
| Execution | Large surface area | Monorepo scope | Phase gates; one PR/concern | OPEN |
