# TASK_GRAPH

`id · owner · status · depends_on · done_when`

```text
T01 · A00 · VERIFIED · -        · repo state audited (HEAD 09ab456, 20 real WIP edits, 116 CRLF-only diffs)
T02 · A11 · VERIFIED · T01      · web baseline: tsc 0 errors, vitest 225 files / 831 tests pass
T03 · A11 · VERIFIED · T02      · live 390x844 capture harness (scripts/visual-capture.mjs) + regions classification
T04 · A10 · READY    · T03      · FEED Canva structure (stories real-only, media slot, next action from /training/today)
T05 · A07 · READY    · T03      · MAP full-bleed + search capsule + chip rows + spot sheet + filters sheet
T06 · A09 · READY    · T03      · TRAIN selected sport, today's workout, readiness/recovery, week progress, best spot
T07 · A09 · READY    · T03      · ASCEND intelligence hub on real endpoints (mobile)
T08 · A02 · VERIFIED · -        · tailwind eos alpha fix; zenith hues alias eos; single .zenith-glass
T09 · A06 · VERIFIED · -        · 037 view fix + 038 certification guard + 039 invoker surface; chain check 10/10
T10 · A06 · HUMAN    · T09      · apply 033..039 to production (H3)
T11 · A02 · IN_PROG  · T04-T07  · Figma: rebuild 4 phones from implemented screens + components/variables
T12 · A12 · IN_PROG  · T01      · docs classification manifest → canonical tree
T13 · A01 · IN_PROG  · T12      · repo cleanup manifest (root PNG/APK/zip, Claude outputs/, docs/qa artifacts)
T14 · A06 · IN_PROG  · -        · secret scan + public/private boundary
T15 · A04 · BLOCKED  · H4       · Android parity of Zenith dock/map/train (WIP exists, unbuilt)
T16 · A05 · BLOCKED  · H5       · iOS parity
T17 · A09 · NOT_STARTED · T07   · desktop /dashboard on real endpoints (retire demo store path for real users)
T18 · A07 · NOT_STARTED · T09   · consolidate lib/social/sports-network (in-memory spots) into training_spots
T19 · A03 · NOT_STARTED · -     · landing claims audit (no fabricated traction)
T20 · A13 · VERIFIED · T04-T19 · integration regression (tsc 0 · vitest 229 files/877 tests · lint 0 · chain 40/27) + FINAL_PRODUCT_AUDIT.md
T21 · A06 · VERIFIED · -        · identity: athlete-first resolver lib/identity/access.ts (hasEntitlement) + packages/types CoachState
T22 · A06 · VERIFIED · T21      · 040_athlete_first_identity.sql (no client coach self-grant, default athlete, coach_athlete_links + consent)
T23 · A03 · VERIFIED · T21      · web: no role choice in sign-in/sign-up/onboarding; Profile → Become a Coach; CoachGate on /coach/*
T24 · A06 · VERIFIED · T21      · API: coach endpoints on entitlement; notifications fan-out needs consented link; MCP capabilities from entitlement
T25 · A06 · VERIFIED · -        · SECURITY: /admin server components + loaders now verify Firebase token + server admin role (was client-only gate)
T26 · A04 · READY    · T21      · Android: athlete-first session/capabilities, no RoleSelect, Become a Coach (static review; Gradle = H4)
T27 · A05 · READY    · T21      · iOS: no two-role login; capabilities from server (check-ios-parity OK; Xcode = H5)
T28 · A12 · VERIFIED · T21      · docs: IDENTITY_AND_ACCESS.md canonical; ADR-002 amended; role-selection reports marked HISTORICAL
T29 · A06 · HUMAN    · H10/H11  · test admin bootstrap + test-account cleanup (scripts ready, environment unproven)
T30 · A11 · FAIL     · T03      · Canva STRUCTURE gate: ASCEND PASS; FEED/MAP/TRAIN 0.13–0.22 (reference-geometry limits documented in MATRIX.md)
```
