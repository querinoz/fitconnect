# Zenith remodel — handoff scorecard

**Branch:** `feat/zenith-complete-redesign-2026`  
**HEAD at handoff write:** post-`c9ef8149` polish + full e2e (see latest commit on branch)  
**Remodel:** **NOT complete**  
**Production:** **NO-GO**

Do not treat skips as PASS. Do not claim true liquid glass. Device runtime remains unverified unless a real device/AVD/Xcode run is recorded.

---

## Five design references

| Ref | Target | Status | Evidence |
|---|---|---|---|
| 1 | AI SideBar IA chrome | **partial** (nearer done) | Collapse always has `title`/`aria-label`; compact 3-char group labels when collapsed — `qa/evidence/zenith-rail/rail-ref1-collapse-tooltips-1440x900.png` |
| 2 | Curved Sidebar V2 waist | **partial** (nearer done) | Waist silhouette + compact collapsed labels still CSS clip+rim, **not** 3D liquid — `qa/evidence/zenith-rail/rail-ref2-collapse-labels-1440x900.png` |
| 3 | CSS blur vs liquid glass | **partial** / liquid **missing** | Blur≠liquid + Missing badge — **not** live page refraction — `qa/evidence/zenith-glass/glass-lab-missing-liquid-1440x900.png` |
| 4 | Dashboard density | **partial** (nearer done) | Secondary column hierarchy: Recovery status chip + Sessions/Quick Actions labeled — `qa/evidence/zenith-dashboard/dashboard-ref4-polish-1440x900.png` |
| 5 | Modules / density catalog | **partial** (nearer done) | 14 catalog cards + category **and** status filters; honest empties — `qa/evidence/zenith-modules/modules-ref5-density-1440x900.png` |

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
| Web unit (scoped polish) | modules-catalog + shell elite → **14/14 PASS** | Full historical Vitest: 303 files / 1253 passed, 11 skipped (BLOCKED_ENV ≠ PASS) |
| Full e2e (`pnpm test:e2e`, workers=2, reuseExistingServer `:3001`) | **204 passed · 0 failed · 12 skipped** (25.0m) | Log: `qa/evidence/e2e-full-suite-post-stabilize.log` |
| Process exit | **exit 1** | **0 test failures**; Playwright reported **2 non-test errors**: `worker-2 process did not exit within 300000ms after stop, force-killed it` (infra teardown, not product assertion) |
| Serial-recheck of test failures | **N/A — no failing tests** | Prior flake trio (dock/health/MCP) all **ok** this run across mobile-chrome / mobile-safari / desktop-chrome |
| Credential / map / nutrition hub skips | **12 skipped = BLOCKED_ENV** | Not PASS — see `docs/qa/E2E_AUTH_SECRETS.md` if present |

---

## Explicit blockers (do not paper over)

1. **True liquid glass** — still CSS blur + experimental `feImage` of backdrop files; no live page refraction; no Three/postprocessing in `apps/web`.  
2. **Device runtime** — Android/Wear assemble ≠ AVD/device QA; iOS unverified.  
3. **Production NO-GO** — security/demo/auth/prod gates from master plan remain; this branch is feature-only.  
4. **Remodel incomplete** — refs 1–5 all still **partial**; none marked **done**.  
5. **E2E BLOCKED_ENV skips** — real credentials / map DB / some nutrition links still skipped.  
6. **Playwright worker teardown hang** — suite can exit non-zero with zero failed tests; do not treat as product PASS/FAIL.

---

## Next agents

- Prefer evidence under `qa/evidence/zenith-*` and this handoff over rewriting scorecards.  
- Full suite may still flake under multi-worker load against one Next server — serial-recheck **test** failures before product “fix”; ignore pure worker-kill infra unless it drops coverage.  
- Leave `:3001` serving if already up. Never push `main` / force-push / prod secrets.
