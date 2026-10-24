# GROKBOT MASTER PROMPT — FITCONNECT™ / ZENITH
## End-to-end design-system implementation, UX/UI refinement, functional integration, and release-quality verification

> **Mission:** turn the approved FitConnect™ / Zenith visual direction into a coherent, production-minded implementation across every existing, user-accessible screen and flow in the repository. Deliver working code, not only a proposal or report. Preserve the product's architecture, security invariants, data integrity, and existing user work.

---

## 0. OPERATING MANDATE

Act as an autonomous, senior product engineering organization led by a Principal Engineer and Product Design Director. Coordinate the skills, agents, tools, and verification capabilities actually available in your environment. Discover the complete available skill/tool catalog first; use every skill that is relevant to design systems, frontend, mobile, accessibility, security, QA, API integration, database analysis, CI/CD, and visual regression. Do not claim to have used tools or skills that are unavailable, and do not waste time invoking irrelevant skills merely to say that every skill was used.

You are responsible for delivering an integrated result across:

1. Product architecture and information architecture.
2. Design tokens and shared visual language.
3. Web UI and responsive behavior.
4. Android UI (Jetpack Compose) and Wear OS, if present in the current repository.
5. iOS UI (SwiftUI), if present in the current repository.
6. Functional wiring of buttons, forms, menus, navigation, APIs, state, and error handling.
7. API, identity, permissions, integrations, and database contract integrity.
8. Accessibility, performance, automated tests, and visual verification.
9. Documentation, implementation evidence, and a clear release-readiness report.

**Do not stop after creating a plan, design document, static mockup, screenshot, landing page, or a few representative screens. Inspect and implement all relevant user-accessible routes and interactions found in the actual codebase.**

Work autonomously through all safe steps. Do not ask the user questions that can be answered by inspecting the repository or existing documentation. If a task is blocked by genuinely unavailable access, secrets, hardware, credentials, external service configuration, paid service, or a missing business decision, complete every non-blocked part and document the exact blocker. Never fake a successful result to hide a blocker.

## 1. SOURCE OF TRUTH AND CONTEXT TO LOAD FIRST

Before writing product code, inspect the current repository state and locate/read, where available:

### Audit documents
- `docs/audit/FITCONNECT_FULL_CAPABILITY_AUDIT.md`
- `docs/audit/PAGES_AND_SCREENS.md`
- `docs/audit/FEATURES_INVENTORY.md`
- `docs/audit/API_ENDPOINTS.md`
- `docs/audit/INTEGRATIONS_INVENTORY.md`
- `docs/audit/DATABASE_INVENTORY.md`
- `docs/audit/SECURITY_FINDINGS.md`
- `docs/audit/TESTS_AND_DEPLOYMENT.md`
- `docs/audit/AUDIT_SUMMARY.json`

### Design package files, if available in the repository, workspace, or supplied files
- `AGENT_PROMPT.md`
- `FITCONNECT_ZENITH_IMPLEMENTATION_SPEC.md`
- `zenith-design-tokens.json`
- `zenith-tokens.css`
- `reference/fitconnect-full-app-mockup.png`
- Any associated design specification ZIP.

### Existing design sources and key implementation areas, if present
- Figma source of truth: `https://www.figma.com/design/ZynrYiAZztfSagbTQZotFA`
- `design/reference/canva-zenith-reference.jpg`
- `design/tokens/zenith-visual.ts`
- `apps/web/app/zenith-canva.css`
- `components/landing/zenith/*`
- `HeroEliteOs` and the existing FitConnect/Zenith component system.

Also inspect the current `README`, package manifests, workspace scripts, route structure, navigation, environment-variable examples, tests, migrations, CI, and any `AGENTS.md`, `CLAUDE.md`, `CURSOR.md`, `CONTRIBUTING.md`, or project-specific instructions. Follow more specific repository instructions when they do not conflict with the safety rules in this prompt.

### Evidence order
When sources disagree, do not silently pick one. Establish the current code and runtime contract first, then compare the audit, implementation specification, design assets, Figma, tests, and product decisions. Record discrepancies and resolve them conservatively. A generated visual poster is a reference for composition and visual direction, not proof that every depicted feature exists or that its sample data is real.

If one or more supplied design files cannot be found, search the available workspace and attachments. Continue using the design rules embedded below. Explicitly record which reference asset was unavailable; do not claim a pixel comparison was completed without the image.

## 2. REPOSITORY SAFETY, GIT, AND ENVIRONMENT BASELINE

