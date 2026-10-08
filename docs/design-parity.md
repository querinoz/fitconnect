# Design parity: web and Android

Status: living audit, started 2026-10-08 (Europe/Lisbon).
Scope: `apps/web` (desktop and mobile viewport) and `android/` (`:app` plus `:athlete`, debug package `com.fitconnect.android.debug`).
Owner rule: the web must look like the mobile app. The Android app is the visual reference unless a section says otherwise.

Evidence lives in `docs/qa/screenshots/design-parity/` with a `MANIFEST.md` (platform, device, OS, screen, route, language, state, commit, timestamp, result, sha256).

## 1. How the audit was run

- Web: headless Chromium (Playwright from `apps/web`) against the local dev server `http://localhost:3002`, viewports 1440x900 and Pixel 7 emulation (412x915), `Accept-Language: pt-PT`.
- Android: emulator `fitconnect_phone` (Pixel 7 profile, Android 17 image, 1080x2400, system locale en-US), debug build with `-Pfitconnect.apiBaseUrl=http://10.0.2.2:3002`, screenshots via `adb screencap`.
- Android in-app screens were reached with the documented debug LOCAL_DEMO persona (`DemoPersona.INES`). Content on those screens is demo content of the debug build, not production data.
- Web authenticated screens (feed, dashboard, map, profile, settings) were NOT captured: the dev server runs with `NEXT_PUBLIC_DEMO_MODE=false` and Firebase auth, so they need a real signed-in session. Signed-out pages (sign-in, community, pricing) were captured.

## 2. Design tokens

| Area | Web | Android | Parity |
| --- | --- | --- | --- |
| Source of truth | `packages/design-tokens` (TS) re-exported to web; CSS variables in `apps/web/app/elite-os.css` are hand-written | `android/design/.../EliteSurfaceTokens.kt` generated from `packages/design-tokens` by `scripts/generate-kotlin-tokens.mjs` | Drift-checked on both sides after increment 3. Kotlin is generated and checked (`pnpm tokens:kotlin:check`, CI). CSS is still hand-written, but `tokens-sync.test.ts` now pairs every `COLOR_TOKENS` entry with its CSS variable by name (81 of 87); the 6 without a web variable (cyan and the light palette) are listed in `NOT_ON_WEB` with a reason, and the test fails if one of them gains a variable or if a value drifts. |
| Floor / background | `--eos-floor #070B14` | `EliteSurfaceColors.FLOOR #070B14` | Match |
| Accent (lime) | `--eos-voltline #C8FF00` | `VOLTLINE #C8FF00` | Match |
| Secondary accents | iris `#6C63FF` used a lot on web sign-in (arrow bullets, chips, gradient headline in teal `#00DDB4`) | iris used only for focus and the SOCIAL section label | Mismatch in usage, not in values. Web sign-in hero uses a lime-to-teal gradient headline and iris bullets; Android uses white text with a single lime hero. |
| Typography | Syne (display), Plus Jakarta Sans (body), JetBrains Mono (labels) via `next/font` | Same three families bundled in `design-ui/src/main/res/font` | Families match. Android ships only the Regular weight of each family, so bold text is synthesized. |
| Radii | `--eos-radius-control 18px`, `--eos-radius-card 24px`, `--eos-radius-modal 28px`, Tailwind `rounded-glass 20px` | `RADIUS_TOKENS`: sm 8, md 12, lg 16, xl 24, neumorphic 20, full 999. Primary buttons are full pills | Values aligned in increment 3: `RADIUS_TOKENS` gained `nested 12`, `control 18`, `glass 20`, `card 24`, `modal 28`, generated into `EliteSurfaceRadius` and exposed as `EliteRadius.Nested/Control/Glass/Card/Modal`. `tokens-sync.test.ts` checks `--eos-radius-*` and Tailwind `rounded-glass(-lg)` against them; `EliteRadiusParityTest` checks the Android side. The Android `Mais` sheet uses `Modal` and `Control`. Remaining: existing Android screens still use `Lg`/`Xl` literals, and CTA shape still differs (web rounded rectangle on desktop, Android pill). |
| Spacing | Tailwind scale plus `--eos-stack-*` | `SPACING_TOKENS` 2/4/8/12/16/20/24/32/40/48/64 | Web stack variables are not derived from `SPACING_TOKENS`. |
| Glass cards | `.eos-glass` / `rounded-glass` with 18px blur | `EosGlassSurface` (chrome) and `EosNeumorphic` (data cards), blur 10 to 16 | Same intent. Values come from different places. |

