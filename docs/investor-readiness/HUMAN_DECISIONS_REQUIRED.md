# Human Decisions Required

| Field | Value |
| --- | --- |
| **VERSION** | 1.0 |
| **Date** | 2026-09-24 |
| **Classification** | CONFIDENTIAL |

Agents and docs must not invent answers for these items.

---

## Fundraising & legal entity

| Decision | Status |
| --- | --- |
| Legal entity form / jurisdiction | HUMAN_DECISION_REQUIRED |
| Raise amount, instrument (SAFE/equity), equity % | HUMAN_DECISION_REQUIRED — do **not** treat `GAMMA_PASTE.md` €150k as fact |
| Valuation / post-money framing | HUMAN_DECISION_REQUIRED |
| Use-of-funds final split | HUMAN_DECISION_REQUIRED |
| Bank / payment rails for investment | HUMAN_DECISION_REQUIRED |
| Counsel engagement (corporate + IP + privacy) | LEGAL_REVIEW_REQUIRED |

---

## Product & go-to-market

| Decision | Status |
| --- | --- |
| Pricing tiers and take-rate | HUMAN_DECISION_REQUIRED (any numbers in drafts = UNVERIFIED) |
| Beachhead geography (e.g. Porto/Lisbon) | HUMAN_DECISION_REQUIRED |
| Launch definition (web-only vs Android vs both) | HUMAN_DECISION_REQUIRED |
| Paid acquisition start criteria | HUMAN_DECISION_REQUIRED |
| Coach marketplace live date | TBD |

---

## Security & production

| Decision | Status |
| --- | --- |
| Production GO sign-off owner | HUMAN_DECISION_REQUIRED |
| Strava client-secret rotation | HUMAN REQUIRED (ops) |
| Next.js / dependency upgrade window | HUMAN_DECISION_REQUIRED |
| External pen-test vendor & scope | HUMAN_DECISION_REQUIRED |
| Vercel promote of tip | HUMAN REQUIRED |
| Play App Signing / keystore | HUMAN REQUIRED |
| Physical-device QA authorization | HUMAN REQUIRED |

---

## Identity & data (preserve)

| Decision | Status |
| --- | --- |
| Keep Firebase Auth + migration 016 | **LOCKED** — do not reverse without architecture change request |
| Keep RLS Strava-never-social | **LOCKED** |
| Privacy policy / ToS publish | LEGAL_REVIEW_REQUIRED |
| DPA with processors (Vercel, Supabase, Firebase, etc.) | LEGAL_REVIEW_REQUIRED |

---

## Metrics

| Metric | Status |
| --- | --- |
| MAU / WAU / DAU | NOT YET MEASURED |
| Revenue / ARR | NOT YET MEASURED |
| CAC / LTV / churn | NOT YET MEASURED |
| Time-to-first-accepted-adaptation | NOT YET MEASURED (product north-star candidate only) |
