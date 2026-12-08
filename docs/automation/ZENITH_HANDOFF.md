# Zenith remodel — handoff scorecard

**Branch:** `feat/zenith-complete-redesign-2026`  
**HEAD at handoff write:** see latest commit on branch (flake stabilize + glass honesty after `3baee153`).  
**Remodel:** **NOT complete**  
**Production:** **NO-GO**

Do not treat skips as PASS. Do not claim true liquid glass. Device runtime remains unverified unless a real device/AVD/Xcode run is recorded.

---

## Five design references

| Ref | Target | Status | Evidence |
|---|---|---|---|
| 1 | AI SideBar IA chrome | **partial** (nearer done) | Identity, Persona, Command, Overview→System groups, active pill, Profile pin, collapse — `qa/evidence/zenith-rail/rail-ref1-*-1440x900.png` |
| 2 | Curved Sidebar V2 waist | **partial** (nearer done) | Stronger waist `0.30`/`0.70`, float gap, asymmetric specular, opaque/`prefers-contrast` fallback — still CSS clip+rim, **not** 3D liquid — `qa/evidence/zenith-rail/rail-ref2-*-1440x900.png` |
| 3 | CSS blur vs liquid glass | **partial** / liquid **missing** | Blur≠liquid + thicker EXPERIMENTAL L2 + explicit Missing badge — **not** live page refraction — `qa/evidence/zenith-glass/glass-lab-missing-liquid-1440x900.png` (+ prior `*-ref3-*`) |
| 4 | Dashboard density | **partial** (nearer done) | Wide primary telemetry plate + recovery/sessions secondary; honest `NOT_CONNECTED` — `qa/evidence/zenith-dashboard/dashboard-ref4-*-1440x900.png` |
| 5 | Modules / density catalog | **partial** (nearer done) | Modules catalog on `/zenith-os`; first-class Overview rail + command palette — `qa/evidence/zenith-modules/modules-*-1440x900.png`, `modules-nav-*-1440x900.png` |

---

## Platforms

| Surface | Status | Notes / evidence |
|---|---|---|
| Web desktop 1440×900 | Evidence captured | Rail, dashboard, modules, glass lab under `qa/evidence/zenith-*` |
| Web tablet 768×1024 / 1024×768 | Evidence captured | `qa/evidence/zenith-tablet/` (+ a11y-report) |
| Web mobile 390×844 | Evidence captured (earlier pass) | `qa/evidence/zenith-mobile/` |
| Android `:app:assembleDebug` | **BUILD SUCCESSFUL** (optional log) | Runtime **NOT_RUNTIME_VERIFIED** |
| Wear `:wear:assembleDebug` | **BUILD SUCCESSFUL** (optional log) | Runtime **NOT_RUNTIME_VERIFIED** — `qa/evidence/android-wear-assemble-optional.log` |
| iOS / Xcode | **NOT_RUNTIME_VERIFIED** | No Xcode device run on this host |

---

## Tests & security signals

| Signal | Result | Notes |
|---|---|---|
| Dependency criticals (vitest3/tinypool pass) | **0 critical** claimed in progress log | See `qa/evidence/audit-after-vitest3.json` / prior progress; re-audit if lockfile changes |
| Web unit (Vitest 3 historical full) | **303 files / 1253 passed**, 11 skipped | BLOCKED_ENV RLS skips ≠ PASS |
| Full e2e (`pnpm test:e2e`, workers=2, reuseExistingServer `:3001`) | **201 passed · 3 failed · 12 skipped** (22.6m) | Log: `qa/evidence/e2e-full-suite-handoff.log` (pre-stabilize) |
| Targeted recheck of those 3 specs × projects | **9/9 PASS** at workers=2 **and** workers=1 | Splash skip + dock wait + `getWithRetry` — `qa/evidence/e2e-flake-stabilize-w2-handoff2.log`, `e2e-flake-stabilize-w1-handoff2.log` |
| Credential / map / nutrition hub skips | **12 skipped = BLOCKED_ENV** | Not PASS — see `docs/qa/E2E_AUTH_SECRETS.md` if present |

### Prior full-suite failure names (workers=2) — now stabilized in targeted recheck

1. `authenticated-nav` — Primary dock not visible [mobile-chrome] → wait `zenith-bottom-bar` + skip splash  
2. `smoke` — `/api/health` request timeout [mobile-chrome] → `getWithRetry`  
3. `v85-sport-nutrition` — MCP discover `ECONNRESET` [desktop-chrome] → `getWithRetry`  

Assertions on health status and MCP secret patterns are unchanged.

---

## Explicit blockers (do not paper over)

1. **True liquid glass** — still CSS blur + experimental `feImage` of backdrop files; no live page refraction; no Three/postprocessing in `apps/web`.  
2. **Device runtime** — Android/Wear assemble ≠ AVD/device QA; iOS unverified.  
3. **Production NO-GO** — security/demo/auth/prod gates from master plan remain; this branch is feature-only.  
4. **Remodel incomplete** — refs 1–5 all still **partial**; none marked **done**.  
5. **E2E BLOCKED_ENV skips** — real credentials / map DB / some nutrition links still skipped.

---

## Next agents

- Prefer evidence under `qa/evidence/zenith-*` and this handoff over rewriting scorecards.  
- Full suite may still flake under multi-worker load against one Next server — serial-recheck before product “fix”.  
- Leave `:3001` serving if already up. Never push `main` / force-push / prod secrets.
