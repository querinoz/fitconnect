# Phase 1 — Deep audit

Date: 2026-12-08. Branch: `feat/zenith-complete-redesign-2026`. This inventory is the gate for the eight-phase order. It does not authorize a production deploy. Production stays **NO-GO**.

## Order

| Phase | Status after this file |
|---|---|
| 1 Deep audit | Closed by this document |
| 2 Design system | Closed by `docs/design/DESIGN.md` |
| 3 Global UI | Next. Desktop rail and header label already shipped out of order; do not redo them |
| 4 Motion engine | Not started. GSAP, Motion, and Lenis already exist in the web app |
| 5 Feature redesign | Partial, out of order. See the surface table |
| 6 Mobile and Wear OS | Not started |
| 7 Visual QA | Desktop 1440×900 screenshots only |
| 8 Production readiness | Not started |

## Directories

Product code lives in `apps/` (web, desktop, extension), `packages/` (12 workspace packages), `android/` (777 Kotlin files, including `android/wear` with 39 Wear files), and `iosApp/`. Schema and security live in `prisma/` and `supabase/`. Design references live in `design/` and `design-system/`. Docs live in `docs/`.

`packages/zenith-core` is the deterministic performance engine. It is not a licensable shell and it is not renamed here.

Untracked root files that must stay out of commits: `postcss.config.js`, `tailwind.config.js`, `src/`, and the copied trees under `.agents/skills/`.

## Web routes

64 `page.tsx` files under `apps/web/app`.

Authenticated athlete and coach surfaces:

- Feed, map, train, dashboard, ascend, achievements, insights, sessions, profile
- Nutrition, meals, grocery, recipes, recovery, martial arts
- Inbox, notifications, help, settings, appearance, privacy, wearables
- Coaches directory, my coach
- Coach: dashboard, roster, athletes, plan, sessions, inbox, earnings, profile

Marketing, auth, and admin: landing, community, discover, programs, trainer, pricing, sign-in, sign-up, onboarding, investors, methodology, privacy, terms, iOS install, admin analytics, athletes, coach verification, payments. Modal slots exist for pricing, sign-in, sign-up, and trainer.

## Components

380 TypeScript files under `apps/web/components`. Largest groups: dashboard 46, shell 40, loops 38, marketing 21, landing 20, elite-os 18, ui-glass 17, community 16, zenith 16, persona 12, mobile 10, map 9, train 8. Nutrition has 4 experience files. Profile has 3.

## Dependencies that matter

Web runtime already includes Next.js 15, React 19, Tailwind, GSAP, Motion, Lenis, MapLibre, Recharts, Radix, Supabase, Prisma, Stripe, LiveKit, and `@fitconnect/zenith-core`. Three.js, Tweakpane, and postprocessing stay in the isolated toolchain lab. They are not app dependencies.

The lockfile was not rewritten. Node on this machine is not the `.nvmrc` Node 22, so `pnpm update` stays blocked.

## Feature state

| Surface | Data rule | Visual state on this branch |
|---|---|---|
| Feed | No Strava-origin posts | Editorial column. Load failure stays a failure |
| Map | Spots only from the database | Desktop stage fills the shell. Empty spots stay empty |
| Train | Catalog session, no invented HR | Desktop bento. Readiness stays missing when the source is missing |
| Ascend | No invented HRV, sleep, or load | `/ascend` is a two-column intelligence screen. `/dashboard` in local demo still shows the seeded OS |
| Achievements | XP only from a real source | Desktop split. Cloud progression stays unavailable |
| Persona | No implied wearable access | Not remodeled in this pass |
| Marketplace | Real directory only | Wide shell. Empty directory stays empty |
| Profile | Same account, mode switch only | Desktop identity and settings. Coach stays locked until the server entitles it |
| Sessions | No invented live HR | Desktop card. Metrics stay dashes until a live source exists |
| Nutrition | Estimates labelled, logs need confirm | Targets and search side by side. Empty log stays empty |

## Problems that later phases must not reopen

1. Strava activity is owner-only. It never enters feed, ranking, challenge, comparison, public badge, shared map, or a third-party profile. Enforcement belongs in the database, not a new UI flag.
2. Health Connect remains the Android fitness core through `FitnessProvider`.
3. Android athlete navigation stays four destinations plus the Train FAB. No drawer. No fifth phone tab.
4. Web phone bar already shipped as Feed, Map, TRAIN, Ascend, Profile (decision 30). Do not add a sixth tab or a phone drawer.
5. Persistent chrome stays opaque. The desktop rail is the one level-1 glass exception. Blur is not refraction.
6. Inter is the shipped typeface (decision 7 and decision 30). The override file still names Syne. `DESIGN.md` records Inter as the decision. Do not swap fonts in a screen pass.
7. ui-ux-pro-max, queried 2026-12-08 for "fitness coaching dark oled performance", returned Vibrant and Block-based orange `#F97316`, green `#22C55E`, and Barlow. Rejected. Canonical floor is `#070B14` and the accent is `#C8FF00`.
8. Missing biometrics stay missing. Demo content is a later labelled fill, after the remodel.
9. iOS cannot be runtime-verified on this Windows host. Wear OS source exists and has not been visually remodeled.
10. Do not touch `main`, production, Supabase migrations, Stripe, Strava secrets, or deploy workflows.
