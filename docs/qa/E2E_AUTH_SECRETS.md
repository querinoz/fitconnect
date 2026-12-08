# E2E auth secrets (web Playwright)

Production remains NO-GO. Never commit credentials.

## Deterministic LOCAL_DEMO (no secrets)

Specs that call `openDemoAthleteAndCoach` or `signInDemo` without
`FC_E2E_*` use the in-tab `__FC_DEMO_USER__` override against
`NEXT_PUBLIC_DEMO_MODE=true`. That path does not need GitHub secrets.

Required local env for booking / memory writes when Supabase is unset or unreachable:

- `NEXT_PUBLIC_DEMO_MODE=true` (non-production deploy only)
- optional: `PERSISTENCE_BACKEND=memory`

## Real-account specs (BLOCKED_ENV without secrets)

These skip until the named GitHub Actions / local secrets exist:

| Secret | Used by |
|--------|---------|
| `FC_E2E_EMAIL` | Athlete/admin `signInTestAccount` |
| `FC_E2E_PASSWORD` | Athlete/admin `signInTestAccount` |
| `FC_E2E_COACH_EMAIL` | Coach `signInTestAccount` |
| `FC_E2E_COACH_PASSWORD` | Coach `signInTestAccount` |

Do not put values in the repo, chat, or progress docs. Configure them in
GitHub → Settings → Secrets and variables → Actions for CI, or export them
locally for a private run.

Skip reason in Playwright: `FC_E2E_EMAIL/PASSWORD not set; real-account e2e skipped`
(or the coach pair). That is **BLOCKED_ENV**, not PASS.