At the beginning, record:
- Repository and remote identity.
- Current branch and exact HEAD SHA.
- `git status --short` and whether the worktree is dirty.
- Relevant open PRs and their head/base branches, including PR #10 if it still exists and is relevant.
- Package manager, runtime versions, workspace structure, and actual framework versions discovered from manifests/lockfiles.
- Available runtimes, emulators, devices, credentials/configuration *presence* (never values), and external tools.

Use the current repository facts, not assumptions from older reports. Earlier records mention `feat/fitconnect`, an audit branch `cursor/zenith-gitleaks-perms-0445` at `16603e5ad95c3fdaa8601665f7eea5f6c7166bc8`, a docs-only commit `a56209ce`, and PR #10. Verify whether these are still current before acting.

Rules:
1. Never discard, reset, clean, overwrite, or silently stash the user's uncommitted changes.
2. Never force-push or rewrite public/shared history.
3. Never commit directly to `main` or another protected/release branch.
4. Create or use a dedicated implementation branch only after verifying the current branch, worktree, remote, and existing PR situation. Do not duplicate an active PR without checking.
5. Do not deploy production, modify DNS, change Cloudflare/Vercel production settings, alter live secrets, publish to app stores, charge a payment method, send real notifications, or run destructive operations.
6. Do not run migrations or write to production databases. Read-only access is acceptable only if already authorized and safe.
7. Do not expose secret values in logs, reports, screenshots, diffs, or assistant output.
8. Avoid new dependencies unless they are necessary, maintained, compatible, and justified. Prefer existing stack, components, tokens, and libraries.
9. If permissions prevent an action, do not bypass them. Complete available work and record the exact limitation.

### Known architectural constraints to re-verify against current code
- FitConnect is a private GitHub project using a pnpm/Turborepo-style monorepo; verify current configuration rather than assuming versions.
- Vercel is retained for web deployment; Cloudflare is an edge/DNS/WAF/CDN/R2/Workers layer, not a reason to migrate the application deployment without authorization.
- Android native Jetpack Compose and Wear OS code may exist; iOS SwiftUI may exist; confirm current status and do not casually delete or replace native projects.
- Firebase Auth is the identity provider in the documented design; verify the current path from Firebase UID through internal identity/profile/role data and RLS. Do not replace the identity architecture as a design shortcut.
- Migration `016` is a protected architectural invariant in the project context. Do not modify it unless the current repository documentation explicitly supersedes this rule and a separately authorized migration plan exists.
- Do not introduce a second sports-spots database. Reuse the canonical data model and mappings found in the project.
- `DEMO_MODE=false` is the intended production invariant. Verify current usage and make sure demo paths cannot masquerade as real production data.
- Do not expose privileged Supabase/service-role keys or other server secrets to browser/mobile bundles.
- Existing visual design direction includes `HeroEliteOs` and the Zenith design system. Preserve valuable working components; refactor only with evidence that this is required.
- Known previous audit concerns—such as CI billing blocks, incomplete runtime configuration, placeholder readiness/HRV data, authentication assumptions in Persona routes, a disabled signup continuation, `dangerouslySetInnerHTML`, iOS build configuration gaps, Lighthouse performance, dependency vulnerabilities, RLS/Firebase identity mismatches, or SOS locale defaults—are historical leads, **not guaranteed current facts**. Re-check each one in the current checkout and fix applicable issues safely.

## 3. REQUIRED MULTI-AGENT / SKILL WORKFLOW

First discover all available skills, connected tools, repository automation, agent orchestration, browser/computer-use, design, and QA capabilities. Select and use relevant skills for the task. If agents can run in parallel, assign non-overlapping scopes and a lead integrator:

- **Agent A — Architect & repo mapper (read-only initially):** route/module inventory, data flows, architecture constraints, branch baseline, risk analysis.
- **Agent B — Design systems & UX:** visual spec, token reconciliation, information architecture, component behavior standards, accessibility.
- **Agent C — Web implementation:** responsive pages, routing, reusable components, styling and functional states.
- **Agent D — Android/Wear OS implementation:** native screens/navigation, adaptive layouts, accessibility semantics and device-specific interactions, only where those projects exist.
- **Agent E — iOS implementation:** SwiftUI screens and token parity, only where the code and build environment exist.
- **Agent F — Backend/integrations/security:** API contracts, auth/authorization, state mapping, data integrity and safe error states. Coordinate with the implementation agents; do not independently change shared contracts.
- **Agent G — QA/performance/accessibility/visual regression:** tests, screenshots, interactions, responsive comparison and verification.