## 3. Language

| Platform | Before (2026-10-08) | After increment 1 |
| --- | --- | --- |
| Web | Default dictionary `pt`, but `Accept-Language` wins, so English browsers get English. Community status strings (`UNAVAILABLE`, `NOT_CONNECTED`, `A live celebration source is MISSING.`) and the sign-in magic-link and full-name labels were English under pt. | Fixed in increment 5: `communityFeed.status` and new `auth` keys in pt/en. The machine states stay in `data-state` for tests; only the visible copy changed. Sign-in bullets no longer use em-dashes. |
| Android | `values/strings.xml` was English. `LocaleManager` defaulted to `AppLocale.EN` and `AppTheme` forced the app locale to English on first run, so the app showed English (`Get Started`, `Welcome`, `Continue anonymously`, `YOUR TRAINING. CONNECTED.`) even though pt-PT strings existed. | pt-PT is the default: `values/` holds pt-PT, English moved to `values-en/`, `DEFAULT_APP_LOCALE = PT_PT`. The athlete dock, TRAIN caption, auth, guest, splash and onboarding render in pt-PT. `StringResourcesParityTest` fails if the two locales drift. |

Hard-coded English on Android, by screen:

| Screen | Status |
| --- | --- |
| Feed header, stories, community chips, composer, create-post sheet, reactions, status messages | pt-PT/en string resources (increment 4a) |
| Feed "Descobrir" edge sheet | pt-PT/en string resources with the same copy, order and routes as the web `feed-discovery-sheet.tsx`; `feed-discovery-parity.test.ts` checks both locales. "Perto de ti" now opens the map on both platforms. The web pt copy of this sheet was Brazilian Portuguese (esportes, você, salvos) and is now pt-PT. (increment 4a) |
| Settings, profile (header, rows, connections, hero, achievements), experience switcher, appearance and language pickers, feed post action labels | pt-PT/en string resources (increment 4b). `:design-ui` now has its own `values/` (pt-PT) and `values-en/`, so the pickers are pt-PT on athlete, coach and auth. `StringResourcesParityTest` checks key parity for app, athlete and design-ui and fails if the localized screens regain hard-coded copy. |
| Dashboard (Ascend), map, spot sheet, route map states, tier progress line, patent badge labels, post-type chips, chip accessibility prefix ("Action"), shared session hero, empty-state label, header home label | pt-PT/en string resources (increment 6a). Stable ids stay in data (sport ids, session types, honesty states, `PostKind`, filter ids); `AthleteCopy` maps them to labels. Fixed engine sentences (PerformanceEngine recommendations, PatentLogic progress phrases, repository greeting) are mapped to resources at display time; their English source is unchanged for the engine unit tests. The debug demo session cards ("Morning run") and real workout titles built from the `Sport` enum are mapped at display time in increment 6b. |
| Training: TREINAR hub, sport selector, activity cockpit (controls, route card, map modes, GPS quality, live monitor and metrics, completion overlay, watch feed), routes hub, route detail, train plan, guided workout (prep, active set, rest, completion), training center and LiveKit panel, fight mode, music bar | pt-PT/en string resources (increment 6b). Stable values stay in data: `WorkoutSport.wireKey`, `OutdoorTrackingPhase`, `GpsQualityResolver.label`, `AdaptiveTraining` sentences, telemetry cell keys (colour semantics). The QA hooks `outdoor_phase_value` and `outdoor_accepted_points` keep the raw machine value for `OutdoorMapE2EInstrumentationTest`. Still English: guided plan catalog names and purposes, sport registry names below the group level (E-Bike Ride, Elliptical...), the technical DADOS line (load, acwr), MapLibre's own accessibility text. Maestro `v12_ia_*` flows accept the pt-PT labels. |
| Coach app screens | pt-PT/en string resources (increment 7): new `:coach` `values/` (pt-PT) and `values-en/`, 17 coach UI files, nav labels mapped at display time (`CoachCopy`), counts as plurals, fixture greeting salutation translated. Payment/connect status codes and enum names stay as stable ids. `StringResourcesParityTest` checks coach key and plural parity and guards the coach UI files. Screenshotted after increment 9 (coach onboarding also pt-PT) with the LOCAL_DEMO coach persona; inbox message kinds, UNREAD, the realtime CONNECTED code and the TRAIN label were still English there and are pt-PT since increment 10c through `CoachCopy` display mapping (wire values unchanged). Still English: LOCAL_DEMO fixture content (message text, sender "You"). |

