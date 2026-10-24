# FITCONNECT™ / ZENITH — UI/UX Design System & Implementation Contract

**Purpose:** implementation-ready specification for translating the supplied full-app reference poster into a coherent, clean, responsive and functional FitConnect experience.

**Design direction:** premium athletic, calm telemetry, cinematic darkness, generous breathing room, clear hierarchy, restrained neon, progressive disclosure.

**Important truth constraint:** the reference is a 1536 × 1024 raster concept sheet, not a Figma file or source design system. Exact original component coordinates, fonts, responsive breakpoints, motion curves and layer values cannot be recovered from that image with certainty. Values in this document are canonical implementation specifications chosen to reproduce its visual language consistently. Use existing project tokens and components where equivalent; do not create parallel systems.

---

## 0. Hard requirements — read before editing

1. Read `docs/audit/FITCONNECT_FULL_CAPABILITY_AUDIT.md` and every relevant audit index before implementation: `PAGES_AND_SCREENS.md`, `FEATURES_INVENTORY.md`, `API_ENDPOINTS.md`, `INTEGRATIONS_INVENTORY.md`, `DATABASE_INVENTORY.md`, `SECURITY_FINDINGS.md`, `TESTS_AND_DEPLOYMENT.md`, and `AUDIT_SUMMARY.json`.
2. Inspect the actual current branch, commit, working tree, app routes, components, design tokens, tests and deployment configuration. Do not assume the branch described by an older report is the current branch.
3. Do not discard, overwrite or stash-pop the user's work. Do not switch branches, commit, push, publish, run migrations, change remote data or deploy unless explicitly directed.
4. Preserve existing architecture, navigation contracts, authentication, role/plan rules, data access, security boundaries and working integrations. Make the smallest coherent implementation that reaches the visual target.
5. The audit says code-level inventories exist but runtime integrations and production readiness were not verified. Never claim an API/device/metric works unless verified in this run. Record unavailable tests and environments honestly.
6. No fabricated activity records, people, coach profiles, locations, connected devices, health values, sleep scores, HRV, readiness, payment status or analytics. If live data is missing, use a deliberate empty/unavailable state—not a fake value and not a demo fallback.
7. Login contract: one email/password login flow. Do not add separate Athlete/Coach login buttons. Profile switching is available only if current entitlement/role logic permits it. Do not add Google or other authentication methods unless the audit and existing product contract confirm them.
8. Athlete `/map` must use the actual production data path. Do not use `DEMO_HOTSPOTS` or other static demo location arrays as a fallback. Never expose private exact coordinates.
9. Keep the brand system: floor `#070B14`; Voltline `#C8FF00` as primary action colour; Iris `#6C63FF`; Telemetry `#3CD7FF`. Do not replace Voltline with blue as the main brand action colour.
10. Implement real interactions, not just poster-like visual screens. Every visible interactive element must work, navigate, submit, change state, or be intentionally disabled with a reason. No dead buttons.
11. Do not make a visually impressive UI look connected when its underlying service is not configured. Render connection status based on real state.
12. The supplied poster contains illustrative text and possible generated-image artefacts. Treat it as a composition/style reference, not as the authoritative product data, exact page inventory, copy deck or source of functionality.

## 1. Source of truth and deliverables

### Design references

- Supplied full-app reference poster: `design/reference/fitconnect-full-app-mockup.png` (add the user-provided image to this path if it is not already present; do not silently substitute a different image).
- Existing reference, if present: `design/reference/canva-zenith-reference.jpg`.
- Existing brand/design system source: `design/tokens/zenith-visual.ts`.
- Existing web styling: `apps/web/app/zenith-canva.css`.
- Existing landing/Zenith components: `components/landing/zenith/*`.
- Existing hero: preserve `HeroEliteOs` unless the code audit proves a specific change is necessary.
- Figma source of truth supplied by the owner: https://www.figma.com/design/ZynrYiAZztfSagbTQZotFA
- Existing golden master mentioned by the owner: `FitConnect Design.png` (locate it; do not assume its path).

The design system must extend and reconcile these sources, not create a second unrelated visual system. If two sources conflict, document the conflict and prioritize current product contracts, security, accessibility and working functionality over a raster mockup.

### Suggested implementation outputs

- Update/reconcile canonical design tokens in the existing token source.
- Update web CSS variables and reusable components using existing architecture.
- Implement/adapt existing web routes, Android Compose screens and iOS SwiftUI screens only where those apps/files are present and in scope.
- Preserve a cross-platform token mapping so colours, radii, spacing, typography and motion semantics are equivalent even when platform controls differ.
- Create `docs/design/ZENITH_IMPLEMENTATION_NOTES.md` with what changed, reused, deferred, and how each implemented route is verified.
- Create screenshot/evidence output under the repo's established audit/evidence folder if such a convention exists; do not invent an uncontrolled folder tree.

## 2. Design principles