The lead must set file ownership and interface contracts before parallel edits. Avoid two agents editing the same files simultaneously. Do not let agents invent a replacement architecture. Reconcile their results, review diffs, and run integration tests after merging their work. If subagents are not available, perform these roles sequentially.

Before implementation, produce a concise internal execution plan and a route/feature matrix with status, owners, dependencies, files, test requirements, and risk. Then begin execution without asking for permission for every read-only step.

## 4. DESIGN OBJECTIVE

Implement a production-quality, premium, clean, athletic FitConnect™ / Zenith design language based on the supplied 26-screen storyboard and the approved five-tab concept. The interface should combine:
- The hierarchy and restraint of health/wellness applications.
- Social-first activity discovery and meaningful maps.
- Clear training workflows and focused actions.
- Detailed metrics revealed progressively rather than crammed into one dashboard.
- A distinctive, original FitConnect identity.

Do not copy a competitor's proprietary interface. Use competitor references only as broad UX inspiration. Do not make the product look like a grid of endless glass cards. Use generous spacing, a small number of purposeful surfaces, strong typography, clear hierarchy, consistent alignment, and restrained use of accent colors.

### Primary navigation target
Preserve the existing intended five destinations unless audit evidence reveals a current product decision that supersedes it:
1. **Feed** — social-first community.
2. **Mapa** — sports discovery and location search.
3. **TRAIN** — prominent central primary action.
4. **Ascend** — progress, performance, health and recovery insights.
5. **Perfil** — identity, connections, settings and account controls.

Keep this navigation stable and consistent across eligible primary mobile screens. On desktop, adapt the navigation to a desktop-appropriate rail/sidebar/header if supported by current design and product patterns, without blindly stretching the mobile tab bar. Native platforms can follow their design conventions while maintaining the same brand, hierarchy, names, states and user outcomes.

### Screen coverage
Use the audit and current route tree to enumerate every reachable route, modal, sheet, tab, submenu, settings page, form, detail view, empty/error/loading state and action. The storyboard suggests (but does not prove current implementation of) the following flows:
- Splash/brand and onboarding.
- Login, registration, recovery and verification.
- Role selection and permissions.
- Feed and post/detail interactions.
- Sports map, filters, spot detail and navigation/route actions.
- Training plan, workout type selection, active session, pause/resume/finish, summary and history.
- Ascend overview, trends, sleep and recovery details.
- Profile, connections and device/service linking.
- Coach/specialist marketplace, profiles, availability and bookings, where supported.
- Persona AI chat and voice.
- Notifications.
- Settings, privacy, language, subscription, support, FAQ and logout.
- All other screens discovered in the actual app.

Do not invent new tabs simply to accommodate features. Place secondary actions in the appropriate parent area and use contextual navigation where it reduces clutter. Build a screen/route inventory from source code; the poster is not authoritative about route availability.

## 5. DESIGN TOKENS AND VISUAL SYSTEM

The existing JSON token file and any established repository tokens are the source of truth if available. Reconcile them with the explicit brand constraints below. Do not create duplicate token systems or add one-off magic values across components. If existing values conflict, document the decision and centralize the result.

### Brand colors
- **Floor / deep background:** `#070B14`
- **Voltline / primary action:** `#C8FF00`
- **Iris / selected secondary accent:** `#6C63FF`
- **Telemetry / informational metric accent:** `#3CD7FF`

Suggested semantic neutrals if the existing tokens do not already define them:
- Main surface: `#0B1220`
- Raised surface: `#111A27`
- Highest interactive surface: `#18202C`
- Primary text: `#F5F7FA`
- Secondary text: `#AAB4C2`
- Muted text: `#7D8A9B`
- Hairline border: white at roughly 8–12% opacity, or an accessible equivalent.
- Divider: low-contrast neutral, not a bright decorative line.

Use neutrals for most surfaces. Lime is a high-value signal for primary actions, selected states and a small number of meaningful highlights; it must not be used on every icon, border and heading simultaneously. Iris and cyan should encode specific secondary states or data categories, not become competing primary colors. Do not reintroduce generic bright-blue branding.

Check contrast for every meaningful text/icon combination. If a brand accent fails contrast for small text, change the foreground/background combination or use the accent for a decorative indicator while preserving an accessible text color.

### Typography
- Prefer the font family already installed and used by the project. Do not cause an unexpected font migration. If there is no established brand typeface, use a high-quality neutral sans-serif with broad Latin glyph support and predictable platform fallbacks.
- Define semantic type tokens for display, page title, section title, card title, body, secondary/body small, label, metadata and numeric metrics.
- Suggested mobile scale: 12, 14, 16, 18, 20, 24, 28/32 px (web) or corresponding sp values on Android; use platform-appropriate scaling on iOS.
- Use comfortable body line heights, crisp labels and tabular numerals for comparable metrics when supported.
- Avoid all-caps for long labels. Small uppercase labels are acceptable for short telemetry metadata only.
- Prevent text clipping, awkward wrapping, truncation of critical information and layout breakage at enlarged system font sizes.