Note: the web keeps honouring `Accept-Language`; Android now ignores the system language until the athlete picks one in Settings, because the owner asked for pt-PT by default.

## 4. Navigation

| Item | Web | Android | Parity |
| --- | --- | --- | --- |
| Primary dock | `getShellNavItems`: Feed, Mapa, [Treinar FAB], Ascend, Perfil | `AthleteDest.bottomTabs`: Feed, Map, [TRAIN FAB], Ascend, Profile | Same destinations and order. Labels were English on Android; pt-PT after increment 1. |
| Full menu | `lib/shell/authenticated-ia.ts` FEATURES: one list for the desktop side rail and the mobile `Mais` sheet, with a route-coverage test | No full menu. A left "Discover" sheet on Feed lists a different, partly unimplemented set (Find a Specialist, Following, Saved, Records, Goals, Help) with English copy | Aligned in increment 2. `AthleteMenu.items` (android/athlete/.../navigation/AthleteMenu.kt) is the single Android list, with the web group order (Hoje, Nutrição, Treino, Pessoas, Conta) and the web labels. It opens from the same bottom-left `Mais` pill as the web, into a `Mais destinos` bottom sheet. Web entries with no Android screen are listed in `WEB_ONLY` with a reason; Android-only entries (Diário, Sono, Percursos, Treino guiado, Plano de treino) in `ANDROID_ONLY`. `apps/web/lib/shell/menu-parity.test.ts` fails when ids, groups or pt/en labels drift; `AthleteMenuTest` fails when a destination is neither in the menu nor excluded. The old Feed "Discover" sheet still exists and is still English (remaining). |
| Drawer rule | n/a | `AGENTS.md` section 6 forbids a navigation drawer (Material 3 Expressive) | The Android `Mais` entry must be a bottom sheet, not a drawer. |
| Guest path | n/a | Guest screen shows only `Continuar` (to sign-in / create account). | Increment 8a removed `Continuar sem conta`: it opened an anonymous session (or failed with provider unavailable on Firebase builds) and then landed on the same sign-in screen, because every shell needs an account. There is no guest product surface to make it work, so it was removed rather than kept as a dead end. |

## 5. Core screens

| Screen | Web (desktop / mobile) | Android | Main gaps |
| --- | --- | --- | --- |
| Welcome / sign-in | Two-column marketing layout on desktop. Mobile header overlap, "Começar" wrap and logo under the language pill fixed in increment 5 (auth shell now uses the same nav offset as `fc-marketing-hero`). Social buttons Google, LinkedIn, Microsoft, Apple | Full-bleed cinematic splash with one lime pill CTA, then a centred auth card (email, password, Google, Apple) | Different structure (web marketing page vs Android splash). Provider sets differ (web has LinkedIn and Microsoft). |
| Home / dashboard | Not captured (needs session) | Ascend: readiness and load rings, readiness card, sport session card; pt-PT since increment 6a | Pending web capture. |
| Map | Not captured (needs session) | MapLibre map with spot sheet; search, filters, empty and error states pt-PT since increment 6a | Pending web capture. |
| Community | Signed-out page with marketing header; honest empty states now localized (increment 5) | Embedded in Feed (stories, chips, posts) | Different IA: web has a standalone community page, Android merges it into Feed. |
| Pricing | Public page | No pricing screen (Coach upsell lives in Profile) | Web only by design. |
| Profile / settings | Not captured (needs session) | Profile command surface, experience switcher, Coach upsell | Pending web capture. |