1. **One primary message per screen.** One hero, insight or next action should lead. Secondary actions should not compete with it.
2. **Progressive disclosure.** Show the summary first. Put detailed charts, raw metrics, settings and advanced filters behind a destination, disclosure row, sheet or tab.
3. **Social-first Feed; map-first Map; action-first Train; analysis-first Ascend; control-first Profile.** Do not turn every screen into the same grid of cards.
4. **Cards are for grouping, not decoration.** Prefer open layout and dividers when hierarchy is already clear. Avoid stacks of nested cards.
5. **Use real content density.** A normal mobile viewport should show one main task and its most important supporting content without feeling compressed. Keep at least 16 px between distinct content groups and 24 px before major sections.
6. **Colour communicates state.** Voltline marks primary action and selected navigation, Iris and Telemetry identify purposeful categories/data, not random ornament.
7. **Dark but legible.** Use near-black backgrounds and subtle surface separation, not pure-black-on-black low-contrast interfaces.
8. **Consistency without rigidity.** Share primitives and tokens; allow map, media feed, active workout and charts to have purpose-specific compositions.
9. **Trust through honest states.** Always make missing, unavailable, not connected, permission denied, stale and error states visually distinct and explicit.
10. **Platform appropriateness.** Keep the brand consistent while respecting Android, iOS, Wear OS, browser safe areas, keyboard behavior, back navigation and accessibility conventions.

## 3. Canonical design tokens

The following values are the implementation baseline. If the existing source already has equivalent tokens, preserve canonical names and map these values rather than duplicating them.

### 3.1 Colour palette

| Token | Value | Usage |
|---|---|---|
| `zenith.floor` | `#070B14` | Main app background |
| `zenith.surface.0` | `#090F19` | Recessed areas / page wells |
| `zenith.surface.1` | `#0D1522` | Default surface |
| `zenith.surface.2` | `#111A27` | Elevated cards and sheet bodies |
| `zenith.surface.3` | `#172234` | Hover / selected-neutral / tertiary surface |
| `zenith.surface.input` | `#0A1320` | Form fields, search wells |
| `zenith.border.subtle` | `#1A293B` | Subtle dividers |
| `zenith.border.default` | `#26384D` | Card outlines and controls |
| `zenith.border.strong` | `#3A5069` | Focus/selected outlines where appropriate |
| `zenith.text.primary` | `#F4F7FB` | Main text |
| `zenith.text.secondary` | `#B5C0D0` | Supporting text |
| `zenith.text.muted` | `#8593A8` | Metadata, timestamps, non-primary labels |
| `zenith.text.disabled` | `#59667A` | Disabled labels only when contrast remains acceptable |
| `zenith.voltline` | `#C8FF00` | Primary CTA, active main-nav marker, key highlights |
| `zenith.voltline.hover` | `#D7FF4A` | Hover on primary CTA |
| `zenith.voltline.pressed` | `#A9D900` | Pressed state; validate contrast |
| `zenith.voltline.tint` | `#C8FF0018` | Subtle selected/halo background (about 9% alpha) |
| `zenith.iris` | `#6C63FF` | Secondary data category, progress or AI identity |
| `zenith.iris.tint` | `#6C63FF1A` | Subtle purple state background |
| `zenith.telemetry` | `#3CD7FF` | Health/device/data visualization category |
| `zenith.telemetry.tint` | `#3CD7FF1A` | Subtle cyan state background |
| `zenith.success` | `#43D9A3` | Success only |
| `zenith.warning` | `#FFC857` | Caution / needs attention |
| `zenith.danger` | `#FF647C` | Destructive/error state |
| `zenith.overlay` | `#02050BCC` | Modal/sheet backdrop (about 80% opacity) |

**Colour rules:**
- Primary filled buttons use Voltline with dark text `#070B14` or `#0A1018`, never white text on Voltline by default.
- Do not put small low-contrast grey text on Voltline.
- Iris and Telemetry must not be used as competing primary CTAs.
- Do not encode state by colour alone: also use text, icon or shape.
- Glow is optional and reserved for one primary action or an important active state, not every component.
- Preserve contrast: target WCAG AA (4.5:1 normal text, 3:1 large text and essential UI boundaries). Where brand colours do not meet the target, adjust foreground/background pairing or add a stronger surface; do not claim compliance without testing.

### 3.2 Typography

Use the app's existing brand font if already bundled and consistent. If no canonical font is established, prefer `Inter` or the current Next.js project sans stack; do not add a new external font dependency without checking the existing font setup. Android/iOS can map to equivalent platform sans-serif while maintaining the hierarchy.

| Token | Size / line-height | Weight | Usage |
|---|---:|---:|---|
| `display` | 32 / 38 px | 700 | Rare hero titles only |
| `h1` | 28 / 34 px | 700 | Main screen heading |
| `h2` | 22 / 28 px | 650–700 | Main section titles |
| `h3` | 18 / 24 px | 600–650 | Card/section title |
| `title-sm` | 16 / 22 px | 600 | List/card title |
| `body` | 15 / 22 px | 400–500 | Main body copy |
| `body-sm` | 13 / 18 px | 400–500 | Supporting copy |
| `label` | 12 / 16 px | 550–600 | Control labels and section labels |
| `caption` | 11 / 15 px | 400–500 | Metadata, timestamps; avoid for critical data |
| `metric` | 28–36 / 1.0 | 650–750 | Large verified metric only |

- Use sentence case for normal headings; use uppercase only for tiny section kickers when it helps scanning.
- Keep letter spacing near normal for body copy. Small brand/kicker labels may use `0.08em` to `0.14em`, without excessive tracking in Portuguese.
- Avoid using thin weights for essential text on dark backgrounds.
- For Portuguese, test line wrapping in longer words and diacritics (ã, ç, é); do not force all labels onto one line by shrinking text.

### 3.3 Spacing and sizing

Use a 4 px base grid:

`space.0=0`, `space.1=4`, `space.1_5=6`, `space.2=8`, `space.3=12`, `space.4=16`, `space.5=20`, `space.6=24`, `space.8=32`, `space.10=40`, `space.12=48`, `space.16=64`.

Canonical defaults:
- Mobile page horizontal inset: **20 px** (reduce to 16 px only where a narrow viewport genuinely requires it).
- Main section gap: **24 px**.
- Related item gap: **8–12 px**.
- Content block separation: **16 px minimum**.
- Card internal padding: **16 px**, large hero card **20 px**.
- Form field spacing: **12 px**; form section spacing **20–24 px**.
- Touch target: **minimum 44 × 44 CSS px** for web/iOS-style controls; Android can use its standard minimum touch target. Visible icons may be 18–24 px inside the larger target.
- Primary CTA height: **52 px** mobile; secondary CTA **48 px**; compact button **40 px** only where appropriate.
- Text input height: **50–52 px**; multiline inputs grow with content.
- Chip/filter height: **32–36 px**, with a minimum practical hit area even if visual chip is shorter.
- Bottom navigation: visual content row **64–72 px** plus device safe-area inset; do not let it cover scroll content.
- Floating central Train button: **52–56 px** outer diameter; minimum hit region **56 × 56 px**; align to the nav baseline and safe area.
- Mobile scroll content must add bottom padding equal to the nav/safe-area footprint plus 16–24 px.

### 3.4 Radii

| Token | Radius | Usage |
|---|---:|---|
| `radius.xs` | 6 px | Tiny inline indicators |
| `radius.sm` | 8 px | Chips and compact controls |
| `radius.md` | 12 px | Inputs, small surfaces, compact lists |
| `radius.lg` | 16 px | Standard card/media corners |
| `radius.xl` | 20 px | Hero/feature cards and sheets |
| `radius.2xl` | 24 px | Large modal panels only when composition requires it |
| `radius.pill` | 999 px | Pills and circular actions |

Do not apply large rounding to every nested element. The reference uses rounded devices and controls, but the in-app UI should remain crisp and not look like a stack of bubbles.

### 3.5 Borders, depth, translucency and blur

- Standard border: `1px solid #26384D` (or the existing token equivalent).
- Quiet divider: `1px solid #1A293B`.
- Use borders on surfaces that need separation; avoid outlining every tile in a grid.
- Default card shadow: `0 8px 24px rgba(0,0,0,0.18)`.
- Hover/elevated web surface: `0 12px 32px rgba(0,0,0,0.24)`.
- Primary CTA halo (optional): `0 0 18px rgba(200,255,0,0.14)`; keep the hard button fill clear, and do not use the halo to signal keyboard focus.
- Focus ring: `0 0 0 2px #070B14, 0 0 0 4px #C8FF00` or an accessible platform-equivalent.
- Glass/translucency is an accent, not a base material. For overlay panels use an opaque dark fallback and optionally `backdrop-filter: blur(12–18px)` where supported. Suggested translucent surface: `rgba(13,21,34,0.88)` with a subtle border. Never rely on blur to make text legible.
- Avoid bright outer glows on cards, permanent gradients behind every section, bevel effects, and exaggerated 3D depth.
- Layer hierarchy: page floor → surface panel → interactive control. Reserve the highest elevation for modal/sheet and primary action.

### 3.6 Imagery and iconography

- Use real app assets or validated production media. Never present generated landscape imagery as a real venue, coach, athlete or activity record.
- Feed media: full-width within post container, aspect ratio chosen based on real asset; default preview around `16:9`, allow portrait media where source requires it. `object-fit: cover` with accessible alt text.
- Workout hero: wide, cinematic landscape/athlete image only if a real licensed asset is supplied. Keep text and CTA on a stable opaque or gradient-protected region.
- Map tiles should remain legible and subordinate to route/spot overlays. Never hide map attribution.
- Icon style: one consistent outline icon family already installed by the project. Target 20–24 px. Use 1.75–2 px stroke weight consistently. Avoid mixing emoji, filled glyphs, and outline icons for the same interaction.
- Every icon-only action must have an accessible name and tooltip/label where suitable.

## 4. Responsive layout rules

Treat all values below as starting breakpoints, and first inspect the app's existing responsive system to avoid duplicate breakpoint definitions.

- **Compact mobile:** `<360 px` viewport. Use 16 px page inset, allow horizontal overflow only for intentionally scrollable chip/carousel rows, never for the whole page. Collapse optional metadata.
- **Standard mobile:** `360–599 px`. Use 20 px page inset, single column, bottom navigation visible for primary destinations.
- **Large mobile / small tablet:** `600–839 px`. Limit line lengths and use 1–2 columns only where content benefits; preserve a clear primary action.
- **Tablet:** `840–1099 px`. Use adaptive two-column layouts for summary + detail when useful; map can own more width.
- **Desktop:** `1100 px+`. Max content width about **1200 px**; center the content. Use a side rail or desktop navigation only if consistent with existing app architecture. Avoid simply stretching mobile cards to fill the screen.
- Text reading line length: aim around 45–80 characters. Dashboard sections may use a different layout but still need a clear content order.
- Account for safe areas, notches, system bars, mobile browser chrome and virtual keyboard. Do not hardcode a fixed `100vh` without handling mobile dynamic viewport/safe areas.
- At large widths, keep the visual focus compact instead of turning every phone-sized card into a giant desktop panel.