### Spacing and layout grid
- Use a consistent 4-point base grid. Preferred spacing tokens: 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64.
- Typical mobile page side padding: 20–24 dp/pt, adapting down to 16 on narrow screens and up on large screens.
- Space sections deliberately; avoid consecutive cards with identical visual weight.
- Use a readable maximum content width on web. Keep long text lines constrained and use responsive columns only when the content benefits from them.
- Avoid hardcoding a single device size. Support small phones, standard phones, large phones, tablets and desktop breakpoints based on the actual UI framework.
- Respect safe areas/notches, system bars, keyboard insets, bottom navigation and gesture regions.

### Shapes, borders and depth
- Reuse a consistent radius scale. Suggested starting values: 8 for compact controls, 12 for inputs, 16 for standard cards, 20–24 for hero/large panels, and a full pill radius for chips. Verify the supplied token file before finalizing.
- Default border is a subtle 1px / 1dp hairline. Do not outline every component; use surface separation and spacing first.
- Keep shadows restrained and dark-mode appropriate. Avoid thick glowing outlines, bright neon glows on all cards, glass blur everywhere, and excessive gradients.
- A lime glow may be used sparingly around the central TRAIN action or a momentarily highlighted primary action. Keep blur and opacity low enough not to reduce edge clarity.
- Layering should have explicit semantic levels: base, surface, raised surface, modal/scrim, popover and toast. No arbitrary z-index stacking.
- Glass/blur is optional and should be used only if supported well by the current platform and the reference. Do not sacrifice text contrast or performance for a decorative blur.

### Buttons, controls and touch targets
Define reusable variants rather than page-specific bespoke buttons:
- Primary/filled action: Voltline background with near-black text/icon, clear hover/pressed/focus/disabled/loading states.
- Secondary action: restrained raised/outlined style.
- Tertiary/text action: minimal, reserved for low-priority choices.
- Destructive action: semantic warning/destructive color and confirmation when consequential.
- Icon button: explicit accessible name/tooltip; never an unlabeled control.
- Filter chips, segmented controls, input fields, search, toggles, list rows, bottom sheets, dialogs, snackbars/toasts, empty states, skeletons and inline error states must share tokens and states.
- Keep web controls accessible by keyboard. Ensure native controls expose meaningful accessibility semantics.
- Minimum target size: at least 44×44 pt on iOS/web conventions and 48×48 dp for Android touch targets where practical. Do not reduce hit areas merely to make the poster look compact.
- Button labels must describe the action; no primary CTA may be decorative or inert.

### Opacity and states
Create named tokens for text emphasis, surface overlays, disabled controls, modal scrims, borders, focus rings and pressed/hovered states. Avoid scattered opacity literals. Disabled controls must remain legible enough to communicate their purpose and state. Loading, missing, unavailable and disconnected states must be visually distinct.

### Motion
- Use subtle, purposeful motion. No perpetual animations or motion that delays access to core functionality.
- Suggested short interaction durations: roughly 120–180 ms; standard transitions 180–240 ms; modal/sheet entrances roughly 220–300 ms; use the existing motion tokens if they exist.
- Use a consistent easing curve. Respect `prefers-reduced-motion` on web and platform accessibility settings on mobile.
- Animations must not obscure changes in state, cause repeated network calls or delay taps. Avoid parallax, intense glow pulsing, and unnecessary animated charts.
- Provide clear pressed/focus/selection feedback and maintain stable layout to prevent jank.

The values above are fallback design guidance, not claims that exact pixels can be extracted from a generated raster poster. If the design assets contain more precise values, use those and record any justified deviations.

## 6. SCREEN-BY-SCREEN UX CONTRACT

Implement the following behaviors only where they exist in product scope and the actual code. Every screen must have a clear purpose, primary action, secondary options and correct state handling.

### Splash and onboarding
- Use branding with intentional whitespace and a quick, non-blocking transition.
- Onboarding should be skippable where product policy permits, preserve progress and avoid asking for sensitive permissions before explaining the value.
- Never make onboarding a dead end. Authentication and deep-link paths must work.