## 6. Plan and status

1. Android pt-PT default with string resources and a parity test. Done in increment 1 (ab783c6).
2. Android `Mais` menu built from one list that mirrors the web FEATURES ids, plus a cross-platform parity test. Done in increment 2 (b69b5f0). The Feed "Descobrir" sheet is a separate feature that the web also has; it is kept and translated in increment 4a.
3. Token drift: check every `COLOR_TOKENS` entry that has a `--eos-*` variable, and move web radii into `packages/design-tokens` so Android gets them through the generator. Done in increment 3 (33c073f).
4. Android hard-coded English: feed, community and Discover sheet in 4a (80b18c8); settings, profile and shared design-ui pickers in 4b (068da6d). Still English: map, dashboard, training, tier progress, post-type chips, coach screens.
5. Web mobile marketing header overlap on sign-in, nav pill wrap, and English status copy on community and sign-in. Done in increment 5.
6. Capture web authenticated screens once a demo-mode server or a test session is available, then align dashboard, map and profile layouts. Skipped for now (no session; the owner asked not to sign in as him).
7. Android dashboard, map, tier progress, post-type chips and chip accessibility in pt-PT. Done in increment 6a.
8. Android training screens in pt-PT: done in increment 6b. Also fixed there: starting an outdoor session crashed the app (`MapLibreConfigurationException`) because `MapLibreRouteMap` created its `MapView` before `MapLibre.getInstance` ran; the factory now initialises MapLibre first. Coach app in pt-PT with coach lint: done in increment 7. Increment 8a removed "Continuar sem conta" (see Guest path). Increment 8b: `maestro/scripts/adb-e2e-hardening.ps1` accepts English and pt-PT labels, launches the debug package, writes screenshots under `docs/qa/screenshots/adb-e2e` in its own checkout (it used to write into another checkout), signs in only with LOCAL_DEMO persona parameters and has a `-SelfTest` mode. Increment 8c: the floating `Mais` pill was drawn by `AthleteScaffold` above the NavHost, so it sat on top of the open Feed "Descobrir" sheet; the sheet now reports its open state through `LocalAthleteOverlayState` and the scaffold hides the pill while it is open (no layout change). Screenshots: `android-feed-descobrir-open-no-mais-pt.png` / `android-feed-descobrir-closed-mais-back-pt.png`. Increment 8d: the 41 sport registry disciplines below group level (E-Bike Ride, Elliptical, ...) show pt-PT/en names through `AthleteCopy.sportRes`; ids in `:sports` are unchanged and `StringResourcesParityTest.everyRegistryDisciplineHasLocalizedName` fails if a new registry id has no label. Increment 8e: the bundled guided plan catalog (6 plans) shows pt-PT/en names, purposes, difficulty/intensity, structure steps and exercise names through `GuidedPlanCopy` (display-time, keyed by stable plan ids and catalog text; server or custom plans fall back to their own text). Still English: plan `outcome`/`zenithNote` fields are not shown on these screens; muscle groups and equipment keys are not displayed.

Open findings from the increment 9 screenshot pass, all fixed in increment 10:

- 10a (e7b22f5): Rowing, Yoga and the combat disciplines (registry ids defined outside the Spec list) show pt-PT names (Remo, Ioga, Boxe, Jiu-jitsu brasileiro...). The parity test now also collects `SportId.of` and `CombatCatalog` ids.
- 10b (8745964): opening a plan card failed to load because TRAIN PLAN sent catalog plan ids (e.g. `plan_upper_push_v2`) to `athlete/training/{sessionId}`, the scheduled-session route. Cards now open `athlete/workout/plan/{planId}` (`GuidedPlanLaunch`), which prepares the guided workout and selects that plan unless a live session would be replaced. `AthleteNavContractTest` covers the route and the selection rule. The shared AthleteLoad error/timeout copy and the `EliteErrorView` retry, state and icon labels are pt-PT/en resources.
- 10c (2363c5f): coach inbox kinds, UNREAD, realtime link state and TRAIN label in pt-PT (see Coach app screens). `CoachCopyTest`.
- 10d (e22c94c): coach onboarding prefilled a fixture person name for every account. It now starts empty and only takes the signed-in account's identity profile name (never the saved onboarding payload, which older builds filled with the fixture name). `CoachOnboardingPrefillTest`. Not re-screenshotted: the demo coach account has already finished coach onboarding and resetting it would mean clearing app data and signing in again.