## 5. Core app navigation and product contracts

Use the already established five mobile destinations unless the current navigation contract in the repository supersedes it:

1. **Feed** — social community.
2. **Mapa** — discovery of sport places and routes.
3. **TRAIN** — central primary action to start/continue a workout or open the existing Train entry flow.
4. **Ascend** — personal progress, trends, training load and recovery data where available.
5. **Perfil** — identity, connections, settings and account controls.

- Keep the five destinations in a stable order; the centre Train action is visually emphasized but must remain accessible to assistive technology.
- Active destination: Voltline icon + label or a minimal line/shape marker. Inactive destinations: muted text/icons. Use both colour and a non-colour state marker.
- Keep navigation background opaque or nearly opaque (`#070B14` / `#090F19`) with a subtle top divider.
- Clicking a destination must navigate to the established route/state. Preserve Android back stack and browser history.
- Avoid multiple bottom bars, duplicate floating buttons, two competing primary CTAs, or a separate navigation surface that covers the current screen.
- Profile switching between Athlete/Coach may appear only when current entitlement/role rules allow it. Do not add role selection as two separate login entry points.
- AI/Persona should be accessible from its existing contextual entry and/or a consistent profile/tool entry, depending on audited navigation. Do not add a sixth bottom-tab item merely to make it visible unless product owner explicitly changes the navigation contract.

## 6. Screen-by-screen visual and functional contract

**The audit is authoritative for whether a screen/feature exists.** The following is the intended visual grammar for matching screens discovered in the audit. If a route or capability is absent, report it; do not create a misleading fake implementation merely to match the poster.

### 6.1 Splash / launch
- Brand mark and wordmark centered on the floor background; optional existing approved landscape artwork.
- One short transition to authenticated home or login/onboarding according to real session state.
- No artificial delay. No fake loading progress. Accessible reduced-motion behavior.
- Do not expose a blank screen if network/session resolution fails; show a safe retry or continuation state.

### 6.2 Onboarding
- One idea per page: the product value, data/health connectivity, community/discovery (only if consistent with the real product).
- Full-bleed image only when valid assets are available, otherwise a restrained brand composition.
- Step indicator, primary `Seguinte` and secondary `Saltar`/`Já tenho conta` when applicable.
- Persist completion only through the existing user/onboarding mechanism; do not hide a route behind local-only flags that conflict across devices.
- Never promise integrations or insights that the current application does not support.

### 6.3 Authentication and account
- One email/password sign-in form. Mobile inset 24 px at most, input height 50–52 px, 12 px field gap, 20–24 px between form groups.
- Primary button 52 px with Voltline; validation/help text directly beneath the field it describes.
- Show/hide password control has a 44 × 44 px target. Errors must be actionable and not reveal account enumeration unnecessarily.
- Provide password reset and registration through actual existing routes.
- Provider login only when actually supported by code and product policy. Do not add it just because the concept image depicts it.
- Session resolution, loading, invalid credentials, offline/network error, reset sent and successful sign-in must have distinct states.

### 6.4 Permissions / consent
- Ask for permissions when the user begins the relevant flow, not as an unexplained wall of all permissions, unless the current OS workflow requires otherwise.
- Explain why the permission is needed and what feature it unlocks.
- Buttons: `Continuar`, `Agora não` or equivalent real fallback. If denied, keep navigation usable and explain how to enable it later.
- Do not imply that health/location data is available before permission and sync are completed.

### 6.5 Feed
- Social-first. The top area uses a short greeting/profile affordance, notification entry and, only if implemented, the Feed scope selector (e.g. following/discovery).
- Each post has author identity, relative timestamp, optional verified activity/media, a readable caption and clear engagement controls.
- Preserve content order and media proportions; do not squeeze a post into a metrics dashboard.
- Engagement row: like, comment, share and save only if each operation is supported. Each action must show its actual state and loading/error response.
- Use separators and spacing before adding extra cards. A plus/create post affordance only if create-post flow exists and current role/permissions allow it.
- Feed must not silently fabricate Strava activity or substitute demo posts when the real feed is empty.
- Empty, loading, offline, pagination, deleted/private post and action-failure states must be designed.

### 6.6 Map and place detail
- Map is the dominant canvas; search at top, compact horizontal filter chips immediately below/alongside it, current-location action as a clearly labelled icon button.
- The search field should be about 48–52 px high. Chips visually 32–36 px high, horizontally scrollable if needed, with visible selected state.
- Keep the map visible when opening a place summary, using the existing bottom sheet/side panel pattern instead of replacing the map with dense lists unnecessarily.
- Spot card: name, type, relevant verified attributes and distance only when source and permission support it. Do not display private exact coordinates.
- Routes, certification, skill level and filtering should come from actual schema/API fields found during audit.
- No `DEMO_HOTSPOTS`, hard-coded sample pins, fake nearby results or fabricated distance. If there are zero spots, show a useful empty state and an option to adjust filters/area.
- Respect map provider terms and visible attribution; preserve zoom, pan, selection, loading and failure behavior.
- If location permission is denied, allow manual search where the existing application supports it.

