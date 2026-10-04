# Workflow neutralization: 2026-10-04

- **Owner:** Eduardo Querino (querinoz). Instruction given 2026-10-04 12:49 PT.
- **Base:** `feat/fitconnect` @ `fa2c08fd816dc129ef0f32e99ecaf05c963972b0`. This is the audit snapshot; its parent is 09ab456.
- **Purpose:** before `main` is moved to the snapshot, stop every GitHub Actions workflow that has a production side effect from starting automatically. The change can be reversed: every job and step is kept as it was. Only the automatic triggers are removed, and they are kept as a comment.

## Summary

| Workflow | Classification | Original triggers | New triggers |
|---|---|---|---|
| `vercel-deploy.yml` "Vercel Production" | **PRODUCTION**: Supabase migrations on the prod DB plus `vercel deploy --prebuilt --prod` | `push` [main, master, feature/fitconnect, feat/elite-os-v2], `workflow_dispatch` | `workflow_dispatch` only, plus the job guard `confirm_production == 'I understand this deploys production'` |
| `ios-testflight.yml` "iOS TestFlight" | **PRODUCTION**: App Store Connect archive/upload/TestFlight distribution, and it sets the Vercel **Production** env `IOS_TESTFLIGHT_URL` | `workflow_dispatch`, `push` [feat/elite-os-v2, main, master] with paths iosApp/** and the TestFlight scripts | `workflow_dispatch` only, plus a guard on all 3 jobs: `confirm_production == 'I understand this uploads to TestFlight and changes Vercel production'` |
| `security.yml` "Security DAST" | **PRODUCTION**: OWASP ZAP full (active) scan of the live site `https://fitconnect-phi.vercel.app` (or `STAGING_URL`). The zaproxy action can also open or update GitHub issues | `schedule` (cron `0 2 * * 1`, which runs on the default branch, i.e. main), `workflow_dispatch`, `push` [main, master] | `workflow_dispatch` only, plus the job guard `confirm_production == 'I understand this scans the live production site'` |
| `ci.yml` "CI" | SAFE: lint, typecheck, unit, coverage, integration against ephemeral service containers, build, E2E, Lighthouse, and k6 against localhost. See the note on `deploy-staging` | `push` [main, master, feature/**, feat/**], `pull_request` | unchanged |
| `ios.yml` "iOS" | SAFE: static parity checks and a simulator build/test | `push` [main, master, feature/**, feat/**], `pull_request` | unchanged |
| `android.yml` "android (Kotlin)" | SAFE: lint, unit tests and debug assemble. The release path is fail-closed and nothing is uploaded to Play | `push` [main, master, feature/**, feat/**, qa/**] + `pull_request` (path-filtered) | unchanged |
| `elite-core-rust.yml` | SAFE: cargo fmt, clippy, test and the wasm build | `push` [main, master, feature/**] + `pull_request` (path-filtered) | unchanged |
| `sast.yml` "SAST" | SAFE: Semgrep and Gitleaks, read-only on the repo | `pull_request`, `push` [main, master] | unchanged |
| `eas-preview.yml` | SAFE / already disabled: prints a notice and exits 1 | `workflow_dispatch` | unchanged |

Notes:
- **`ci.yml` → `deploy-staging` (main/master only).** It only sends one read-only GET request: `curl -fsS <STAGING_URL or https://fitconnect-phi.vercel.app>/api/health`. It does not deploy anything, despite its name, and it does not mutate or scan the site. `scripts/ci-gate-lint.mjs` lints the structure of `ci.yml`, so that file is left untouched.
- **No chained or hidden triggers.** No workflow uses `workflow_run`, `repository_dispatch`, `release`, tag pushes or `merge_group`. There are no local composite actions (`uses: ./…`).
- **Scripts called by the production workflows are unchanged:**
  - `vercel-deploy.yml`: `scripts/db-apply-supabase-migrations.mjs` (via `pnpm db:supabase:migrate`), `inject-github-secrets-into-vercel-env.mjs`, `preflight-vercel-env.mjs`, `vercel-build-with-retry.mjs`.
  - `ios-testflight.yml`: `asc-testflight.mjs`, `ios-testflight-archive.sh`, `set-ios-testflight-url.mjs`.
  - These scripts can only run through the now manual-only workflows, or by hand.

## Defense in depth: Vercel Git integration
- The Vercel project's Root Directory is `apps/web`, as stated in the comment in `vercel-deploy.yml`. That makes `apps/web/vercel.json` the active config. There is no root `vercel.json`.
- I added `"git": {"deploymentEnabled": {"main": false}}` to it, merged with the existing keys.
- Effect: Vercel's own Git integration will not create any deployment, preview or production, for pushes to `main`. Other branches keep their preview deployments.
- CLI deploys (`vercel deploy --prebuilt --prod`, used by the manual workflow) ignore this setting.
- To reverse: remove the `git` key, or set `"main": true`.

## NOT neutralizable from the repo: Supabase GitHub integration
- The Supabase project `beuiammeedpovdkmhluw` is connected to this repo through the Supabase GitHub integration.
  - Evidence 1: supabase[bot] commented on PR #1: "PR ignored for connected project beuiammeedpovdkmhluw because no changes detected in supabase directory".
  - Evidence 2: Supabase `list_branches` shows the production branch `main` with `git_branch: "main"`.
- If **Deploy to production** is enabled in Supabase → Project Settings → Integrations → GitHub, a push to `main` that changes the Supabase directory applies new migrations to the production database.
- The snapshot adds `supabase/migrations` (41 files) compared with the old `main`.
- That setting cannot be read through the available tools. It cannot be switched off from the repo either without moving or renaming migrations, and that is forbidden.
- **HUMAN_PENDING:** confirm that "Deploy to production" is OFF, or change the production Git branch, before `main` is moved.

## Restore steps (only after release gate approval)
For each of `vercel-deploy.yml`, `ios-testflight.yml` and `security.yml`:
1. Delete the new `on:` block, i.e. the `workflow_dispatch` with the `confirm_production` input.
2. Uncomment the block between `# ORIGINAL TRIGGERS …` and `# END ORIGINAL TRIGGERS`: remove the leading `# ` from each line. Then delete the `# NEUTRALIZED …`, `# ORIGINAL TRIGGERS …` and `# END ORIGINAL TRIGGERS` marker lines.
3. Remove the job guard lines:
   - In `vercel-deploy.yml` (`deploy`) and `security.yml` (`zap-scan`): delete the two lines `# Production guard (2026-10-04)…` and `if: github.event_name == 'workflow_dispatch' && inputs.confirm_production == '…'`.
   - In `ios-testflight.yml`:
     - In `secrets-gate`, delete the same two lines.
     - In `testflight-upload`, restore `if: needs.secrets-gate.outputs.ready == 'true'`.
     - In `vercel-ios-url`, restore `if: needs.testflight-upload.outputs.public_link != ''`.
4. In `apps/web/vercel.json`, remove the `git` key if Vercel Git deployments of `main` are wanted.
5. Alternatively, run `git revert <merge commit of this PR>`.

Running a production workflow manually before the restore: Actions → workflow → Run workflow → enter the exact confirmation phrase. If the phrase is different, every guarded job is skipped.