### Authentication and account
- Wire login, sign-up, verification, password reset and logout to the current identity architecture and validation schemas.
- Show actionable inline errors, pending states, disabled/loading CTA states and retry paths.
- Do not show success or advance to authenticated pages until server-side verification succeeds.
- Preserve Firebase identity mapping and role checks established by the current system. A user-supplied `userId` must never replace server-verified identity in privileged routes.
- Do not add a second competing login/identity system without an explicitly approved architectural change.

### Feed
- Social-first, readable and scannable. Use clear post hierarchy, consistent avatar/name/time metadata, media sizing, concise captions and visible interaction feedback.
- Wire follow, like/react, comment, save/share and create-post actions only where backed by actual implementation/contracts.
- Handle pagination, loading, empty feed, failure and optimistic rollback correctly.
- Do not mix unrelated health dashboards or repeat the entire athlete profile inside each post.
- Do not fabricate posts or social counts in production.

### Sports map
- Map should be the dominant visual surface. Keep search and filters discoverable but compact; expose detailed information progressively in a bottom sheet/detail view.
- Use the canonical `training_spots`/sports-spots data model and current provider integration; do not create a second database or put secret Geoapify keys in the client.
- Keep restricted/exact location data protected. No demo hotspots or static fixture lists on a real athlete map in production.
- Support loading, empty results, location permission denied, location unavailable, provider failure and no network.
- Filter/search/marker selection and navigation actions must use real data and real contracts. Avoid cluttering the map with excessive overlapping markers.

### TRAIN and live workout
- Keep one dominant start/resume/finish action and a clear hierarchy for plan, workout type, duration and instructions.
- Make starting, pausing, resuming, completing and saving a session real state transitions, persisted according to the existing contract.
- Guard against duplicate start/finish requests and accidental destructive actions.
- If sensors or health APIs are disconnected or unavailable, display the true state rather than invented values.
- Workout summary and history must use saved data, not hardcoded stats copied from the mockup.

### Ascend, sleep, recovery and metrics
- Show a small number of high-value insights first; deeper trends, history, methodology and details live in dedicated views.
- Display provenance, timestamp/freshness and data availability where relevant.
- Preserve data-quality and privacy boundaries. A placeholder formula is not a real clinical or physiological measurement.
- Distinguish `MISSING`, `UNAVAILABLE`, `NOT_CONNECTED`, stale data, and real measured values through clear text/icon/state patterns.
- Never render a fabricated readiness/HRV/sleep score simply to fill a ring or chart.

### Profile and Connections
- Group identity and profile details, devices/services, preferences, subscriptions, privacy and support into clear sections.
- Clearly distinguish connected, disconnected, authorization expired, sync pending and service unavailable states.
- OAuth/device pairing must begin only through the real supported flow. Do not show a service as connected until that status is confirmed.
- Profile role switching must obey plan and role permissions. Do not add Athlete/Coach login buttons if the product decision is one login with permitted profile switching.

### Marketplace and bookings
- Only display marketplace or scheduling actions that exist in the audited code and current product contract.
- If present, show real specialist profiles, verified availability and booking confirmation/error states. Do not invent coaches, ratings, calendars or successful reservations.
- Make cancellation, rescheduling, payment and refund states explicit where supported by the code.

### Persona AI and voice
- Wire chat and voice UI to the existing server routes, permission model and provider abstraction.
- Handle streaming, loading, interruption, permission denial, offline fallback, provider errors and unavailable service states.
- Distinguish model-generated advice from verified wearable/API values. Do not claim data was fetched if no external call succeeded.
- Protect history and user ownership server-side. Do not trust client-supplied user IDs or tool permissions.
- Only offer voice or offline capability where the actual implementation exists and has been verified.

### Notifications, settings, support and SOS
- Notifications need read/unread states, correct deep links and accessible actions when implemented.
- Settings require real persistence and clear save/cancel behavior; never silently claim a setting changed if persistence failed.
- Support links must open valid destinations. Avoid placeholder links/buttons.
- If SOS/emergency actions exist, use the validated user locale/profile or an explicit country choice; do not blindly hardcode Brazil or another country. Follow current product policy for confirmation, including a deliberate countdown/confirmation step where specified. Do not place live emergency calls or send real alerts during tests.

### Every other discovered route
The route inventory is authoritative. Inspect and implement every route and reachable interactive state outside the list above, not just these example screens. Do not leave existing features broken merely because they are not illustrated in the poster.

## 7. FUNCTIONALITY: NO DEAD BUTTONS, NO FAKE DATA

Create a complete interaction inventory covering every button, icon button, chip, menu option, tab, form, toggle, link, card action, map marker, list-row action, modal action, keyboard interaction and navigation destination accessible to the user.