Still English after increment 10: the "ATHLETE OS" system label on training screens, LOCAL_DEMO fixture content (feed posts, coach messages, the coach profile name in the local coach fixture), the legacy Sports Intelligence screen, the "selected" suffix in bottom bar accessibility labels.

## 7. Owner decision 28: bar v2 (deviation from Canva 02)

Recorded 2026-10-08 18:40 PT. Eduardo: "o bottom bar nao precisa ter essa esfera giggante no meio para o persona, e algo mais glassmorphista neomorphism"; chosen option: "Persona sai da barra e fica como um botão pequeno flutuante acima dela, no canto". This supersedes the orb-in-centre part of owner decision 1 and the Canva 02 bar. Canva 02 stays the reference for the orb itself and the radial menu.

| Item | Canva 02 | Implemented (Android athlete + coach, web small screens) |
| --- | --- | --- |
| Bar shape | Full-width dark bar, 56dp orb in the centre slot | Floating pill: 64dp tall, 12dp side and 8dp bottom margins (inside the navigation/safe-area inset), 24dp corners |
| Material | Dark bar, hairline | Frosted translucent glass (Android: Haze blur on API 31+, tinted scrim below; web: `backdrop-filter` with a solid `#0E131E` fallback) plus soft neumorphic depth: dark outer shadow, 1px top inner highlight, faint gradient rim |
| Active item | Voltline icon and label | Raised, embossed 16dp pill (lit top edge, dark drop, faint Voltline tint) with a Voltline icon, label and 16x2 accent |
| Items (athlete) | Feed, Treino, orb, Perfil, Mais | Feed, Treino, Mapa, Perfil, Mais. Ascend/Insights stay reachable from Mais and from the Persona radial (Insights) |
| Items (coach) | Painel, Plantel, orb, Perfil, Mais (web); Android had a centre TREINAR FAB | Web: Painel, Plantel, Sessões, Perfil, Mais. Android: Feed, Painel, Sessões, Ascend, Perfil (Sessions was the centre FAB; Android coach has no Mais sheet) |
| Persona | 56dp orb in the bar | 48dp floating button, bottom-right, 8dp above the bar, inside the safe area. Same code-built orb (Leo/Maya face, Iris ring, idle 2.4 s 1.00-1.06, listening waveform, thinking orbit 1.8 s, speaking glow 1.00-1.12, static under reduced motion) |
| Persona gestures | Tap = Persona, long press = radial | Athlete: tap = radial shortcuts (its centre orb opens the Persona chat), long press / Shift+F10 = Persona chat. Coach: tap and long press = Persona (no radial for coach) |
| Where Persona hides | n/a | Athlete MAP (spot sheet and Voltline routes FAB own the bottom-right) and TRAIN (start/more and best-spot routes buttons); also while the radial or the Mais sheet is open. It stays reachable from Mais there. Scrolling Canva screens (Feed, Ascend, TRAIN on Android) end with a 64dp clearance so the last content scrolls clear of it |

Known limits: content does not scroll underneath the bar on Android (the scaffold keeps a reserve), so the blur mostly shows the plain Floor; on web, pages scroll under the bar. The web glass tint is 92% Floor so labels stay legible where `backdrop-filter` is not rendered: in the headless Chromium used for the evidence captures, even a test element with `backdrop-filter: blur(24px)` injected on these pages showed no blur (a minimal page in the same browser did blur), so the captures show the tint, not the blur. Real-device blur was not verified. The Mais sheet and its menu-coverage test are unchanged.

Evidence: `docs/qa/screenshots/redesign-phase1/bar-v2/` (Android athlete feed, radial open, TRAIN and MAP without Persona, coach; web mobile 390x844 signed in as admin@fitconnect.com).

## 8. Web Canva fidelity (phase 1)

