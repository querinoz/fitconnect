# SESSION 5 FINAL CLOSURE

**Branch:** `feat/elite-os-v2`
**HEAD:** `1780b097f3746ed0d0e0f06e108349cb7f659a47` — unchanged; no commit was made

**What changed this pass:** file access to `D:\fitconnect` turned out to be available after all.
`device_bash` is still dead, but `device_list_dir`, `device_stage_files` and
`device_commit_files` work — the same note the shell error has been printing all along. **Nine
files were applied to the repository and verified byte-for-byte on disk.** Command execution on
the device remains unavailable, so build, tests and git remain BLOCKED.

---

## Production ↔ Repository

| | |
|---|---|
| **030** | **APPLIED to the repository** — `supabase/migrations/030_server_only_grants_match_declaration.sql`, 6,677 bytes, verified byte-identical on disk. Already live in production |
| **031** | **APPLIED** — `031_public_read_surface_is_explicit.sql`, 6,221 bytes, verified. Already live |
| **032** | **APPLIED** — `032_anon_is_read_only_includes_truncate.sql`, 4,934 bytes, verified. Already live |
| Directory state | `001 → 032`, **32 files**, listed from the device: no gaps, **no duplicates, no `033`** |
| Production re-applied? | **No.** Production was read only this pass |

The repository now describes production. That was the session's primary objective and it is met
on disk, pending a commit.

**Migration chain:** **PASS** — the 32 files **as they now exist on `D:\fitconnect`** were staged
back and applied to an empty PostgreSQL 16.13 using the repository's own
`scripts/db-apply-supabase-migrations.mjs`: **exit 0**, `SUPABASE_MIGRATIONS_OK`, 54 tables.

**Schema reconciliation:** **PASS** — the applied `scripts/db-reconcile-schema.mjs` against that
rebuild: **0 errors, 7 documented warnings** (6 known legacy `auth.uid()` policies on tables whose
client grants were removed by 027/028, plus one aggregate note about inert `anon` SELECT grants).

---

## Security — repository rebuild vs production

| Invariant | Repository rebuild | Production | Target |
|---|---|---|---|
| **RLS** | 54 / 54 | 59 / 59 | all |
| **FORCE RLS** | 54 / 54 | 59 / 59 | all |
| **Anon write** INSERT / UPDATE / DELETE | 0 / 0 / 0 | 0 / 0 / 0 | 0 |
| **TRUNCATE** anon / authenticated | 0 / 0 | 0 / 0 | 0 |
| **TRIGGER** anon / authenticated | 0 / 0 | 0 / 0 | 0 |
| REFERENCES anon | 0 | 0 | 0 |
| **Server-only** grants | **0 of 16** | **0 of 16** | 0/16 |
| **Public read** surface | **9** | **9** | 9 |
| Migrations recorded | 32 | 32 | 32 |
| **Advisors** ERROR | — | **0** | 0 |
| Advisors WARN | — | 1 (`auth_leaked_password_protection`, dashboard, human) | — |

The 5-table count difference is `StravaConnection`, `StravaActivity`, `StravaActivityLap`,
`StravaSegmentEffort`, `_prisma_migrations` — Prisma-managed, not in the supabase chain, expected.

Privileges and row security are kept distinct: PostgreSQL does not apply RLS to `TRUNCATE`, which
is why `032` and check 5 of the reconcile script exist.

---

## CI gate

| | |
|---|---|
| **Aggregated jobs** | **10** in the corrected workflow — the 9 required plus `lighthouse-mobile` |
| **Unaggregated jobs** | 2, both declared with reasons: `test-perf`, `deploy-staging` (main/master-only) |
| **Skipped jobs** | 0 on the last real run |
| **Lighthouse aggregation** | **present in the corrected workflow — NOT YET ON DISK** (see below) |
| **gate-coverage** | **APPLIED** — `scripts/ci-gate-lint.mjs` on disk, 10,771 bytes, verified |
| **Release gate** | logic verified in four scenarios; **not yet on disk** |

### `.github/workflows/ci.yml` — REFUSED, one manual move needed

```
D:\fitconnect\.github\workflows\ci.yml is a protected file and cannot be written via remote tools.
```

A platform guardrail on workflow files. Not worked around. The corrected workflow was written to
`docs/automation/ci.yml.pending-session5` with instructions in `docs/automation/CI_YML_PENDING.md`.

**This creates a coupling that must not be missed.** The validator *is* applied and
`lint-typecheck` runs it. Against the `ci.yml` still on disk it reports, correctly:

```
ERROR (2)
  [gate-complete] required job "lighthouse-mobile" exists but "release-gate" does not aggregate it
  [gate-coverage] job "lighthouse-mobile" is neither aggregated by "release-gate" nor listed in
                  ACKNOWLEDGED_UNGATED.
exit 1
```

**`scripts/ci-gate-lint.mjs` and `ci.yml` must land in the same commit, or CI's lint job fails.**

### Negative tests — all three, re-run this pass

Executed in the cloud container against content byte-identical to what is on disk:

| Test | Expected | Result |
|---|---|---|
| Unaggregated job added | `gate-coverage` ERROR | **exit 1**, job named |
| `lighthouse-mobile = failure` (the CI #39 state) | Release gate BLOCKED | **exit 1**, `BLOCKING: lighthouse-mobile ran and did not succeed` |
| Required job `skipped` (`test-unit`) | Release gate BLOCKED | **exit 1**, `BLOCKING: not success` |
| Restored | validator clean | **exit 0**, 0 errors, 4 notes |
| Fictitious probe left behind | none | **0 files**, on disk and in deliverables |

No `continue-on-error`. `if: always()` once, on `release-gate`, collecting rather than converting.
No threshold lowered, no job removed.

---

## Build and validation

| Gate | Result | Why |
|---|---|---|
| **Build** | **BLOCKED** | `device_bash` dead: `no Plan9 drive shares mounted`. No shell on the device, no local MCP servers (`localMcpServers: []`), and terminals resolve at computer-use tier `click` — visible and clickable, but no typing. Not worked around |
| Lint | **BLOCKED** | same |
| Typecheck | **BLOCKED** | same |
| Unit | **BLOCKED** | same |
| Coverage | **BLOCKED** | same |
| Integration | **BLOCKED** | same |
| Pact | **BLOCKED** | same |
| Security | **PASS** | `pnpm audit --audit-level critical --prod` exits 0 against the applied lockfile |
| E2E | **BLOCKED** | needs a build |
| Auth `DEMO_MODE=false` | **BLOCKED** | needs a build |
| Android Wear | **PASS (build only)** — CI #39 `34682676182`, 3m 51s. **NOT** physical-device verification |

### What *was* verified about the applied files, without a build

| Check | Result |
|---|---|
| All 9 files byte-identical on disk to what was prepared | **PASS** |
| `pnpm install --frozen-lockfile` (lockfile-only) on the applied manifests | **exit 0** — manifest/lock consistent |
| `layout.tsx` parses as TSX (`@babel/parser`, jsx + typescript) | **PASS** |
| `footer.tsx` parses as TSX | **PASS** |
| `layout.tsx`: manual `<head>` element gone | **PASS** — zero JSX `<head>`; the two inline scripts are the first children of `<body>`, then `<Providers>` |
| `footer.tsx`: JSX `<h4>` gone, four `<h3>` present | **PASS** — remaining `h4` mentions are comment prose only |
| `package.json`: `sharp` = `^0.35.4`, 15 overrides | **PASS** |
| Migration chain + reconcile from the on-disk files | **PASS** |

A parse is not a typecheck and a consistent lockfile is not an install. **The build is the missing
proof and it is named as missing.**

**`node_modules` on the device is now stale** relative to the applied lockfile (sharp 0.34.5
installed, 0.35.4 locked). `pnpm install --frozen-lockfile` must run before any build.

---

## Lighthouse

Thresholds untouched: performance ≥ 84, accessibility ≥ 90, best-practices ≥ 95, SEO ≥ 95.

| | CI #39 | Threshold | State |
|---|---|---|---|
| **Performance** | **58** | 84 | **FAIL** — no change made, deliberately |
| **Accessibility** | 89 | 90 | fix applied to disk; projected **91** |
| **Best Practices** | 100 | 95 | PASS |
| **SEO** | 92 | 95 | fix applied to disk; measured equivalent **100** |

**Performance changes: none.**
**Measured before: 58. Measured after: not measured — no change was made and none could be
measured.** Performance cannot be audited without a build, and the governing rule is one change →
measure → compare → keep or revert. With no measure step, any change would be blind. The top item
also touches the auth bootstrap behind ONE LOGIN, which is not changed without the auth and E2E
suites.

Ranked cost drivers, measured from the rendered page and the import graph rather than guessed:

1. **26 external `<script src>` in `<head>`** — `app/layout.tsx` wraps every route in
   `<Providers>`, which statically imports `FirebaseProvider` (firebase@12),
   `ConvexClientProvider`, `AnalyticsBootstrap` (posthog-js + @opentelemetry + preact + dompurify
   + fflate) and `LenisProvider`. A visitor reading the marketing page executes three SDKs it does
   not need.
2. **2 render-blocking stylesheets.**
3. **17,989 chars of inline hydration payload — 16% of the document**, 10 `__next_f` chunks; only
   `Footer` is dynamic.
4. **6 of 17 `<img>` without width/height** (CLS), **9 of 17 bypassing `next/image`**, 6 without
   `loading="lazy"`.
5. Already on, do not redo: `optimizeCss`, `reactCompiler`, `optimizePackageImports` for
   `lucide-react`/`motion`/`recharts`/`@radix-ui/react-tabs`. Absent: `date-fns`, `zod`,
   `firebase`, `posthog-js`, `convex`.

Full plan, lowest-risk first: `docs/qa/LIGHTHOUSE_PERFORMANCE_ANALYSIS.md` (now in the repository).

---

## Git

| | |
|---|---|
| **Working tree** | **modified by this pass**, and not observable through `git` — no shell. Changed: 3 new migrations, `scripts/db-reconcile-schema.mjs`, `scripts/ci-gate-lint.mjs`, `apps/web/app/layout.tsx`, `apps/web/components/footer.tsx`, `package.json`, `pnpm-lock.yaml`, plus 10 documentation files under `docs/` and the pending `ci.yml`. `git status`, `git diff --check` and `git diff` could **not** be run |
| **Commits** | **none.** No commit was made. `git` cannot be executed, and committing a tree that has not been typechecked or built would be the "commit pretending to validate later" this is meant to avoid |
| **Push** | **BLOCKED — GitHub egress policy.** `curl https://github.com/…` → **403**; proxy status: `connect_rejected … gateway answered 403 to CONNECT`. No bypass, relay, tunnel or proxy change attempted |
| **CI run** | **none.** Nothing was pushed, so no run was triggered. No CI claim is made |

### Hygiene found on disk — needs a human

- **`D:\fitconnect\pnpm-lock-1.yaml`**, 523,648 bytes, **byte-identical to the delivered
  lockfile**. A duplicate download artifact, and **not covered by `.gitignore`** — it would be
  committed if staged. **Delete it.** It could not be removed from here: deletion needs
  `device_bash`, which is down.
- `.gitignore` does correctly cover `node_modules`, `.next`, `.env*.local`,
  `.env.local.backup-*`, `.turbo`, `coverage`, `playwright-report` and `*.log`, so the secret
  files in the repo root are not at risk.
- No `.next`, `node_modules`, cache or secret was written by this pass.

---

## Final decision

### RELEASE BLOCKED

**Reason:** Lighthouse performance is **58** against a threshold of **84**, and the corrected
workflow aggregates `lighthouse-mobile` into `release-gate`. That is a known failure that prevents
release. The threshold was not lowered, the job was not removed, the audit was not disabled, and
`continue-on-error` was not used.

Two further facts, each independently sufficient:

- **Nothing has been built.** Nine files are on disk and none has been through `typecheck` or
  `build`. The `layout.tsx` change is the one most in need of it.
- **Nothing has been committed or pushed**, so no CI run exists for the applied state.

## Remaining blockers

| Blocker | Owner | Unblocks |
|---|---|---|
| **No shell on the device** — `device_bash` reports `no Plan9 drive shares mounted`; platform note: *"A Windows update released September 8 prevents Claude's workspace from reaching your files. Claude Code is unaffected."* | platform / run Claude Code locally | install, typecheck, build, all tests, Lighthouse, git, commit |
| **`ci.yml` is a protected file** | one `Move-Item` from `docs/automation/ci.yml.pending-session5`, **in the same commit as `scripts/ci-gate-lint.mjs`** | the release gate actually aggregating Lighthouse |
| **GitHub egress 403** | organization policy | push, CI run |
| **Lighthouse performance 58/84** | engineering, plan already written and ranked | the release gate |
| **`pnpm-lock-1.yaml` duplicate in repo root** | one delete | a clean diff |
| Physical Android ONE-LOGIN smoke | human with the device | device evidence (never inferred from a Wear build) |

**The one command that turns most of this green:** `pnpm install --frozen-lockfile` followed by
`pnpm typecheck` and `pnpm build`, in `D:\fitconnect`, from Claude Code or any local terminal. Nine
files are already waiting there.