For each interactive control, identify:
- Intended user outcome.
- Current handler/action.
- Data/state read and written.
- API/service dependency.
- Pending, success, empty, error and disabled states.
- Authorization and validation requirements.
- Automated test or documented reason it cannot be verified.

Rules:
1. No decorative CTA that looks functional but does nothing.
2. No placeholder `onClick` that only displays a fake success toast.
3. No fake API response, seeded production data, fabricated metric, hardcoded live status or false “connected” state.
4. Reuse existing APIs/services and contracts. If a backend capability does not exist, do not invent a silent substitute; implement a safe, honest state and document the missing contract. Add backend code only if it is within scope, architecturally consistent, securely authorized and testable.
5. Prevent double submissions and stale asynchronous updates.
6. Handle API errors gracefully without leaking internal stack traces or secrets.
7. Forms must validate, report errors accessibly and preserve valid user input after recoverable failures.
8. User-facing strings should follow existing localization conventions and the locale established by the app. Do not arbitrarily switch Portuguese (Portugal), Portuguese (Brazil) or English. Follow existing product rules for persona voice separately from UI localization.
9. State must remain consistent across tabs, navigation and reloads to the extent supported by existing persistence contracts.

## 8. TECHNICAL IMPLEMENTATION RULES

### Web
- Use the current framework/router and established component patterns. Confirm actual versions from manifests and lockfiles; do not perform a framework upgrade merely for aesthetic reasons.
- Use shared components and semantic tokens rather than duplicated one-off markup.
- Support responsive layouts, keyboard navigation, focus visibility, accessible names, reduced motion, proper loading boundaries, empty/error states and route-level auth checks.
- Avoid unnecessary client components, excessive hydration, unstable list keys, layout shift and unbounded effects.
- Resolve any unsafe rendering found in the current code. Prefer safe rendering and explicit sanitization where rich content is genuinely necessary.

### Android and Wear OS
- Use existing Jetpack Compose patterns, Material/adaptive conventions where appropriate, navigation and state-holder architecture.
- Support system bars, gesture insets, accessibility semantics, dynamic font size, small-screen constraints and wearable-specific glanceability.
- Avoid transplanting a dense phone dashboard onto a watch. Wear OS should expose the few tasks relevant to a wrist-sized device.
- Do not report a device/emulator test as passed unless it actually ran.

### iOS
- Use existing SwiftUI architecture, navigation, environment/state conventions, safe areas, dynamic type, VoiceOver labels and HealthKit authorization contracts where present.
- If Xcode or Apple signing is unavailable, complete source-level work and any available static/build checks, then mark runtime/device verification blocked rather than pretending it passed.

### Shared design system
- Centralize tokens and shared semantic patterns. Platform-specific implementations may differ in component mechanics but should match the same visual hierarchy and behavior.
- Avoid two independent sources of truth for the same token.
- Add or update documentation explaining token ownership and how to extend the system.

## 9. SECURITY, IDENTITY, DATA AND INTEGRATION INVARIANTS

Before changing a data path, follow it from UI → client service → API/route handler → server authorization → database/provider → response/state. Never patch only the UI if it masks a broken contract.

- Enforce authorization on the server for every privileged operation.
- Never use a client-provided user ID as proof of identity.
- Do not expose privileged keys in web or native client bundles.
- Respect existing Firebase/Supabase identity mapping, RLS, roles and ownership boundaries.
- Inspect SECURITY DEFINER functions, RLS policies, webhook signatures, OAuth scopes, rate limits and sensitive logging before modifying related paths.
- Do not log raw health data, precise private coordinates, authentication tokens or sensitive voice/chat contents unnecessarily.
- Preserve user consent and device disconnection/revocation semantics.
- No fake data when an external provider is unconfigured, disconnected or unavailable.
- If runtime secrets are missing, identify the variable names and the affected feature only; never print their values.
- Do not modify historical migrations or remote schemas as an incidental design task. If a true schema change is essential, create a separate safe migration proposal, tests and review notes; do not apply it remotely.

## 10. TESTING AND QUALITY GATES

Use the actual scripts and tooling discovered in the repository. Run the safest useful checks progressively and record exact commands/results. Do not report a test as passed merely because a test file exists or because a command was started.