Captured at 390x844, signed in as admin@fitconnect.com on a separate local server (never demo mode), headless Chromium. Side-by-side and overlay against the Canva 01 crops: `docs/qa/screenshots/redesign-phase1/fidelity/web-{feed,train,ascend,map}/`.

- **Feed** (f19d095a): meta line and composer chips localized (`feed-copy.ts`, 6 languages), story row and avatar density matched. The "A tua próxima ação" card uses the localized engine text (136d8112, `nextActionFromToday(res, lang)`), evidence `web-feed-app-next-action-pt.png`.
- **TRAIN** (f14c8d40): `train-copy.ts` (6 languages) for intensity, blocks, band, day letters and the honest empty states "Sem dados" / "Sem ligação"; Phosphor icons.
- **ASCEND** (136d8112): new route `app/(app)/ascend/page.tsx` (AuthGate athlete/admin) renders `AscendZenithScreen` with the Canva header (ASCEND, INTELIGÊNCIA, Sparkle link to /insights) and Phosphor icons. Engine sentences go through `lib/i18n/engine-text.ts` (`localizeEngineText`, 7 sentences x 5 languages; unknown text passes through unchanged). `/ascend` was added to `PROTECTED_PREFIXES` (still requires a session) and to `ATHLETE_APP_PREFIXES`, which only drives the AuthGate demo auto-login and only runs when `NEXT_PUBLIC_DEMO_MODE=true`. `untranslated-keys.test.ts` covers the FEED/TRAIN/ASCEND/intensity tables, the zenith group in every locale and the engine sentences.
- **MAP** (94165692): MapLibre attribution moved above the spot sheet and restyled as a dark pill (`zenith-depth.css`, `.maplibregl-ctrl-bottom-right`).

Known gaps: catalog session names (for example "Upper strength", "Mobility restore") stay English catalog content; deeper TRAIN flows (catalog filters, player) are still English; free-form AI text is passed through, not translated. Headless Chromium does not render `backdrop-filter` on these pages, so the captures show the 92% Floor tint, not the blur (see section 7).

## 9. Wear OS: pt-PT / en / es, tile fix, Inter

Wear copy lives in one pure-Kotlin table, `WearCopy` (`WearStrings` for pt, en, es), read by the composables, the tile, the complication and the ongoing notification through `WearCopy.current()` (device locale). Pure helpers default to English so existing tests keep their assertions. Covered: readiness and heart-rate panes, the session controls, fight-mode headlines, companion link states, metric-ring accessibility descriptions, the tile (including the honest "SESSION · NO HR" footnote instead of "SESSION · NO FAKE HR", and "SESSÃO NOUTRO DISPOSITIVO" instead of "OWNERSHIP"), and complication short text (values kept to 7 characters). Missing data stays honest: "SEM DADOS" / "SIN DATOS" / "DATA SOURCE REQUIRED", never a fabricated number.

`WearCopyParityTest` (5 tests) asserts the three languages cover the same fields and that pt and es differ from English except the allowlist (ASCEND, HEALTH SERVICES).

The tile layout is now a centred box with 24dp side padding and centred text, so captions sit inside the round bezel instead of the top-left corner. Inter (the same `inter_*.ttf` files as `:design-ui`) is the Wear Compose typeface through `eliteWearTypography()` in `WearTheme.kt`.

Evidence: `docs/qa/screenshots/redesign-phase1/wear/` — app home, home scrolled, readiness pane, heart-rate pane and the tile, in pt-PT, en and es, plus `wear-locale-grid.png`. Captured on the round AVD `fitconnect_wear_round` (Wear OS Large Round, 454x454, `hw.lcd.circular=true`, system image android-34/android-wear). The tile previews were forced with the Wear debug surface broadcasts (`DEBUG_SURFACE add-tile`, `DEBUG_SYSUI show-tile`); the home shots show the system round bezel cropping the bottom edge button, which is the Wear shell behaviour on a round display.

Checks: `:wear:testDebugUnitTest` 22/22 (0 failures), `:wear:assembleDebug` OK, `:wear:lintDebug` exit 0. iOS / watchOS: NOT_VERIFIED.
