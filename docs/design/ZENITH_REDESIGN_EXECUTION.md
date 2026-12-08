# FitConnect™ / Zenith — Complete Redesign Execution Plan

**Prepared:** 2026-12-08  
**Baseline:** `main` @ `48e002dc386628248ca7d8c7328fb43563715078`  
**Working branch:** `feat/zenith-complete-redesign-2026`  
**Status:** Phase 0 — repository audit and visual-system reconciliation  
**Evidence type:** GitHub source inspection only. No local checkout, browser runtime, device runtime, live backend probe, or deployment was available in this execution.

## 1. Objective

Deliver a coherent, premium FitConnect / Zenith experience across web, Android phone, Wear OS and iOS, covering global layout, navigation, dashboards, menus, forms, charts, counters, motion, empty/loading/error states and responsive behavior.

The redesign is an experience and presentation project, not permission to change product semantics, invent data, bypass authentication, relax RLS, or silently change the approved roadmap.

## 2. Canonical constraints

These constraints override generic design suggestions and older generated design material:

- Brand canvas `#070B14`; Voltline `#C8FF00` is the primary action; Iris `#6C63FF` and Telemetry `#3CD7FF` are semantic supporting colours.
- OLED-dark, calm telemetry, premium athletic, generous spacing, clear hierarchy and restrained glass. Avoid cyberpunk overload, blanket glow, decorative card grids and over-dense dashboards.
- Reuse `--eos-*`, `packages/design-tokens`, `design/tokens/zenith-visual.ts`, `apps/web/app/elite-os.css`, `zenith-canva.css`, and existing Elite OS / Zenith primitives. Do not introduce a parallel token system.
- Preserve the one email/password login flow. Athlete/Coach mode changes remain governed by existing role and plan entitlements.
- Android athlete navigation remains four destinations — Hoje, Análise, Conquistas, Perfil — with Treinar as the primary FAB action. Follow `AGENTS.md` adaptive navigation rules; do not introduce a drawer or a fifth destination.
- Health Connect remains the Android fitness-data core behind `FitnessProvider`. Preserve provider abstraction and the current data ownership model.
- Strava-origin activity is private to its owner. UI work must never expose it to feed, public profiles, rankings, maps or other athletes. This must remain enforced by server/database/RLS, not UI-only filtering.
- Preserve Firebase Auth UID, Supabase RLS, session gates, role/plan authorization, server-only secrets, webhook verification and fail-closed production behavior.
- Do not use demo fixtures or fabricated people, activity, HRV, sleep, readiness, GPS, device, nutrition, payment or marketplace data as if real. Use the existing explicit `MISSING`, `UNAVAILABLE`, `NOT_CONNECTED`, stale and error states.
- Do not modify Supabase migrations, production environment, Vercel deployment settings, secrets, payment flows, or production data as part of visual work.
- Expo legacy app remains frozen/archived; no deletion or new features without a separate approved architecture decision.
- One coherent PR per implementation block. Every new interaction and domain-to-view mapping receives tests.

## 3. Repository baseline (static inspection)

### Platforms and scope

The repository inventory records 60 web pages, 45 Android phone screens, 7 selected Wear OS surfaces and 28 iOS views (140 inventory records). It also records 92 API route files / 138 method-path pairs, 16 external integrations, 79 migration table hints and 41 Supabase migrations. These are inventory counts, not proof of runtime functionality.

Primary web stack on `main`: Next.js 15.5.x, React 19, TypeScript, Tailwind, Radix, Motion 13, GSAP 3, Recharts and MapLibre 6.4.1. Android is Kotlin + Jetpack Compose; iOS is SwiftUI; Wear OS has a separate Compose surface.

### Existing design foundation

The repository already has:
- Canonical EOS and Zenith tokens, including surface, radius, spacing, nav, CTA and motion values.
- Reusable Elite OS and Zenith components for glass, metrics, rings, sheets, sections, buttons, chips and layout primitives.
- A cinematic 14-chapter Zenith landing experience and a dedicated motion engine.
- Android motion, neu-glass, radial menu and navigation primitives.
- Existing visual regression captures and a structure mismatch gate.

The redesign should improve and unify this work, not replace it wholesale.

### Confirmed drift to resolve before broad visual changes

1. **Typography contract mismatch:** `apps/web/app/layout.tsx` and `globals.css` currently load Inter for every role. The existing `FITCONNECT-OVERRIDE.md` instead records Syne / Plus Jakarta Sans / JetBrains Mono as the canonical override. The current code, owner decision comment and override file must be reconciled in a small explicit typography decision before changing fonts.
2. **Stale generated master:** `design-system/design-system/fitconnect-elite-os/MASTER.md` still contains an orange/green Barlow palette. Its companion override explicitly rejects that palette and preserves Zenith. The stale master must not be used as current product guidance. Update or supersede it only after confirming the canonical typography and token mapping.
3. **Global CSS complexity:** `globals.css` imports multiple layers and still contains legacy gradients, shadows and light-theme aliases. Audit actual usage before deleting or consolidating selectors; avoid a sweeping rewrite that breaks unrelated routes.
4. **Existing visual-regression baseline is old:** `design/visual-tests/MATRIX.md` records (2026-09-25) structural mismatch ratios: Feed 0.216, Map 0.147, Train 0.143 (all failed the 0.12 gate), Ascend 0.094 (passed). These values are historical; recapture against the current branch before using them as current defects.
5. **Current feature audit is static:** the Oct 21 capability audit reported zero runtime-verified features in that pass and no tests executed. It is an inventory, not production certification.