### 6.7 Train hub / workout selection
- The main focus should be a single recommended/selected workout or a clear next action, not a collection of equal-weight cards.
- Segment controls (Plan / Live / Programs, if implemented) use a 36–40 px control height, a clear selected state and keyboard/screen-reader support.
- Workout hero image is optional; title, duration, mode and intensity appear as a compact metadata row. Only display values available from real program data.
- Primary button `Iniciar treino` or the existing localized equivalent; secondary workout types in a quieter list with icon + title + one line of context.
- Explain missing prerequisites before start (permission/device/data) and do not start a session until the user initiates it.

### 6.8 Active workout
- Reduce navigation and nonessential UI. Show one large focal timing/progress element, relevant live metrics only when genuinely received, and a legible pause/resume control.
- Controls: pause/resume, end/finish, optional lock or sensor status only if implemented.
- Confirm destructive/end actions where accidental taps could lose a session. On confirmation, persist the session through the real service/store.
- Timer must be based on a real monotonic/time source and recover appropriately after background/foreground; don't rely on a rapidly incremented UI-only counter as the source of truth.
- Distinguish unavailable sensors from zero; never display `0 bpm` when no reading exists.
- If a wearable has not paired or a metric has stopped updating, show status text and timestamp where appropriate.

### 6.9 Workout completed / summary
- Clear completion state, activity summary sourced from the actual persisted session, then optional reflection/feedback if implemented.
- Primary next action and one secondary route (e.g. view details). Avoid congratulatory confetti or strong motion unless it matches reduced-motion preference.
- Never present assumed distance, pace, heart rate or calories.

### 6.10 Ascend overview
- One top-level statement/summary, then one primary focus card or trend. The reference uses dark cards with restrained Iris/Telemetry rings; keep one visual centre rather than a dashboard wall.
- Tabs or subroutes such as Overview/Sleep/Recovery only when backed by actual screens/features.
- Each metric shows source, period and unavailable state when relevant. Explain metric definitions in detail views, not crowded onto overview.
- Metric placeholder format should be a neutral `—` plus `Sem dados verificados`, `Dispositivo não ligado` or precise relevant status. Never use invented sample values.
- Charts include axis/period context, accessible labels and non-colour distinction; avoid decorative graphs that imply real measurements.

### 6.11 Sleep / recovery / performance details
- Use one primary metric at a time with timeline/trend and supporting contributors if the underlying data source and calculation exist.
- Use Iris and Telemetry consistently to distinguish categories, not as an arbitrary rainbow.
- Provide data freshness and source (device/provider) where available. Explain gaps, permissions and sync failures.
- Do not diagnose or make clinical claims. Label any score with its real provider/formula; never infer medical readiness without the corresponding implemented method.

### 6.12 Profile
- Compact identity block: avatar, display name, actual role and verified progression metadata only when available.
- Use grouped settings rows with consistent icon, title, optional subtitle and trailing chevron/status. Avoid wrapping every group in a separate large card.
- Logical groups: Connections/Devices, Community, Plan/Subscription, Settings, Support. Include only groups supported by the current app.
- Device connection status should be sourced from the actual connection layer, not a hard-coded green check.
- Profile screen must fit normal content naturally, scroll correctly and keep the navigation inset visible.

### 6.13 Connections / integrations
- List only integrations discovered and relevant to the platform. Possible entries based on current project direction include Garmin, WHOOP, Strava, Health Connect, HealthKit and other audited providers.
- Each row shows a real status (Connected, Not connected, Unavailable, Permission needed, Sync issue), last sync if known, and one contextual action.
- OAuth/connect/disconnect/revoke flows must use existing secure backend endpoints and platform permission flows. Secrets stay server-side.
- Show data sharing/permissions before authorizing sensitive health scopes. Give a true disconnect outcome and handle revoked tokens.
- Never render every provider as connected for visual purposes. An unavailable SDK/credential should be explicit.

### 6.14 Marketplace / specialist discovery / booking
- If present in the audit: clean search/filter bar; specialist result rows/cards with verified identity, discipline, location or remote modality and price only when real.
- Keep one primary action per specialist (view profile/book), not multiple competing buttons.
- Booking flow should progressively collect selection → availability → confirmation and use the true server availability. Never invent open slots.
- Payment status must come from the real Stripe/backend state. If not configured, do not simulate successful checkout.
- Empty, loading, unavailable schedule, booking success/failure, cancellation and permission states are required for implemented flows.

### 6.15 Persona / AI text chat
- Use a focused conversation layout. Messages must be readable with separation between user and assistant; input pinned above keyboard/navigation safely.
- Suggested prompts are optional shortcuts, not a substitute for text entry. Each suggestion must execute its intended query.
- Distinguish model output from actual device/API facts. Add source/freshness cues where useful.
- Streaming needs an interrupt/cancel behavior if supported. Error/retry state must not duplicate messages or actions.
- Tools and MCP calls require server-side authorization and user context derived from trusted authentication; never trust a client-supplied user ID as authorization.
- For consequential actions (booking, sharing data, sending an SOS, deleting data, changing connections), show a clear confirmation step according to the product's safety contract.

### 6.16 Persona / voice
- Clear states: idle, requesting permission, listening, processing, speaking, cancelled and failed. Use one restrained waveform/ring animation.
- Microphone control target at least 56 px. Provide visible text equivalent and a cancel/stop action.
- Respect microphone permissions, foreground/background limits and offline/online fallback only if actually implemented.
- Don't claim audio is being recorded or processed unless the backend/device confirms the relevant state.
- SOS/emergency actions must follow the audited explicit confirmation, locale/country and safety flow. Never fire on an ambiguous voice phrase without the defined confirmation logic.

