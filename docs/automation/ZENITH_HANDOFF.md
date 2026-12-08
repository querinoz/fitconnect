# Zenith remodel — handoff scorecard

**Branch:** `feat/zenith-complete-redesign-2026`  
**HEAD at handoff write:** post-`527e2374` worker-hang fix + waist/identity polish (see latest commit)  
**Remodel:** **NOT complete**  
**Production:** **NO-GO**

Do not treat skips as PASS. Do not claim true liquid glass. Device runtime remains unverified unless a real device/AVD/Xcode run is recorded.

---

## Five design references

| Ref | Target | Status | Evidence |
|---|---|---|---|
| 1 | AI SideBar IA chrome | **partial** (nearer done) | Identity voltline mark + Athlete OS label, Persona/Command, groups, Profile pin, collapse tooltips — **not** marked done (reference fidelity still short of production AI sidebar comps) — `qa/evidence/zenith-rail/rail-ref1-identity-polish-1440x900.png` |
| 2 | Curved Sidebar V2 waist | **partial** (nearer done) | Deeper pinch (`0.38`/`0.62` mid), wider float (`ml-7`), stronger asymmetric specular — **CSS clip-path + SVG rim only**; cannot match true V2 liquid/3D mesh — limit documented — `qa/evidence/zenith-rail/rail-ref2-waist-deeper-1440x900.png` |
| 3 | CSS blur vs liquid glass | **partial** / liquid **missing** | Blur≠liquid + Missing badge — **not** live page refraction — `qa/evidence/zenith-glass/glass-lab-missing-liquid-1440x900.png` |
| 4 | Dashboard density | **partial** (nearer done) | Secondary Recovery status + Sessions hierarchy intact — `qa/evidence/zenith-dashboard/dashboard-ref4-hangfix-1440x900.png` (+ prior polish) |
| 5 | Modules / density catalog | **partial** (nearer done) | 14 cards + category/status filters; honest empties — `qa/evidence/zenith-modules/modules-ref5-hangfix-1440x900.png` |

---

## Platforms

| Surface | Status | Notes / evidence |
|---|---|---|
| Web desktop 1440×900 | Evidence captured | Rail, dashboard, modules, glass lab under `qa/evidence/zenith-*` |
| Web tablet 768×1024 / 1024×768 | Evidence captured | `qa/evidence/zenith-tablet/` (+ a11y-report) |
| Web mobile 390×844 | Evidence captured (earlier pass) | `qa/evidence/zenith-mobile/` |
| Android `:app:assembleDebug` | **BUILD SUCCESSFUL** (optional log) | Runtime **NOT_RUNTIME_VERIFIED** |
| Wear `:wear:assembleDebug` | **BUILD SUCCESSFUL** (optional log) | Runtime **NOT_RUNTIME_VERIFIED** |
| iOS / Xcode | **NOT_RUNTIME_VERIFIED** | No Xcode device run on this host |

---

## Tests & security signals

| Signal | Result | Notes |
|---|---|---|
| Prior full e2e (`527e2374`) | **204 passed · 0 failed · 12 skipped** (25.0m) | Process **exit 1** from worker-2 force-kill (infra) — `qa/evidence/e2e-full-suite-post-stabilize.log` |
| Worker-hang fix | `serviceWorkers: "block"`; `safeCloseContext` (about:blank → close pages → timed context.close); `PWTEST_CHILD_PROCESS_TIMEOUT=60s`; webServer uses `--filter @fitconnect/web` | Dual-tab specs use try/finally |
| Medium e2e recheck (workers=2, reuseExistingServer `:3001`) | **24 passed · 0 failed · 3 skipped · EXIT=0** (1.9m) | live/morning/celebrations/booking + map-tiles + authenticated-nav + smoke — `qa/evidence/e2e-worker-hang-medium2.log` |
| Unit (shell elite) | **13/13 PASS** | Waist path asserts `0.38`/`0.62` |
| Credential / map / nutrition hub skips | BLOCKED_ENV ≠ PASS | Medium suite had 3 map/shell skips |

---

## Explicit blockers (do not paper over)

1. **True liquid glass** — CSS blur + experimental `feImage` only; no live page refraction; no Three/postprocessing in `apps/web`.  
2. **Ref 2 CSS-clip limit** — deeper waist/float improves silhouette but cannot become V2 liquid mesh.  
3. **Device runtime** — assemble ≠ AVD/device QA; iOS unverified.  
4. **Production NO-GO** — security/demo/auth/prod gates remain; feature branch only.  
5. **Remodel incomplete** — refs 1–5 still **partial**; none **done**.  
6. **E2E BLOCKED_ENV skips** — credentials / map DB / some nutrition links.  
7. Full suite not re-run this turn after hang fix — medium suite EXIT=0 is the evidence; schedule full `pnpm test:e2e` next if needed.

---

## Next agents

- Prefer `qa/evidence/zenith-*` + this handoff.  
- Full suite may still be slow; if worker force-kill returns, check SW/WebGL leftovers and dual-tab `safeCloseContext`.  
- Leave `:3001` serving. Never push `main` / force-push / prod secrets.
