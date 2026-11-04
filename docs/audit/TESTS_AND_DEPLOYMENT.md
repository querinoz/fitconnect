# Tests and Deployment

**Audit:** 2026-10-21T09:56:39Z | `cursor/zenith-gitleaks-perms-0445` @ `16603e5ad95c3fdaa8601665f7eea5f6c7166bc8`

## Test suites

| ID | Suite | Command | File count | Result | Reason |
| --- | --- | --- | --- | --- | --- |
| T-WEB-UNIT | Web/packages Vitest unit/integration files | pnpm test / pnpm test:coverage / pnpm test:integration | 248 | NOT_EXECUTED | node_modules not installed in audit environment |
| T-E2E | Playwright E2E specs | pnpm test:e2e | 19 | NOT_EXECUTED | deps/browsers not available |
| T-ANDROID | Android unit tests (*Test.kt) | ./gradlew test (module-specific) | 145 | NOT_EXECUTED | Android SDK/Gradle not run in audit |
| T-IOS | iOS XCTest targets | scripts/ios-sim-test / xcodebuild | 2 | NOT_EXECUTED | No macOS/Xcode in this Linux audit host |
| T-MAESTRO | Maestro flows | maestro test | 51 | NOT_EXECUTED | No device/emulator attached |
| T-SAST | GitHub SAST/Gitleaks/Semgrep workflows | GitHub Actions sast.yml/security.yml | 2 | NOT_VERIFIABLE_HERE | CI billing may block; not re-run in audit |
| T-LH | Lighthouse gate | pnpm lighthouse:gate | 1 | NOT_EXECUTED | deps absent |
| T-PACT | Pact consumer contracts | pnpm test:pact | 1 | NOT_EXECUTED | deps absent |

**File-count method:** filesystem globs as listed in methodology; not coverage %.

## CI workflows (`.github/workflows/`)

android.yml, ci.yml, eas-preview.yml, elite-core-rust.yml, ios-testflight.yml, ios.yml, sast.yml, security.yml, vercel-deploy.yml

## Deployment surfaces

- **Vercel:** `deploy:vercel` scripts; `vercel-deploy.yml`; `.vercelignore`
- **Firebase:** `firebase.json`, `.firebaserc`, `functions/`
- **Supabase:** migrations + `db:supabase:*` scripts
- **Convex:** `convex:deploy`
- **iOS TestFlight:** `ios-testflight.yml`, `ios:testflight-check`
- **Android:** `android.yml` assemble/lint

## Commands executed during this audit

| Command | Result |
|---|---|
| `git rev-parse`, `git status`, `git log -1` | OK — branch/SHA recorded |
| Filesystem inventories (find/rg/python parsers) | OK — inventories generated |
| `pnpm test` / e2e / gradle / xcodebuild | **NOT RUN** — `node_modules` absent; no Xcode; no device |

## Production readiness

**Not ready to declare production-green** from this audit alone: configuration, CI billing, and runtime verification incomplete.