### 6.17 Notifications
- Read/unread distinction must use both icon/shape and a label or visual marker, not colour alone.
- Group or filter notifications only if the feature exists. Tapping a notification navigates to the relevant entity and marks it read through the actual service.
- Empty, loading, permission denied and failed retrieval states are required.

### 6.18 Settings / privacy / subscription / support
- Use grouped, simple rows; keep destructive actions isolated and clearly labelled.
- Show confirmation and explain impact before disconnecting, deleting, cancelling or changing sensitive privacy options.
- Support links must lead to real URLs/routes; do not leave inert FAQ/contact actions.
- Do not expose secret configuration or internal/admin settings to normal users.
- Language, notification, privacy, units, account and subscription controls must use the existing persisted settings. A visual switch must not lie about the saved value.

### 6.19 Coach-specific and admin views
- Inspect the audit and access control to identify actual role-specific routes. Do not expose coach/admin-only screens to athlete users.
- Use the same tokens, but adapt information architecture to actual tasks and entitlements.
- No invented marketplace-management, athlete-health or moderation permissions.

### 6.20 Wear OS and iOS
- Do not shrink the phone screen and call it a watch screen. Wear OS uses glanceable information, short action paths, large targets and low-density views. Implement only supported watch capabilities.
- iOS should use SwiftUI layout and platform conventions where that app exists, mapped to the shared brand tokens.
- HealthKit/Health Connect permission and data rules remain platform-specific. Do not imply parity where the implementation or OS permission model differs.

## 7. Reusable component inventory

Build on existing components; create new reusable components only where there is a true repeated pattern.

- `ZenithScreen` / page container: background, safe areas, consistent inset and scroll behavior.
- `ZenithTopBar`: title, optional back, optional trailing action; minimum 44 px hit areas.
- `ZenithButton`: primary, secondary, tertiary/ghost, destructive, loading and disabled states.
- `ZenithIconButton`: accessible icon-only control with stable touch target.
- `ZenithTextField`: label, value, validation, hint, password visibility and disabled states.
- `ZenithSegmentedControl`: accessible selected state and deterministic width/scroll behavior.
- `ZenithChip`: default, selected, disabled and removable only where appropriate.
- `ZenithSurface`: standard/elevated/plain variants; avoid nested surface overload.
- `ZenithListRow`: icon/avatar, label, subtext, trailing status/action/chevron.
- `ZenithAvatar`: image, initials fallback, online/verified marker only when supported.
- `ZenithStatusBadge`: Connected, Not connected, Unavailable, Syncing, Error, etc., sourced from domain state.
- `ZenithMetric`: value/unit/label/source/time and unavailable representation.
- `ZenithEmptyState`: icon/illustration, concise explanation and relevant CTA.
- `ZenithErrorState`: plain-language error, retry when safe, technical details only in logs.
- `ZenithSkeleton`: layout-matched shimmer/pulse with reduced-motion alternative; don't use for indefinite errors.
- `ZenithBottomNav`: five established destinations, centre Train action, safe-area support, selected state.
- `ZenithBottomSheet` / modal: focus management, escape/back closing, correct semantics and scroll boundaries.
- `ZenithToast` / inline feedback: announces meaningful outcomes accessibly; don't rely solely on short-lived toast for critical failure.
- `ZenithChartFrame`: title, period, chart, no-data state, text summary/accessibility labels.
- `ZenithPost`: author/header, body/media, actions, loading/error state.
- `ZenithPlacePreview`: real place attributes and actions.
- `ZenithConnectionRow`: provider, state, action, last-sync metadata.
- `ZenithChatMessage` / `ZenithComposer` / `ZenithVoiceControl`: consistent chat and voice interactions.

Don't implement all these names mechanically if equivalent project components already exist. Prefer extending established components and variants to prevent duplication.

## 8. Interactive state contract

Every interactive component must specify states before implementation:

- Default
- Hover (web pointer only)
- Focus-visible (keyboard)
- Pressed/active
- Selected/current
- Disabled (reason discoverable where non-obvious)
- Loading/pending
- Success
- Error/retry
- Empty/unavailable where applicable

Functional rules:
- Form buttons validate before submission. Show field-level errors and preserve valid input after recoverable errors.
- Prevent duplicate submissions for network mutations. Keep a clear loading state and unlock controls after success/failure.
- Optimistic updates only if there is a rollback path and the service contract supports them.
- Destructive operations require confirmation or a clear reversible pattern appropriate to the action.
- Modal/sheet traps focus where appropriate, closes with Escape/back, returns focus to its opener and doesn't scroll the page behind it.
- Search fields support clear, loading, empty and error states; debounce only when it suits existing API behavior.
- Filter state is reflected visually and applied to real results. Don't add inert filters.
- The back action must preserve expected navigation/state without duplicating the same route in a loop.
- Do not use `href="#"`, empty handlers, fake timers, hard-coded successful promises or alert boxes as substitutes for implementation.

## 9. Motion and transitions

Motion should feel controlled, quiet and athletic, not arcade-like.

### Timing tokens
- `motion.instant`: 80 ms (tiny feedback only)
- `motion.fast`: 120 ms
- `motion.standard`: 180 ms
- `motion.emphasized`: 240 ms
- `motion.sheet`: 280 ms
- `motion.complex`: 320 ms (rare)

