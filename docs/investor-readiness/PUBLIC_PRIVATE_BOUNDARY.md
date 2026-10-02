# Public / Private Boundary

| Field | Value |
| --- | --- |
| **VERSION** | 1.0 |
| **Date** | 2026-09-24 |
| **Classification** | CONFIDENTIAL (policy) — governs PUBLIC materials |

---

## Rule

**If it can hurt diligence honesty or expose credentials when outbound, it is CONFIDENTIAL.**  
Public materials may describe product intent and verified architecture facts; they must not invent traction or copy unverified raise numbers as fact.

---

## PUBLIC (safe to share externally when reviewed)

| Asset | Notes |
| --- | --- |
| Product narrative (high level) | Problem, OS positioning, Health Connect core, Strava personal-only |
| One-pager (sanitized) | No fake metrics; TBD / NOT YET MEASURED where unknown |
| Brand / visual (non-secret) | Zenith palette, boards already in `docs/brand/` |
| Public demo video | Scripted; no live secrets; no fake user counts on screen |
| Competitive category framing | Qualitative; cite public categories only |
| Prod URL as “preview / early” | Must say **PRODUCTION NO-GO**, not “launched” |

---

## CONFIDENTIAL (data room / NDA / founder-only)

| Asset | Notes |
| --- | --- |
| Cap table, SAFE terms, raise ask | HUMAN_DECISION_REQUIRED until set |
| Financial model assumptions / projections | Label illustrative; never present as audited |
| Investor CRM / outreach lists | PII |
| Security audit details, RLS incidents, token exposure history | Share under NDA with context |
| Dependency advisory status, secrets rotation | Ops sensitive |
| IP / trade-secret registers | Competitive |
| Privacy audit raw findings | LEGAL_REVIEW_REQUIRED before external share |
| Keystore / `.env` / service role keys | **NEVER** in repo investor packs or git |
| Unverified `GAMMA_PASTE.md` €150k / valuation arithmetic | Founder draft — CONFIDENTIAL until HUMAN confirms |

---

## Never commit under `investor-materials/`

- Credentials, private keys, bank details, passport scans
- Signed NDAs with personal data (store in vault; index only in data room)
- Live database dumps
- Unredacted pen-test reports with exploitable detail (summaries OK under NDA)

See `investor-materials/README.md`.

---

## Labeling

Every outbound file must carry:

```text
VERSION · DATE · Classification: PUBLIC | CONFIDENTIAL
```
