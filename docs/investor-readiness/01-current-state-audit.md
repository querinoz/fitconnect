# FitConnect — Current State Audit

| Field | Value |
| --- | --- |
| **VERSION** | 1.0 |
| **Date** | 2026-09-24 |
| **Classification** | CONFIDENTIAL |
| **Branch tip** | `feat/fitconnect-roadmap-v10-v11` @ `09ab456` |
| **Prod URL** | https://fitconnect-phi.vercel.app |

---

## Verdict

**PRODUCTION = NO-GO.** Engineering has a substantial multi-surface codebase and release-candidate Android artifacts; production launch and investor “live product” claims are blocked until security, dependency, and promote gates clear.

---

## What exists (evidence-backed)

| Area | Status | Evidence / notes |
| --- | --- | --- |
| Web (Next.js monorepo) | Built; prod serves subset of routes | App at Vercel URL; V10–V12 routes (`/nutrition`, `/ascend`, related APIs) **not** promoted — 404 on prod per V12 release gate |
| Android athlete (Compose) | Engineering advanced; debug Final APK verified on AVD | V12 gate: Maestro A–E PASS on AVD; physical Xiaomi / Play signing **NOT VERIFIED** |
| Wear OS | Surface exists | Full Wear QA **NOT VERIFIED** this cycle |
| iOS | Planned / not production | DATA REQUIRED for ship date |
| Auth | Firebase Auth IdP (unified identity) | Migration `016` unified identity capabilities — **preserve** |
| Data | Supabase/Postgres + RLS | P0-SEC RLS work applied historically; live re-open/partial re-close documented in project memory; treat live posture as **HUMAN verify before GO** |
| Maps | MapLibre + Sports Intelligence Map work on tip | Tip commit `09ab456` map feature; Strava routes must never enter social/shared map surfaces |
| Training data core | Health Connect | Provider adapter architecture; Strava = personal sync only, never social |
| Design / brand | Elite OS / Zenith tokens | Palette: `#070B14` · `#C8FF00` · `#6C63FF` · `#3CD7FF` |
| CI / tests | Present for web + Android subsets | Counts drift over time — cite latest CI run; do not invent pass rates for investors |

---

## Open blockers (do not soft-pedal)

1. **PRODUCTION NO-GO** — explicit project status.
2. **Dependency advisories** — project memory notes critical Next.js advisories (RCE-class); pin/upgrade status = **HUMAN verify against lockfile + advisory DB**.
3. **Strava client-secret rotation** — preventive; HUMAN_DECISION_REQUIRED / ops.
4. **Stripe** — historically demo-mode; real payments = NOT YET MEASURED / not live.
5. **Users / revenue / retention** — **NOT YET MEASURED** (do not invent).
6. **Physical device + Play signing** — NOT VERIFIED.
7. **Prod promote** of branch tip — HUMAN REQUIRED.

---

## Architecture invariants (non-negotiable)

- Health Connect is the data-plane core; Strava never appears in feed, ranking, challenge, public profile, or shared map for third parties (DB/RLS enforced, not UI-only).
- Preserve **migration 016**, **Firebase Auth**, and **RLS** posture; do not “simplify” identity for a pitch narrative.
- Terra / Spike / ROOK are optional aggregator flags only — not core dependencies.

---

## Investor-facing honesty rule

Any deck figure for raise size, equity %, valuation, runway, CAC, LTV, TAM, or user count that is not backed by a measured source or a labelled **illustrative model with assumptions** must be marked **UNVERIFIED**, **DATA REQUIRED**, or **HUMAN_DECISION_REQUIRED**. The founder draft in `docs/investor/GAMMA_PASTE.md` (including any €150k angel framing) is **UNVERIFIED draft** — not certified fact for this audit pack.