### Easing
- Standard: `cubic-bezier(0.2, 0, 0, 1)`
- Enter: `cubic-bezier(0, 0, 0.2, 1)`
- Exit: `cubic-bezier(0.4, 0, 1, 1)`

### Approved uses
- Button press: subtle scale to `0.98` for 80–120 ms, then restore; don't reduce keyboard focus visibility.
- Page/content transition: opacity + 4–8 px translate over 160–220 ms only if it matches router/platform navigation and doesn't slow navigation.
- Sheet: translate from bottom 16–24 px + opacity with 240–280 ms; respect drag behavior if the platform already provides it.
- Tab change: selected indicator fade/slide 120–180 ms; don't animate the whole screen unnecessarily.
- Skeleton: low-contrast 1.2–1.6 s pulse/shimmer only while loading and only when reduced motion is not requested.
- Live voice waveform: low amplitude and stop immediately when listening/speaking stops.
- Success animation: short subtle confirmation. No continuous glowing loops.

### Reduced motion and performance
- Respect `prefers-reduced-motion` on web and the native OS equivalent.
- For reduced motion, replace large transforms/parallax/shimmer with immediate state changes or short opacity changes.
- Avoid animation of layout-affecting properties when transform/opacity is sufficient.
- Don't run pulsing animations off-screen or when the page/app is backgrounded.
- Motion must not be used as the only indicator of a state change.

## 10. Accessibility and internationalization

- WCAG 2.2 AA is the target for web; validate actual colours and focus styles instead of assuming compliance.
- Full keyboard operation for every web interaction; visible focus ring.
- Minimum visible and interactive targets specified above; avoid overlapping targets.
- Use semantic heading order, landmarks, labels, descriptions and accessible button names.
- Screen reader should announce selected tabs/nav, form errors, connection status and meaningful asynchronous results.
- Charts and maps need a non-visual text or list alternative to essential information.
- Do not convey success/error/status using only Voltline/Iris/Telemetry.
- Support dynamic type/font scaling on mobile; do not clip text to preserve an exact poster-like screenshot.
- Localize user-facing strings using the existing localization pattern. Do not hard-code Portuguese strings deep inside shared logic if i18n infrastructure exists.
- Test Portuguese (Portugal) copy wrapping, accents and time/date/number formats. Keep the existing language strategy; do not change locale globally without instruction.
- Provide alt text for meaningful media and empty alt for decorative images.

## 11. Implementation mapping by platform

### Web / Next.js
- Inspect the exact Next.js version and current App Router structure before implementation.
- Use shared CSS custom properties generated from the canonical token source, not unrelated duplicate hex values throughout components.
- Reuse existing `zenith-canva.css` / tokens where feasible; keep server-only secrets and integrations on the server.
- Use semantic HTML and accessible interactive elements; avoid `div` click handlers when a `button` or `a` is correct.
- Avoid injecting unsanitized HTML. Resolve any existing lint/security gate instead of suppressing it.
- Respect real route loading/error/not-found patterns.
- Use optimized image loading and dimensions to prevent layout shift; don't download/introduce unlicensed assets.
- Handle safe-area and mobile keyboard behavior in browser views.

### Android / Jetpack Compose / Wear OS
- Map colour, typography, shape, spacing and elevation tokens into the existing Compose theme.
- Reuse current Navigation/Scaffold/WindowInsets patterns; don't add a second navigation system.
- Use proper touch targets, semantics, content descriptions and UI state from ViewModels/repository layer.
- Keep business logic out of composables, do not call remote services directly during recomposition, and preserve lifecycle-aware state collection.
- Watch-specific screens must be glanceable and battery-conscious.

### iOS / SwiftUI
- If iOS source is present/in-scope, map tokens to the established SwiftUI theme and existing navigation stack.
- Respect safe areas, keyboard, Dynamic Type, VoiceOver and system permission flows.
- Do not infer HealthKit data availability from permission alone; permission may not expose all sample details.
- Avoid introducing a new architecture or duplicate data stores solely for the design.

### Shared logic
- Preserve business/domain logic and service contracts. Keep visual concerns separated from access-control/data policy.
- Do not weaken Firebase identity, `identity_profiles`, `user_roles`, RLS or server-side authorization to make a UI interaction easier.
- Do not expose privileged API keys in client bundles.

## 12. Visual quality checklist

For every implemented screen:
- One clear screen title or focal message.
- One primary action at most (except truly multi-action utility screens).
- At least 16 px between separate content groups.
- Main content starts on a consistent horizontal grid.
- Cards are not nested without a clear reason.
- Body text remains legible at default and enlarged font settings.
- Interactive controls have distinct default/pressed/focused/disabled states.
- Correct scroll area, safe-area insets and bottom nav padding.
- No text hidden behind navigation, keyboard or sheet.
- No overflow at 320, 360, 390, 430, 768, 1024 and 1440 CSS px where the platform supports those widths.
- Empty/error/loading states match the same design language.
- Images do not force unrelated content into inconsistent heights.
- No invented values, demo pins or false provider statuses.
- No excessive glows, gradients, blur or more than two competing accent colours in one local composition.

## 13. Testing and evidence plan

Use the existing scripts and tools discovered in the repository; don't assume package names/commands. Since the supplied audit marked tests `NOT_EXECUTED`, report new test runs separately from historical counts.