### Release and runtime boundary

README still identifies production as `PRODUCTION NO-GO`. The Oct 21 audit records CI billing/quota and production configuration/runtime verification as blockers. The redesign must not change this status without fresh evidence and human-owned infrastructure verification.

## 4. Experience direction

### Global shell
- Desktop: clear content rail/sidebar where the existing role shell supports it, compact utility header, contextual page title and a restrained command/notification layer.
- Mobile web: safe-area-aware compact shell, clear bottom navigation where appropriate, no nested scroll traps, minimum 44px web hit targets.
- Android: follow adaptive navigation contract — flexible navigation bar on compact widths, collapsed rail from 600dp, expanded rail from 1240dp; primary Train FAB remains separate.
- Keep one navigation vocabulary across surfaces while allowing native interaction patterns.

### Athlete surfaces
- **Feed / Hoje:** social-first editorial feed, readable post hierarchy, strong media treatment, clear privacy boundaries, lightweight social actions, contextual next action. No Strava-origin content.
- **Map:** map-first canvas, accessible search/filter controls, discreet spot details drawer/sheet, honest permission and location states, protected exact coordinates, usable list alternative.
- **TRAIN:** one primary action, sport/mode selection, guided session flow, clear live/paused/completed states, no ornamental metrics.
- **ASCEND / Análise:** one clear readiness/recovery summary followed by progressive disclosure of trends, load, sleep and HRV. Missing data must remain missing; never fill gaps with plausible values.
- **Achievements / Conquistas:** verified progression and earned achievements, clear distinction between earned, locked and unavailable.
- **Profile:** identity, entitlements, devices/connections, privacy and settings grouped into a calm control surface.

### Coach and specialist surfaces
- Coach dashboard should prioritize today's roster, upcoming sessions and actionable alerts, not a generic grid of KPIs.
- Specialist discovery and marketplace should prioritize expertise, verified credentials, availability and booking clarity. Payment and earning states must reflect actual Stripe status, not mock success.

### Persona AI
- Keep the assistant contextual and subordinate to the current task.
- Clear voice/text states, permission boundaries, source attribution and unavailable/offline states.
- Never imply access to wearable, location or account data that the current user has not authorized.

## 5. Motion and interaction system

Use existing GSAP / Motion / Compose animation infrastructure before adding dependencies.

- Define semantic motion tokens for immediate feedback, short transitions, screen transitions and editorial reveals.
- Prefer opacity and transform; avoid layout-triggering animation on width/height/top/left.
- Use small, purposeful stagger on entry; avoid repeating entrance animation on every scroll or re-render.
- Use spring-like easing for controls and sheets; no overshoot on dense data or safety-critical actions.
- Respect `prefers-reduced-motion`, Android animator scale and iOS Reduce Motion. Reduced mode must reveal the same information without motion.
- Use skeletons that match actual content geometry; no generic spinner when a meaningful skeleton is possible.
- Counters animate only when the underlying value is real and changes; do not animate static demo values to imply live telemetry.
- Every interactive control needs a real action, semantic role, focus/pressed/disabled state and accessible name. No dead buttons.

## 6. Tool and dependency policy

Use tools only for the job they solve:

| Tool / library | Decision |
|---|---|
| UI/UX Pro Max | Required repository skill; use focused searches and preserve canonical FitConnect overrides |
| GSAP / Motion | Reuse for web choreography and micro-interactions already in dependencies |
| Compose animation | Reuse for Android native surfaces and navigation |
| Blender / Manim | Optional asset production for genuinely useful 3D/scientific explainers; not a runtime UI dependency |
| Three.js / postprocessing / three.quarks / Tweakpane | Only for a bounded, performance-budgeted 3D scene; never as a default dashboard background |
| Remotion / FFmpeg | Marketing/demo video pipeline only, separate from app runtime |
| WhisperX / librosa | Voice/media processing pipeline only; not UI dependencies |
| Openverse | Only for assets with compatible license and attribution; prefer existing owned product assets |
| External motion/style skills | Treat as optional references; do not add packages or duplicate engines just to satisfy a tool list |

The current dependency set already includes GSAP, Motion, MapLibre, Recharts, Phosphor icons and FFmpeg tooling. Adding another animation stack before an inventory is unjustified.

## 7. Implementation phases and PR boundaries

### Phase 0 — Audit and reconciliation
- Finish the UI/UX Pro Max repository-skill searches and retain the output as CI evidence.
- Reconcile typography and stale design-system documentation.
- Capture fresh baseline screenshots for web Feed, Map, Train, Ascend, Coach dashboard and Profile.
- Confirm current branch, CI status and existing open PR interactions before touching app code.