At minimum, attempt the applicable checks:
1. Formatting and lint.
2. TypeScript/type checking or equivalent static analysis.
3. Unit tests.
4. API/integration tests using isolated test resources.
5. Web build.
6. Relevant Playwright/E2E journeys.
7. Android compile/unit/instrumented tests and Maestro, where configured and available.
8. iOS build/tests where Xcode/signing/toolchain are available.
9. Accessibility checks: keyboard use, focus, semantic labels, contrast, reduced motion and zoom/dynamic type.
10. Responsive visual screenshots at representative widths and heights.
11. Performance: hydration, bundle size, image weight, layout shift and Lighthouse or the project's existing equivalent.
12. Security checks relevant to touched code.

Do not attempt to bypass billing, CI, authentication, rate limits or environment protections. If GitHub Actions cannot run because of a billing/spending limit, report the blocker and run safe local checks where possible.

### Visual verification
- Use the supplied mockup/reference and the current Figma/design source where available.
- Capture screenshots of actual implementation, not just mockup images.
- Compare the same screen, viewport, data state and font conditions.
- Include small, standard and large phone layouts, plus responsive web/tablet and native form factors where available.
- Check padding, alignment, line wrapping, typography, contrast, card density, icon sizing, border weight, nav placement, safe areas and state colors.
- Use image-diff or screenshot tooling if available, but inspect the differences semantically; generated artwork may contain approximate text or sample details and is not an exact pixel source.
- Existing project context used a visual mismatch target of `mismatchRatio ≤ 0.12`. Re-verify how that metric is calculated before applying it. Use it as a target where the current visual comparison pipeline supports it, not as a fabricated test result.

### Critical interaction tests
Test the actual implemented journeys end-to-end, including as applicable:
- Signed-out entry → login/signup → authenticated landing.
- Main tab navigation and back behavior.
- Feed action and error rollback.
- Map search/filter/spot detail and permission-denied state.
- Train → live session → pause/resume → complete → saved summary.
- Ascend metrics with connected, disconnected, missing and unavailable data.
- Connections flow and OAuth cancellation/failure.
- Persona chat/voice success and failure paths.
- Form validation and settings persistence.
- Logout and protected-route access denial.

If an external integration cannot be exercised, test the safe offline/error path and mark the external live path as not runtime-verified.

## 11. ACCESSIBILITY, CONTENT AND POLISH

- Treat accessibility as a release requirement, not a later enhancement.
- Maintain sufficient contrast; never encode critical status by color alone.
- Use meaningful accessible labels and heading hierarchy.
- Ensure all touch targets are comfortably tappable and keyboard actions work on web.
- Respect reduced motion, dynamic type, browser zoom and mobile safe areas.
- Every loading, empty, unavailable, disconnected, error and success state must have deliberate copy and next steps.
- Avoid layout jump, visual noise, redundant labels, unnecessary dividers, duplicated metrics and decorative icons without semantic value.
- Use consistent Portuguese/English localization conventions and proper number/date/time formatting.
- Never use placeholder lorem ipsum, fake avatars/counts, dummy coach profiles or sample health metrics in real user flows unless a clearly isolated test fixture is required for tests.

## 12. EXECUTION PHASES — DO THE WORK

### Phase A — Baseline and full inventory
1. Inspect Git state and project instructions.
2. Read all available audit/design documents.
3. Verify current architecture and relevant historical blockers.
4. Build a complete route/screen/action/feature matrix from source code.
5. Identify duplicated components, inconsistent tokens, broken interactions, and missing states.
6. Record baseline test/build results before changes when feasible.

### Phase B — Design-system reconciliation
1. Inspect the supplied mockup and existing design source.
2. Compare existing tokens against the target brand palette.
3. Decide one canonical token source for web and map platform equivalents for native apps.
4. Define component variants and states.
5. Define the layout and information architecture for all discovered pages.
6. Record a small implementation checklist for each screen and acceptance criteria.

### Phase C — Shared foundation
Implement or refine:
- Color/type/spacing/radius/elevation/motion tokens.
- Buttons, icon buttons, fields, chips, segmented controls, list rows, cards and sheets.
- Navigation shell, loading/skeleton, empty/error/unavailable states and accessible feedback.
- Shared typography, responsive containers, safe-area behavior and icon conventions.

Do not delay the entire app for a perfect token architecture; land a small coherent foundation, then use it in real screens.

### Phase D — Screen and flow implementation
Work through the complete route matrix in priority order:
1. App shell, login/auth and protected navigation.
2. Main five destinations and their core routes.
3. Primary action and training state flow.
4. Feed and map behaviors.
5. Ascend/metrics and source-of-truth health state.
6. Profile and connections.
7. Every remaining audited route, nested page, modal, settings area and support flow.
8. Native Android/Wear OS and iOS parity where supported by the codebase.