Minimum verification for any changed screen/flow:
1. Static checks: lint/typecheck/build for the affected workspace where available.
2. Component tests for new stateful/shared components.
3. Route/navigation smoke tests for every affected route.
4. Functional tests for important actions: auth submit, feed interaction, map search/filter, start/pause/finish workout, connection action, booking/AI action as applicable.
5. Screenshot comparison at standard mobile and desktop widths. Use the same viewport, data state, fonts and asset loading when comparing.
6. A11y smoke test: keyboard, focus, labels, reduced motion, colour contrast and screen-reader status where tooling permits.
7. Native build/device test where toolchain/device exists; otherwise explicitly mark `NOT_EXECUTED` and name the missing tool/device.
8. Never test against production mutations or real account data unless authorized.

### Reference comparison method
- Add the owner-provided poster at `design/reference/fitconnect-full-app-mockup.png` if not present.
- Use the poster to compare macro visual language and screen hierarchy, not 1:1 pixel coordinates across the entire poster: the poster contains multiple device renders scaled into a single composition.
- Create individual screenshots from the running app at the intended phone viewport and compare with the closest screen in the reference.
- Record viewport, route, authentication/data state and timestamp for each screenshot.
- Track visual mismatch by category: layout, typography, colour, spacing, radii, assets, state and interaction. If the repo already has a visual mismatch score target, preserve it and report methodology. Do not claim a percentage without calculating it.

## 14. Implementation workflow for the coding agent

**Phase A — preflight, read-only**
1. Capture branch, HEAD SHA and `git status --short`.
2. Read the complete audit and the current design-token/CSS/component sources.
3. Map every in-scope screen to its route/component and data/service path.
4. Identify existing component reuse, duplicate tokens, missing states and non-functional controls.
5. Draft a short implementation plan with scope and risk, then continue without waiting unless a genuinely unsafe ambiguity blocks work.

**Phase B — token and primitive alignment**
1. Update the canonical tokens and theme mapping first.
2. Add/adapt core button, field, surface, row, chips, navigation, status and empty/error/loading primitives.
3. Avoid broad unrelated refactors. Preserve public component contracts where practical.

**Phase C — screen implementation**
1. Implement the screens/routes actually present and in the product audit.
2. Apply consistent global shell, spacing, title hierarchy and navigation.
3. Implement each available interaction through the existing store/API/navigation/service.
4. Add no-data, loading, error, permission and unavailable states.
5. Ensure all visible buttons/controls do something real.

**Phase D — validation**
1. Run safe checks/tests available in this environment.
2. Fix regressions caused by this work; don't hide failures by disabling tests or lint rules.
3. Capture screenshots at defined widths and record any missing runtimes/integrations.
4. Audit for dead buttons, `href="#"`, fake metrics, demo fallbacks and false connected states.

**Phase E — report**
Create/update `docs/design/ZENITH_IMPLEMENTATION_NOTES.md` containing:
- branch and starting/ending SHA;
- files modified;
- implemented screens/routes/components;
- token sources updated;
- functions connected to real services;
- functionality intentionally not implemented and why;
- commands/tests run with actual results;
- tests not run and exact blockers;
- screenshot/evidence locations;
- visual deviations from reference and next priorities.

No commit/push/deploy unless the user explicitly instructs it.

## 15. Definition of done

The work is complete only when all applicable checks pass:

- [ ] The agent read the project audit, current source of truth and branch state.
- [ ] Existing brand colours and navigation contract are preserved.
- [ ] The implemented routes correspond to the real page inventory; no important route is silently omitted.
- [ ] The visual hierarchy and dark premium styling match the reference direction across screens.
- [ ] Shared tokens/primitives are reused rather than duplicated.
- [ ] Every visible interactive element has a verified behavior or a clear disabled reason.
- [ ] Authentication, permissions and server-side data access remain intact.
- [ ] Missing data is not substituted with fake metrics or demo records.
- [ ] Map uses real data paths and does not reveal private exact coordinates.
- [ ] Integrations report real status; no fabricated success state.
- [ ] Loading, empty, error, offline and permission states are handled for affected flows.
- [ ] Responsive layouts work at supported widths without clipping or accidental overflow.
- [ ] Accessibility and reduced motion are considered and smoke-tested where possible.
- [ ] Tests/build/lint are reported honestly; unavailable environments are marked not executed.
- [ ] No unrelated production logic, migrations, credentials or deployment settings were changed.
- [ ] `docs/design/ZENITH_IMPLEMENTATION_NOTES.md` documents the actual implementation and remaining gaps.

## 16. Final response format from the agent

Return concise results with these sections:

1. **Implemented:** concrete routes/screens/components and interactions.
2. **Visual system:** canonical files/tokens updated and reference alignment achieved.
3. **Functional wiring:** APIs/services actually connected and verified.
4. **Verification:** exact commands and PASS/FAIL results; do not report unrun tests as passing.
5. **Not verified / blocked:** missing credentials, device, runtime, service or toolchain.
6. **Files changed:** grouped by web, Android, iOS, shared design system and documentation.
7. **Remaining gaps:** prioritized P0/P1/P2 with evidence.
8. **Git state:** branch, starting/ending SHA, and confirmation that there was no commit/deployment unless explicitly requested.

**North star:** reproduce the reference's clean, cinematic visual language while delivering the real FitConnect product. Visual fidelity is not permission to fake data, bypass authorization, remove accessibility, or replace working business flows with decorative mock screens.
