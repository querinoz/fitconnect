# Technical Due Diligence (sanitized)

**VERSION:** 1.0 · **DATE:** 2026-09-24 · **CLASSIFICATION:** CONFIDENTIAL — INVESTOR / TECHNICAL REVIEWER  
Do not publish secrets, internal prompts, or privileged endpoints.

## Stack (high level)

```text
Athlete / Coach clients (Web · Android · Wear)
        ↓
Next.js API / domain services
        ↓
Firebase Auth (IdP) + session cookies
        ↓
Supabase Postgres + RLS
        ↓
Integrations (Health Connect · Strava own-athlete · MapLibre · Geoapify server · food APIs · Stripe path)
        ↓
AI / MCP gateway (registry, permissions, audit — not unrestricted shell)
```

## Non-negotiables

- Migration `016` preserved (unified identity capabilities)
- Firebase Auth remains IdP — no competing Supabase Auth IdP
- Strava never social; enforced in DB/RLS where applicable
- Secret Spot exact coordinates never to unauthorized clients
- Production real-data rule: MISSING / UNAVAILABLE / NOT_CONNECTED

## Security posture (summary)

| Topic | Status |
| --- | --- |
| Env secrets in git | PASS (gitignored; audit 2026-09-24) |
| Historical Strava token RLS | CLOSED via migration `024` (2026-09-10) |
| Strava secret rotation | HUMAN_DECISION_REQUIRED |
| Dependency advisories (Next RCE class historically noted) | HUMAN verify lockfile vs advisory DB |
| Production GO | NO-GO |

## Testing

Web: Vitest + Playwright. Android: unit + Maestro (AVD evidence in release docs). Cite latest CI — do not invent pass rates.

## Known limitations

- Hosted preview ≠ full route promote
- Physical device / Play signing gates open
- Wear / iOS maturity behind Android/Web
- Investor demo environment isolation: PLANNED (`investor-demo-fixture` not production)

## Detailed engineering

Private repo under authorized access: `docs/architecture/`, ADRs, `AGENTS.md`.
