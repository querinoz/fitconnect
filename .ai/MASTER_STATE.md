# MASTER_STATE

Internal coordination state. Compact, machine-readable. Not a progress report.
Statuses: NOT_STARTED · IN_PROGRESS · READY_FOR_INTEGRATION · FAIL · BLOCKED · VERIFIED

```yaml
checkpoint:
  branch: feat/fitconnect-roadmap-v10-v11
  head: 09ab456            # committed tip; all work below is UNCOMMITTED in D:\fitconnect
  session: 2026-09-24/25 claude-cloud (cloud clone + device bridge; git writes blocked on device)
  last_integration: 2026-09-25 22:08 tsc=0 vitest=918 passed/11 skipped (232 files +2 skipped) lint=0 errors/18 warnings (none in landing) packages typecheck 6/6 test 6/6 chain=40 migrations/27 RLS checks; next build (DEMO_MODE=false) exit 0; playwright landing 26 passed/2 LOCAL_DEMO-only
  env_limits:
    - device .git/index.lock: REMOVED 2026-09-25 (owner granted delete permission; verified stale)
    - no Android SDK / emulator / adb in the execution environment -> android+wear builds BLOCKED(ENV)
    - no macOS / Xcode -> iOS builds BLOCKED(ENV)
    - fonts.googleapis.com + tiles.openfreemap.org unreachable from sandbox -> harness-local fonts, basemap = DYNAMIC
    - no authenticated production session available to agents -> live evidence = DEMO_MODE render of the real app

domains:
  - domain: web.feed
    owner: A03/A10
    status: READY_FOR_INTEGRATION
    files: [apps/web/app/(app)/feed/page.tsx, components/community/{community-feed,feed-stories-row,feed-next-action}.tsx]
    tests: [community-feed.test.tsx, feed-next-action.test.tsx]
    known_blockers: [posts need persistence (503 without DATABASE_URL)]
    evidence: design/visual-tests/{live,live-fixtures}/01_FEED.png
    last_verified: 2026-09-24
  - domain: web.map
    owner: A07
    status: READY_FOR_INTEGRATION
    files: [components/map/{sports-intelligence-map,zenith-spot-card,map-filters}.tsx]
    tests: [map-filters.test.ts]
    known_blockers: [033-040 applied in prod 2026-09-25; code not deployed (H2)]
    last_verified: 2026-09-24
  - domain: web.train
    owner: A09
    status: READY_FOR_INTEGRATION
    files: [components/train/{train-experience,train-today,today-sport-engine,zenith-sport-selector}.tsx, lib/train/{use-today-sport-engine,week-activity,today-training}.ts]
    tests: [train-experience.test.tsx, week-activity.test.ts, today-training.test.ts]
    known_blockers: [recovery metric has no data source -> NOT_CONNECTED]
    last_verified: 2026-09-24
  - domain: web.ascend
    owner: A08/A09
    status: READY_FOR_INTEGRATION
    files: [components/dashboard/ascend/ascend-zenith-screen.tsx, app/(app)/dashboard/page.tsx]
    tests: [ascend-zenith-screen.test.tsx]
    known_blockers: [load/ACWR + SpO2/skin temp have no source]
    notes: [desktop /dashboard demo-store OS dashboard now LOCAL_DEMO only (lib/dashboard/resolve-scope.ts dashboardSurface + tests); real athletes get the intelligence hub on every viewport]
    last_verified: 2026-09-24
  - domain: web.landing
    owner: A00/A03
    status: READY_FOR_INTEGRATION
    spec: design/landing/DIRECTION.md
    files: [apps/web/components/landing/zenith/*, apps/web/lib/landing/*, apps/web/app/landing/[lang]/page.tsx, apps/web/app/zenith/{scene,screen}/**, apps/web/middleware.ts, apps/web/lib/seo/site-metadata.ts, scripts/landing-capture.mjs, scripts/landing-a11y.mjs, scripts/landing-encode-video.sh]
    engine: scene stage + thread + HUD (lib/landing/scene-journey.ts, components/landing/zenith/{scene-stage.tsx,scene-engine.ts}); World climax cycle; licence-gated video (SCENE_VIDEOS empty)
    evidence: [design/visual-tests/landing/{capture.json,capture-reduced.json,a11y.json,lighthouse/summary.json}, 112 WebP at 375/390/430/1440/1600/1920 + reduced]
    results: {first_load_js: 136kB (was 215kB), axe: 0 violations (390/1440/reduced), lighthouse_desktop: 99-100/100/100/100, lighthouse_mobile_sandbox: 85/88/91 final; side-by-side 84-88 vs HEAD 85-89; a11y 100 vs 94}
    known_blockers: [mobile 94 not demonstrated in sandbox -> measure Vercel preview after H2, H14 footage (ASSET_REQUIRED), H13 Figma]
    last_verified: 2026-09-25
  - domain: design_system
    owner: A02
    status: IN_PROGRESS
    files: [apps/web/tailwind.config.ts, app/zenith-canva.css, app/elite-os.css, components/elite-os/zenith-*.tsx, design/tokens/zenith-visual.ts]
    notes: [--zenith-* hues now alias --eos-*; eos opacity modifiers fixed (were compiling to nothing)]
    last_verified: 2026-09-24
  - domain: figma
    owner: A02
    status: IN_PROGRESS
    files: [figma:ZynrYiAZztfSagbTQZotFA page 0:1]
    status_detail: BLOCKED (H13 Starter-plan MCP quota)
    known_blockers: [phones 3:118/3:126/3:134/3:142 are scaffolds; no Landing page; only 11 variables + 40 icon components landed]
  - domain: canva_parity
    owner: A11
    status: FAIL
    evidence: design/visual-tests/MATRIX.md
    gate: STRUCTURE mismatchRatio <= 0.12 (regions.json: DYNAMIC_ASSET classified, FRAME bezel excluded)
    result: {ASCEND: PASS 0.094, TRAIN: 0.139-0.151, MAP: 0.140-0.156, FEED: 0.134-0.229 (unstable)}
  - domain: database
    owner: A06
    status: READY_FOR_INTEGRATION
    files: [supabase/migrations/037 (view fix), 038, 039, scripts/db-migration-chain-check.mjs]
    tests: [chain 001->040 applies on PGlite; 27/27 checks]
    prod: 033..040 applied 2026-09-25 (versions 20260925150313..20260925150612), advisor 0 ERROR / 4 WARN
    known_blockers: [H3b fc_haversine_m search_path + REVOKE EXECUTE grant_default_athlete_capability (041 refused by agent policy), H8 leaked-password protection]
    immutable: [016 unchanged]
  - domain: auth
    owner: A06
    status: VERIFIED   # Firebase Auth -> UID -> identity_profiles -> user_roles -> RLS chain unchanged; 016 byte-identical
    notes: [demo-mode AuthGate race fixed (LOCAL_DEMO only)]
  - domain: identity_access
    owner: A06
    status: VERIFIED
    contract: docs/architecture/IDENTITY_AND_ACCESS.md
    files: [apps/web/lib/identity/{access,test-access,role-policy,entitlements}.ts, packages/types/src/identity.ts, supabase/migrations/040_athlete_first_identity.sql, apps/web/components/identity/{coach-gate,active-experience-switcher}.tsx, apps/web/app/(app)/profile/coach, apps/web/app/api/v1/coach/activation, apps/web/lib/coach/roster-repository.ts, apps/web/lib/admin/require-admin.ts]
    tests: [tests/identity/{athlete-first,coach-authorization}.test.ts, lib/admin/require-admin.test.ts, components/identity/coach-gate.test.ts, lib/api/require-auth.prod.test.ts, scripts/db-migration-chain-check.mjs (27/27)]
    known_blockers: [H10 environment confirmation, H11 test admin secret, H12 coach billing]
    last_verified: 2026-09-25
  - domain: security
    owner: A06
    status: IN_PROGRESS
    evidence: [pnpm audit --prod: 0 critical, 0 moderate, 1 high (deepmerge-ts via prisma config); secret scan of all changed files: 0 findings; landing HTML leak scan 6 locales: 0 hits]
    fixed: [private GitHub links removed from public footer + demo banner, /admin server-side authorization, coach notification fan-out requires consented link, MCP capability source = entitlement]
  - domain: android
    owner: A04
    status: BLOCKED
    known_blockers: [ENV: no Android SDK and Maven/Google repos blocked; Kotlin changes (Zenith nav/dock/map + athlete-first identity) statically reviewed only — no removed symbol has callers; gradle build/tests = H4]
  - domain: ios
    owner: A05
    status: BLOCKED
    evidence: [node scripts/check-ios-parity.mjs → OK (athlete-first AuthView, capabilities from server)]
    known_blockers: [ENV: no macOS/Xcode = H5]
  - domain: wearos
    owner: A05
    status: BLOCKED
    known_blockers: [ENV: no Android SDK]
  - domain: docs
    owner: A12
    status: IN_PROGRESS
  - domain: repo_cleanup
    owner: A01
    status: IN_PROGRESS
    known_blockers: [device deletes not permitted -> cleanup manifest for owner]
  - domain: investor
    owner: A12
    status: IN_PROGRESS
    notes: [/investors public page: internal HUMAN_DECISION note on public page to remove]
  - domain: ci_cd
    owner: A13
    status: NOT_STARTED
    files: [.github/workflows/*.yml]
```
