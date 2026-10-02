# Data Privacy Audit (engineering view)

**VERSION:** 1.0 · **DATE:** 2026-09-24 · **CLASSIFICATION:** CONFIDENTIAL · LEGAL_REVIEW_REQUIRED  
Not legal advice.

## Data classes
- Account identity (Firebase)
- Training / session telemetry
- Wearable-derived metrics
- Location / spots (including Secret Spot privacy)
- Nutrition logs
- Messages / coach data
- Payment metadata (Stripe path)

## Controls observed in product rules
- RLS on Postgres
- Strava never social
- Secret Spot coordinate restrictions
- Real-data empty states (no fake biometrics)

## Gaps
- Formal DPIA / ROPA: LEGAL_REVIEW
- Retention / deletion SLAs: HUMAN + LEGAL
- Cross-border transfer mapping: LEGAL
- Investor room access logging: PLANNED

## Live policies
`/privacy` · `/terms` exist on web — counsel should review currency.