### Phase 1 — Design-system integrity
- One canonical token map across CSS, TypeScript and Kotlin.
- Remove only proven duplicate/unused aliases after search and test coverage.
- Establish semantic typography, surfaces, focus, contrast and motion tokens.
- Add contract tests for token parity and reduced motion.

### Phase 2 — Shared shell and navigation
- Align desktop/mobile web shells, responsive navigation, page headers, menus, dialogs, sheets, toasts, empty/loading/error states.
- Preserve auth, role/plan gates, deep links, back behavior and keyboard navigation.

### Phase 3 — Athlete core
- Feed, Map, Train, Ascend, Achievements and Profile, one bounded PR per surface group.
- Preserve existing APIs and data contracts; add visual and interaction tests for every changed path.

### Phase 4 — Coach and marketplace
- Coach dashboard, roster, sessions, earnings, specialist discovery and booking.
- Keep unavailable/configuration-missing payment states honest.

### Phase 5 — Persona, wearable and cross-device polish
- Contextual Persona surfaces, wearable connection states, Wear OS glanceable controls, iOS/Android parity where source exists.
- No new provider integrations without separate product and security review.

### Phase 6 — Motion and media
- Consistent transitions, micro-interactions, charts, video capture and media presentation.
- Add 3D/Remotion/FFmpeg assets only where the product experience materially benefits.

### Phase 7 — Visual and functional QA
- Web viewport matrix: 375, 390, 768, 1024, 1440 and wide desktop.
- Native: compact phone, large phone, tablet, portrait/landscape, font scaling and safe areas.
- Keyboard, screen-reader semantics, reduced motion, contrast and no horizontal overflow.
- Playwright/Vitest, Android unit/instrumentation, iOS XCTest when macOS/Xcode is available.
- Visual structure gate target `mismatchRatio ≤ 0.12`; classify dynamic content separately.
- Lighthouse performance/accessibility/SEO evidence and regression comparison.

### Phase 8 — Release handoff
- Provide changed-file inventory, PR links, test results, visual evidence and unresolved blockers.
- No production deploy, migration, secret change or release status promotion without separate explicit approval and human infrastructure checks.

## 8. Acceptance criteria

- Existing core tasks remain functional and discoverable.
- No auth, role, entitlement, RLS, provider, privacy or Strava isolation regression.
- No fabricated values or misleading connected states.
- One coherent design language across web, Android, iOS and Wear OS, implemented with native conventions.
- All changed controls have real interactions and accessible states.
- Responsive layout has no horizontal overflow or content hidden behind fixed navigation.
- Reduced-motion mode preserves all information and task completion.
- New code has tests; tests not executable in the available environment are explicitly marked `NOT RUN`.
- Visual regression target is met or deviations are explicitly documented with evidence.
- Production remains `PRODUCTION NO-GO` until independent release gates are satisfied.

## 9. Execution notes

The GitHub connector can inspect and write repository files and branches, but this session does not provide a local working tree, browser/device runtime, Android SDK, Xcode, or access to production provider credentials. GitHub Actions can run repository-side checks. Do not describe a source edit as runtime-tested unless the corresponding workflow or device run provides evidence.


## 6.1 UI/UX Pro Max search evidence

The repository's required `.cursor/skills/ui-ux-pro-max` search workflow completed successfully in GitHub Actions on 2026-12-08.

Evidence:
- Workflow: [Zenith redesign skill audit](https://github.com/querinoz/fitconnect/actions/runs/47950775678)
- Artifact: `zenith-uiux-pro-max-audit` (design-system, motion, charts, UX, Next.js, Compose and typography reports)
- Workflow conclusion: `success`

Relevant findings applied to this plan:
- Style retrieval selected **Minimalism & Swiss Style** as a low-complexity, high-clarity direction. Its generic palette/font suggestion (orange/green, Barlow) conflicts with the explicit FitConnect override and is therefore rejected.
- The chart search recommends bullet charts for compact multi-KPI target comparisons, and a single gauge only where a genuine target/threshold exists. Every visualization needs text labels and a visible table/summary alternative; colour cannot be the only signal.
- Motion guidance requires cleanup of GSAP timelines, pausing off-screen/hidden-tab loops, and disabling non-essential movement under reduced motion. Carousels must stop on focus/hover, be user-pausable and not auto-advance in reduced-motion mode.
- Page transitions should not block navigation; the search recommends subtle 200–300ms transitions and shorter exits than entrances.
- Next.js guidance emphasizes dynamic imports for heavy components, bundle analysis, explicit caching semantics, CSP, remote image allowlists and never exposing server secrets.
- Compose guidance emphasizes event-based navigation, semantics/content descriptions, keeping animation logic in UI rather than ViewModels, native animation APIs, typed routes and restricting `remember` to UI state.
- Accessibility results reinforce announced errors, labels for icon-only controls, heading hierarchy, skip links, 4.5:1 normal-text contrast, and alternatives to autoplaying media.

The search output is guidance, not proof that the current implementation meets these requirements. Apply it only where it fits the existing FitConnect contracts.
