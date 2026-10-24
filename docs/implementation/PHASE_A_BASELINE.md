# Phase A baseline (2026-10-24)

## Git
- Repo `https://github.com/querinoz/fitconnect.git`. Worktree `D:\fitconnect-latest` on `feat/fitconnect`, HEAD = `origin/feat/fitconnect` = `d4d4ae462f155c90fd3f289de9acfb0ad2019795`. `origin/main` = `7e70a4e2` (2026-05-18).
- `git status --short` was clean in both `D:\fitconnect-latest` and `D:\fitconnect-extras` before Phase A. `D:\fitconnect` was not touched.
- `gh` is unauthenticated, so the open-PR list was not read. `refs/pull/10/head` = `a56209ce` (exists).
- `origin/cursor/zenith-gitleaks-perms-0445` = `16603e5a` (exists, not in feat/fitconnect).
- `origin/cursor/capability-audit-0445` = `a56209ce` "docs(audit): full FitConnect capability inventory" (2026-10-21 11:01 PT, not in feat/fitconnect).
- Remote branches other than `main` / `feat/fitconnect` (reported, not deleted):
  - audit/snapshot-2026-10-02
  - chore/android-phase-13r-recovery
  - cursor/capability-audit-0445
  - cursor/instagram-api-publish-3f4b
  - cursor/zenith-ci-unblock-0445
  - cursor/zenith-gitleaks-perms-0445
  - f0/foundations
  - feat/elite-os-v2
  - feat/fitconnect-roadmap-v10-v11
  - feature/fitconnect
  - feature/neutralize-prod-workflows
  - qa/cycle-01
- Oct 8 functional audit (decision 29): there are **no commits after `d4d4ae46`** on feat/fitconnect, and `docs/qa/FUNCTIONAL_AUDIT_2026-10-08.md` does **not exist**. That run produced nothing on the remote.

## Audit docs requested by the master prompt
None of the 9 files exist on feat/fitconnect. All 9 exist only on `cursor/capability-audit-0445` @ `a56209ce` (PR #10 head):
- FITCONNECT_FULL_CAPABILITY_AUDIT
- PAGES_AND_SCREENS
- FEATURES_INVENTORY
- API_ENDPOINTS
- INTEGRATIONS_INVENTORY
- DATABASE_INVENTORY
- SECURITY_FINDINGS
- TESTS_AND_DEPLOYMENT
- AUDIT_SUMMARY.json

They were read from there with `git show`, not merged. feat/fitconnect has 46 other `docs/audit/*` files. The root has `AGENTS.md` and `CLAUDE.md`.

## Toolchain
node v26.7.0, pnpm 9.15.9, Java 17.0.12, Android SDK at `%LOCALAPPDATA%\Android\Sdk`, AVDs `fitconnect_phone`, `fitconnect_wear`, `fitconnect_wear_round`. Xcode not available (Windows).

## Env presence (names only, values never read out)
- `apps/web/.env.local` and root `.env.local`: all 31 / 36 keys are non-empty (SET). These include:
  - Supabase URL/anon/service-role, DATABASE_URL/DIRECT_URL;
  - Stripe secret/publishable/webhook, Strava x5, Upstash x2;
  - PostHog, Sentry, Convex, Firebase x7, NEXT_PUBLIC_DEMO_MODE.
- The automatic placeholder heuristic matched none. The owner previously reported placeholder values in `apps/web/.env.local`, so treat that as **HUMAN_PENDING**.
- Absent from both files: GEOAPIFY key, ELEVENLABS_API_KEY, INTEGRATION_AUTH_SECRET, FIREBASE admin credentials. They are possibly set only in Vercel: UNKNOWN.

## Checks (local, Windows PC, 2026-10-24 ~14:30-14:40 PT)
| Command (cwd) | Result |
|---|---|
| `pnpm run lint` (apps/web) | exit 0, 33 warnings, 9 s |
| `pnpm run typecheck` (apps/web) | exit 0, 17 s |
| `pnpm run test` (apps/web) | exit 0: 279 files passed / 2 skipped; 1168 tests passed / 11 skipped (integration RLS suites skipped: need live DB) |
| `pnpm run build` (apps/web) | exit 0, 198 s |
| `gradlew :app:testDebugUnitTest :athlete:… :coach:… :design-ui:… :wear:testDebugUnitTest :app:assembleDebug --continue` (android) | BUILD SUCCESSFUL 1m50s. Unit-test tasks were UP-TO-DATE (Gradle reused results for identical inputs, same SHA); result XMLs: 240 tests, 0 failures. assembleDebug executed. |
| Playwright / Maestro / instrumented / iOS | NOT RUN (Phase A scope; iOS needs a Mac) |
| GitHub Actions | NOT RUN (billing block) |
