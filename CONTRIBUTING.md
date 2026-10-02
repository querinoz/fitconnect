# Contributing to FitConnect

Thanks for helping. FitConnect is a private product repository. Contribution access is by invitation.

## Rules

1. One PR per concern — do not mix refactors with feature work.
2. Architecture: Health Connect is the data core; Strava is own-athlete only and never social.
3. Do not invent production metrics — use `MISSING` / `UNAVAILABLE` / `NOT_CONNECTED`.
4. Never commit secrets (`.env.local`, keystores, service-role keys, PEM files).
5. Do not change migration `016` without an explicit architecture decision.
6. Firebase Auth remains the identity provider — do not add a competing IdP.
7. New code needs tests (unit or table-driven mapping tests for DTO→domain).

## Branching

```text
main                 # stable when protected
feat/*               # features
fix/*                # fixes
release/*            # release candidates
experiment/*         # throwaway
```

Current active engineering branch (2026-09): `feat/fitconnect-roadmap-v10-v11`.

## Local setup

See root [README.md](README.md). Prefer `pnpm` from the monorepo root.

## Security

Report vulnerabilities privately — see [SECURITY.md](SECURITY.md). Do not open public issues for secrets.

## License

See [LICENSE](LICENSE). IP assignment for contractors: LEGAL_REVIEW_REQUIRED.