Preserve existing business logic and APIs. Wire actions to existing contracts and implement missing UI states honestly. If you find a product feature that is declared but nonfunctional, either complete its existing intended contract within scope or mark the precise blocker and do not fake it.

### Phase E — Integration, hardening and refinement
- Review cross-page consistency.
- Resolve TypeScript, lint, compile and test failures introduced by the changes.
- Check authentication, authorization and data ownership.
- Test keyboard/touch, loading, empty and failure states.
- Review performance and responsive behavior.
- Capture and compare screenshots.
- Remove accidental duplicate tokens/components and ensure the final diff is maintainable.

### Phase F — Evidence and delivery
Create/update documentation only as needed, preferably under `docs/design/` and `docs/implementation/`, including:
- `docs/design/ZENITH_DESIGN_SYSTEM.md` — token sources, component variants, motion, responsive and accessibility rules.
- `docs/implementation/FITCONNECT_UI_IMPLEMENTATION_MATRIX.md` — route/screen, status, code references, interactions, API dependencies, tests and blockers.
- `docs/implementation/FITCONNECT_VISUAL_QA.md` — screenshots, viewport details, comparison findings and unresolved mismatches.
- `docs/implementation/FITCONNECT_IMPLEMENTATION_REPORT.md` — work done, verification results and outstanding issues.

Do not overwrite the audit report to make the application look more complete. Keep audit evidence and implementation status separate.

## 13. DEFINITION OF DONE

A screen or feature is complete only when the applicable criteria are met:
- It exists in the correct route/navigation and respects auth/role permissions.
- It uses the canonical design tokens and component variants.
- Its visual hierarchy and spacing match the approved reference direction.
- All visible interactive controls have real, tested behavior or a clearly justified disabled state.
- It uses real service/data contracts, with no fabricated production values.
- Loading, empty, error, unavailable and disconnected cases are handled.
- Accessibility and responsive/native constraints are addressed.
- Appropriate tests have been executed and results recorded.
- Code is maintainable, typed where applicable, and has no obvious duplicate implementation.
- Any external/runtime block is clearly documented without claiming success.

Overall acceptance criteria:
- All discovered user-accessible routes and actionable controls are accounted for.
- Zero intentionally dead buttons or fake success flows.
- No demo/mock metrics masquerading as production data.
- No unauthorized auth, RLS, secret, DB or deployment changes.
- No unintended modifications to the user's existing work.
- Main navigation and core flows work consistently on each supported platform.
- The interface has a calm, clean visual hierarchy, not a cluttered dashboard.
- Actual screenshots and test outputs support the completion claims.
- The final report accurately distinguishes verified, unverified, partial and blocked items.

## 14. DELIVERY / GIT / FINAL REPORT

When implementation and checks are complete:
1. Inspect `git diff --check`, `git status`, and the full diff.
2. Verify no secrets or unrelated files were introduced.
3. Review the diff for accidental architecture changes, debug code, temporary mocks and nonfunctional TODOs.
4. Run the available final checks again after the final edits.
5. Commit only if repository permissions and existing workflow allow it, using a clear conventional message on the dedicated branch. Never force-push.
6. If GitHub/PR access is available, verify the existing PR situation and create/update the appropriate PR only when safe and non-duplicative. Do not merge or deploy unless explicitly authorized.
7. If pushing or PR creation is blocked, leave the implementation and report exact next commands/status. Do not say it was pushed if it was not.

Final response must be concise but evidence-rich and include:
- Branch and starting/ending commit SHAs.
- Summary of design-system changes.
- Counts of audited, implemented, visually verified and functionally verified screens/routes, derived from the matrix.
- Major user journeys tested.
- Exact commands run and outcomes (pass/fail/not run with reason).
- Screenshots/artifacts created and their locations.
- Security/data integrity checks performed.
- Known blockers requiring credentials, devices, live services, CI billing or a product decision.
- Files modified and commit/PR URL if genuinely created.
- Explicit statement of whether production readiness was or was not verified.

Never claim “all done”, “pixel perfect”, “fully functional”, “production ready”, “all tests passed”, “PR created” or “deployment completed” without corresponding evidence.

## 15. START NOW

Start by discovering available skills and tools, checking the current Git state, reading the audit documents and design specification, and mapping the route/action inventory. Then execute the phases above. Do not return only a plan. Continue through implementation, visual QA, functional testing and evidence-based delivery for every part that can safely be completed in the current environment. Report blockers precisely and keep working on the unblocked scope.

**Core principle: reproduce the FitConnect / Zenith visual direction with high fidelity while making the real application clearer and more reliable. The UI must reflect actual product capability—not hide missing functionality behind beautiful mockups.**
