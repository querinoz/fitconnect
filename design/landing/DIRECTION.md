# Landing — Zenith Cinematic · creative + technical direction

Canonical spec for the public landing (`/`). Figma (`ZynrYiAZztfSagbTQZotFA` → page **Landing**), the code (`apps/web/components/landing/zenith/*`) and the assets (`apps/web/public/zenith/landing/*`) all follow this file. When they disagree, this file wins and the other two are fixed.

## 1. The one idea

**FitConnect is one connected intelligence layer for the athlete.** Every signal — sport, training, recovery, nutrition, place — becomes *one next move*.

Headline system (EN; all six locales in `lib/landing/copy-*.ts`, resolved on the server — never in the client i18n bundle):

| Slot | Copy |
| --- | --- |
| Hero eyebrow | `FITCONNECT™ ZENITH` · `ONE APP FOR THE WHOLE ATHLETE` |
| Hero H1 | **Every signal.** / **One next move.** |
| Hero sub | Training, recovery, nutrition and the places you train — connected in one app that tells you what to do next. |
| Primary CTA | Get started → `/signup` |
| Secondary CTA | See how it works → `#how` |
| Final H2 | **Your training,** / **finally connected.** |

Voice: short, athletic, concrete. No "revolutionary", no "AI-powered fitness", no medical language. Every section answers *why does this matter to the athlete?*

## 2. Scroll narrative (story → motion → product → data → athlete → ecosystem → action)

| # | Id | Component | Beat | Energy |
| --- | --- | --- | --- | --- |
| 01 | `hero` | `CinematicHero` | The athlete enters the world: the runner on the scene stage (§10), H1, floating phone (real TRAIN UI), 3 telemetry chips labelled *Product preview*. | slow |
| 02 | `sports` | `SportsPrologue` | *One app. Every sport.* The arc (one athlete → many sports → one intelligence → one ecosystem → FitConnect™), the journey index (sport → the chapter it opens) and the chip rail of the real registry. Replaces the pinned 9-slide scroller (2026-09-25): the sports now run behind the whole page instead of one block. | fast / physical |
| 03 | `how` | `FeedStory` | *See what matters next.* Feed is social-first: stories row + next-action card animate in on a phone. | calm |
| 04 | `recovery` | `RecoveryStory` | *Your data becomes a decision.* DATA → INTERPRETATION → ACTION rail around a large ring. Honest states (connected / not connected). | precise |
| 05 | `train` | `TrainStory` | *Your command center.* Phone grows small→large, workout cards slide in, ring fills. | building |
| 06 | `map` | `MapStory` | *Where you train matters.* Vector map, route draws, Standard / Master / Secret markers, spot sheet. | major moment |
| 07 | `nutrition` | `NutritionStory` | *Fuel is training too.* Goal chips (gain · lose · endurance · energy), sport context, food-data sources. | breathing |
| 08 | `intelligence` | `IntelligenceStory` | *Six inputs. One recommendation.* Streams converge into one action card. | precise |
| 09 | `ecosystem` | `EcosystemStory` | *Connect what you already use.* Orbit with status per integration (live / in development / planned). Text only, no third-party logos. | calm |
| 10 | `ascend` | `AscendStory` | *Progress you can see.* Vertical rail; milestones advance with scroll. | rising |
| 11 | `coach` | `CoachStory` | *Expertise, connected.* Coach is a premium upgrade; the athlete controls consent and scope. | human |
| 12 | `devices` | `DeviceShowcase` | Interactive switcher Feed · Map · TRAIN · Ascend · Nutrition on phone + watch + desktop. | tactile |
| 13 | `world` | `SportWorld` | Emotional reset: filmstrip of sport chapters. *Built for every kind of athlete.* | emotional |
| 14 | `start` | `FinalCta` | Evolved opening scene (summit / sunrise), two CTAs. | confident |
| — | — | `ZenithFooter` | Product · Sports · Company · Legal. | — |

Rhythm: slow → fast → calm → precise → building → peak → breathe → precise → calm → rising → human → tactile → emotional → confident. Never two high-energy sections back to back.

## 3. Sport scene system

`lib/landing/sport-scenes.ts` is data only — every chapter is a record:

```ts
{ id, sport /* SportId from sport-intelligence/sport-registry */, word, headline,
  image: { desktop, mobile, blur /* 24px data URI */, alt }, focal: { x, y } /* object-position */,
  accent /* eos token name */, telemetry: string[] /* labels, never values */ }
```

Chapters (all are **registered sports**; surfing is not in the registry, so the water chapter is rowing):

| Id | Sport (registry id) | Shot |
| --- | --- | --- |
| run | RUNNING | Blue-hour coastal road, low angle, runner mid-stride right third, empty left sky for type |
| ride | CYCLING | Dawn mountain switchback, telephoto compression, rider small right, valley mist |
| football | FOOTBALL | Floodlit pitch at night, strike moment, rain particles in light, low angle |
| court | BASKETBALL | Outdoor court at night, jump toward rim, single hard light, silhouette |
| tennis | TENNIS | Serve toss, overhead back-light, long shadow on hard court |
| swim | SWIMMING | Dark pool, butterfly stroke, caustics, over-under water line |
| row | ROWING | Single scull on mirror lake at first light, fog, long wake |
| fight | BOXING | Dark gym, single top light, rim-lit boxer, sweat spray |
| lift | STRENGTH | Industrial gym, deadlift lockout, chalk dust in a light beam |
| summit | HIKING | Ridge at sunrise, athlete cresting — used by Ascend + Final CTA |
| fuel | (nutrition) | Dark stone surface, prepared athlete meal, raking window light |

**Shipped state (2026-09-25):** no photography source was available to the build (image generation account has no active plan; image hosts are outside the sandbox allowlist), so every chapter ships with **sport telemetry art** (`components/landing/zenith/scene-art.tsx`): the sport's own geometry (track, pitch, court, pool, ring, bar path) drawn as light, plus the athlete's motion trace. It is original, ~3 KB per scene and LCP-safe. The `photo` slot in `lib/landing/sport-scenes.ts` takes real photography later without code changes; the shot list below is the brief for it.

Photographic universe (one grade for all): obsidian shadows (`#070B14` floor), cool blue-hour ambience with one warm practical, **Voltline `#C8FF00` never in the photo** (it belongs to UI), 35 mm lens feel, shallow depth, fine grain, anamorphic-wide framing, anonymous athletes (faces turned or motion-blurred), no logos, no text. Each image keeps a calm area for type (left 45 % desktop; top 40 % mobile crop).

## 4. Layout

Desktop 1440 (max content 1320, 12-col, 24 px gutter; 1600/1920 keep content max and let imagery run full-bleed). Mobile 390 (4-col, 20 px side padding). Section vertical rhythm: 160 px desktop / 96 px mobile; pinned scenes are 300 vh desktop, 220 vh mobile.

Typography (existing fonts):
- Display — Syne 800, uppercase, `clamp(3.5rem, 11vw, 11rem)` hero, `clamp(2.5rem, 6vw, 6rem)` section, tracking -0.03em, leading 0.88.
- Body — Plus Jakarta Sans 400/500, 18/28 desktop, 16/26 mobile, max 36 ch.
- Mono — JetBrains Mono 500, 11 px, tracking 0.28em, uppercase: eyebrows, telemetry labels, section index (`01 / 14`).

Color: floor `--eos-floor`, text `--eos-on-surface` / muted, one accent per section: Voltline (hero, TRAIN, CTA), Telemetry (recovery, map, intelligence), Iris (coach, ecosystem). No blue-first sections, no rainbow gradients.

Surfaces: `ZenithGlass` for chrome only (nav, chips, sheets). Content cards are solid `--eos-surface-container-low` with a 1 px `white/8` hairline — glass is rationed.

## 5. Components (new, `components/landing/zenith/`)

`ZenithDeviceMockup` (phone · watch · desktop; perspective, shadow, reflection; screen = real app capture or live UI replica), `SceneImage` (responsive `<picture>` AVIF/WebP + blur placeholder + focal point), `ScrollScene` (pin + progress via GSAP ScrollTrigger, CSS fallback), `TelemetryChip`, `SectionHeader` (index + eyebrow + title + body), `MagneticButton` (wraps `EliteButton`).

## 6. Motion language

| Kind | Feel | Implementation |
| --- | --- | --- |
| Entry | soft, controlled | opacity + 24 px rise, `power3.out` 0.9 s, stagger 0.08 |
| Sport transition | fast, physical | clip-path wipe + scale 1.08→1 + blur 12→0, 0.6 s `expo.out`, light sweep |
| Data | precise | stroke-dashoffset, linear-to-`power2.inOut`, no bounce |
| Product | smooth, tactile | scrubbed transforms (scale, y, rotateX ≤ 8°) tied to scroll |
| CTA | confident | magnetic pull ≤ 6 px, glow on hover only |

Rules: no animation library on `/` — `landing-motion.ts` (~4 KB) uses IntersectionObserver + one rAF scroll loop and writes CSS variables; it never reads layout while arming, and only chapters near the viewport are measured. Everything renders statically first. Only `transform`/`opacity`/`clip-path`/`filter` animate. No React state per frame. `prefers-reduced-motion` and `html[data-motion="reduced"]`: no pinning, no parallax, no scrub — sections render as static stacked content with a simple fade.

## 7. Product truth ledger (every claim on the page)

| Claim on page | Evidence in repo | How it is shown |
| --- | --- | --- |
| 26 sport profiles | `lib/sport-intelligence/sport-registry.ts` | "26 sport profiles" + chip rail |
| Next action from today's plan | `components/community/feed-next-action.tsx`, `/api/v1/training/today` | Feed chapter |
| Readiness never guessed | TRAIN shows `NOT CONNECTED` without a source | Recovery chapter states it |
| Health Connect (Android) | `android/telemetry/**/healthconnect/*` readers | status: **Android app** (native build unverified in CI here — H4) |
| Strava | `packages/strava-integration`, OAuth routes | status: **Live** |
| Apple HealthKit, Wear OS | `iosApp/FitConnect/Health/*`, `android/wear/**` | status: **In development** |
| Garmin, WHOOP, Oura | env-gated adapters in `lib/integrations/provider-connect.ts` | status: **Planned** |
| Map: Standard / Master / Secret spots, Secret exact position protected | migrations 033–039, `components/map/*` | *Conceptual visualization* label; markers are illustrative |
| Nutrition goals + food data (USDA, Open Food Facts, PortFIR) | `lib/nutrition/sources/*` | Nutrition chapter |
| Coach is a premium upgrade, consent + scope | `docs/architecture/IDENTITY_AND_ACCESS.md` | Coach chapter |
| AI never diagnoses | product rule | Intelligence chapter footnote |

Forbidden: user counts, ratings, testimonials, partner logos, "live" numbers, prices not in `components/pricing.tsx`, anything the table above cannot back. Every mock UI carries a *Product preview* or *Example experience* label.

## 8. Performance + accessibility budget

LCP ≤ 2.0 s (hero AVIF ≤ 160 KB desktop, ≤ 90 KB mobile, `fetchpriority="high"`, preloaded); total landing JS added ≤ 60 KB gz; CLS 0 (all media has intrinsic size); INP ≤ 200 ms. Scenes beyond the viewport load lazily with a 24 px blur placeholder; the next scene is prefetched when its predecessor is 50 % in view. Lighthouse targets: 94 / 94 / 100 / 100.

One `h1`; each chapter one `h2`; decorative media `alt=""` + `aria-hidden`; interactive demos are real buttons with `aria-pressed`; focus ring `--eos-voltline`; 44 px touch targets; AA contrast on every text-over-photo (scrim gradient guarantees ≥ 4.5 : 1).

## 9. Shipped result (2026-09-25, `next build` + `next start`, `DEMO_MODE=false`)

| Check | Result | Evidence |
| --- | --- | --- |
| Chapters | 14 + footer, one `h1`, 13 `h2`, no horizontal overflow at 390 / 430 / 1440 / 1920 | `design/visual-tests/landing/capture.json` + 76 screenshots (incl. reduced motion) |
| Console / network | 0 console errors, 0 failed or 4xx requests at every size | same |
| Accessibility | axe-core 4.11 WCAG 2.2 AA + best practice: **0 violations** at 390, 1440 and 390 reduced-motion (each chapter audited on screen); every tab stop shows a focus ring; reduced motion: 0 running animations, 0 hidden content | `design/visual-tests/landing/a11y.json` (`node scripts/landing-a11y.mjs`) |
| Lighthouse desktop | **99 / 100 / 100 / 100** (LCP 0.9 s, TBT 0 ms, CLS 0) | `design/visual-tests/landing/lighthouse/summary.json` |
| Lighthouse mobile (simulated Slow 4G, 4× CPU, sandbox) | **77–86 / 100 / 100 / 100** (LCP 4.0–4.2 s, TBT 130–390 ms, CLS 0). Same harness on the previous landing (`HEAD`): 84–88 / 94 / 100 / 100. Target 94 **not met** in the sandbox. | same |
| Page weight | `/` 34.9 kB route JS (215 kB first load) · 474 KiB transfer (previous landing: 10.5 kB / 186 kB · 2.5 MB desktop with video) | build log |

Performance work done: off-screen chapters use `content-visibility: auto`; the motion engine arms without layout reads; looping decoration pauses off screen; the hero headline animates with transform only (painted from the first frame). Main-thread work fell from 8.4 s to ~2 s per Lighthouse run.
Next step for mobile ≥ 94: render the chapters as Server Components (copy resolved from the language cookie) so only the nav, the showcase switcher and the motion engine hydrate — the landing is one client tree today because copy comes from the client i18n provider. Re-measure on the Vercel deployment after H2. **Done in §11.**

## 10. Cinematic Sport Scene Engine — one athlete → many sports → one intelligence → one ecosystem → FitConnect™

The landing is no longer *image → section → image → section*. One fixed **scene stage** sits behind every chapter; as the reader moves through the product, the same athlete changes sport underneath it and one **telemetry line** crosses the screen into the next sport.

| Chapter | Sport on the stage (registry id) | Arc |
| --- | --- | --- |
| 01 hero · 02 sports | Running (`RUNNING`) | one athlete → many sports |
| 03 Feed | Football (`FOOTBALL`) | many sports |
| 04 Readiness & recovery | Swimming (`SWIMMING`) | many sports |
| 05 Train | Tennis (`TENNIS`) | many sports |
| 06 Sports Intelligence Map | Cycling (`CYCLING`) | many sports |
| 07 Nutrition | Strength (`STRENGTH`) | many sports |
| 08 Intelligence · 09 Ecosystem | Mountain biking (`MOUNTAIN_BIKING`) — the brief's *motocross*: not a registered sport, owner chose MTB | one intelligence → one ecosystem |
| 10 Ascend · 11 Coach | Brazilian Jiu-Jitsu (`MARTIAL_ARTS`, combat discipline `bjj`) | one ecosystem |
| 12 Devices · 13 World · 14 Start | Summit — every line converges | one ecosystem → FitConnect™ |

Pieces:
- **Data** — `lib/landing/scene-journey.ts`: `JOURNEY` (chapter → sport → arc), `STAGE_SCENES`, `SPORT_HANDOFFS` (the journey index in chapter 02), `threadPath()` (each sport's line: stride, sprints, strokes, rallies, climbs, sets, descent, rounds, summit — illustrations, never data, same point budget for every sport), the **licence gate** and `planVideos()`.
- **Markup** — `components/landing/zenith/scene-stage.tsx`: server-rendered, `aria-hidden`. The runner layer is inline SVG (painted with the first frame, never an LCP image); every other sport is a cached SVG file (`/zenith/scene/<id>.svg`, prerendered by `app/zenith/scene/[file]/route.ts`, colours from `@fitconnect/design-tokens`). The HUD (sport + registry metric labels) and the arc sit in the empty side margins at ≥ 1280 px.
- **Runtime** — `components/landing/zenith/scene-engine.ts`: one IntersectionObserver on a 1 %-high band at the middle of the viewport. When a chapter crosses it, the previous sport's line runs off to the right while the next one draws in, and the background cross-fades. Classes only; CSS does every transition. Outside the Sport World chapter there is no scroll listener and no layout read. Under reduced motion scenes swap without animation.
- **Loading** — only the active sport and its neighbours are requested; the next one is warmed when the page is idle.
- **Journey index** (chapter 02) — `SPORT_HANDOFFS` rendered as a numbered list: which sport carries which product surface, ending on the summit card. It tells the reader, in text, what the stage will do.

### Sport World — the climax (chapter 13)

The one place where the stage follows the scroll position instead of a chapter. While the chapter crosses the screen (`data-zl-world-cycle`), `worldCycleScene(p)` walks `WORLD_CYCLE` — run → ride → football → tennis → swim → bjj → mtb → lift → court → fight → row — with an accelerating ease (`(p / 0.78)²`), so each sport holds the stage for less time than the one before, and from 78 % of the chapter every line converges on the **summit**. The headline word (`p.zl-world__now`, one `data-zl-word` span per sport) morphs with the stage, so the sentence names the sport on screen. Basketball, boxing and rowing appear only here (registry sports without a chapter of their own). The scroll listener exists only while the chapter is within half a screen, reads one rectangle per frame, and attaches every sport's art (~3 KB SVG each) before the cycle starts. Clips never play during the cycle. Reduced motion: no cycle — the chapter keeps its resting scene and the strip of sport cards is static.

### Final chapter — one athlete, one product, one earned CTA

Chapter 14 sits on the summit scene: the arc label reaches *FitConnect™*, the TRAIN phone shows the athlete's next move, and the primary CTA is *Start your journey* (6 locales) — it arrives after the reader has seen every surface, not before.

### Mobile / desktop renditions

Every clip has two renditions: 1920×1080 for ≥ 768 px and a dedicated **720×1280 portrait crop** around the focal point for phones (not a scaled desktop frame), each as VP9 WebM + H.264 MP4, with AVIF posters per rendition. `pickSource()` chooses by `(max-width: 767px)` and `canPlayType('video/webm; codecs="vp9"')`. `scripts/landing-encode-video.sh <master> <scene> [focal-x]` produces all six files from one licensed master.

### Licensed footage (H14)

Video is optional and **licence-gated**: a clip renders only when `SCENE_VIDEOS[scene]` records `status: "cleared"` with source, licence terms, a reference the owner can produce and the clearance date, and the file is self-hosted under `/public/zenith/landing/video/`. No internet footage without clear commercial rights. **State today: `SCENE_VIDEOS` is empty — H14 open — every scene shows its telemetry art.** The engine is complete either way (tested with fixtures):

| Situation | What loads |
| --- | --- |
| Active scene | attaches the rendition for the screen (720×1280 portrait crop on phones, 1920×1080 on desktop; WebM/VP9 where it plays, else H.264), shows its AVIF poster once decoded, plays, and fades in only once frames are playing. The first scene's poster is a prioritised `<picture>` in the first HTML (the LCP once footage exists) |
| Next scene | only after the reader starts scrolling (the first clip always loads alone): attaches its source, `preload="auto"`, paused |
| Previous scene | paused, keeps its buffer for a quick scroll back |
| Any other scene | source detached (`removeAttribute("src")` + `load()`) so the browser frees it |
| Reduced motion · Save-Data | nothing loads; art only |
| Hidden tab | active scene paused |

One clip plays at a time; at most three hold a source. The Sport World climax pauses every clip and cycles on art/posters. Verified in Chromium with temporary synthetic fixtures (then removed) — see `docs/operations/landing-video-assets.md`. To clear a clip: add the file under `public/zenith/landing/video/`, add its entry to `SCENE_VIDEOS` with the licence record, and the test suite (`lib/landing/scene-journey.test.ts`) verifies the gate.

## 11. Shipped result — scene engine + mobile performance run (2026-09-25, `next build` + `next start`, `DEMO_MODE=false`)

The 14 chapters and every product claim of §2–§7 are unchanged; what changed is how the page is built and what sits behind it.

| Change | Before (§9) | After |
| --- | --- | --- |
| Rendering | one client tree (copy from the client i18n provider) | chapters are Server Components; the page is prerendered per locale (`/landing/[lang]`, `generateStaticParams`), and `/` is rewritten to it by `middleware.ts` (`?lang=` → language cookie → `Accept-Language` → `pt`). Six small client islands: recovery demo, map filters, nutrition goals, coach scopes, device tabs, World strip (+ language sync/picker) |
| Landing copy | inside the app `Dict` (shipped to every signed-in page) | `lib/landing/copy.ts`, server-only; `landingZenith` removed from the i18n dictionaries |
| Heavy markup | React tree + flight payload | static strings (`lib/landing/static-markup.ts`, identical output to `renderToStaticMarkup`, tested); sport art and product screens are prerendered files (`/zenith/scene/<id>.svg`, `/zenith/screen/<lang>/<id>.html`) attached near the viewport |
| First load JS (`/`) | 34.9 kB route · **215 kB** | 143 B route · **136 kB** (shared 105 kB) |
| Hero | chapter-owned art | the fixed scene stage (runner inline SVG, painted with the first frame); the HUD and arc run through the whole page |
| Sport chapters | 8 pinned sport panels (scroll-jacked) | removed: the sports now *carry* the product chapters (§10) and chapter 02 is the journey index |
| Lenis / GSAP on the landing | both loaded | Lenis only on fine pointers, no GSAP; touch devices scroll natively |

| Check | Result | Evidence |
| --- | --- | --- |
| Layout | 14 chapters, 1 `h1`, 13 `h2`, **no horizontal overflow** at 375×812 · 390×844 · 430×932 · 1440×900 · 1600×900 · 1920×1080; stage scene = declared scene on every chapter (World captured mid-cycle by design) | `design/visual-tests/landing/capture.json` + 84 WebP |
| Reduced motion | 390×844 + 1440×900: 0 running animations, no cycle, no video | `capture-reduced.json` + 28 WebP |
| Console / network | 0 console errors, 0 failed requests at every size | same |
| Accessibility | axe-core 4.11 WCAG 2.2 AA + best practice: **0 violations** at 390, 1440, 390 reduced; 52 / 56 tab stops, all with a visible ring | `a11y.json` |
| Lighthouse mobile (Slow 4G, 4× CPU, 2-CPU sandbox) | final build **85 · 88 · 91** (LCP 3.1–3.7 s, TBT 120–250 ms, CLS 0); side by side with `HEAD`: new 84–88 (median 86) vs previous 85–89 (median 88). A11y **100** (previous 94) | `lighthouse/summary.json` |
| Lighthouse desktop | **99 · 99 · 100** (LCP 0.8–0.9 s, TBT 0, CLS 0); previous 98 · 99 | same |
| With footage (temporary fixtures) | mobile 83–85, desktop 99 — clips do not move the LCP | same, `docs/operations/landing-video-assets.md` |
| DOM | 1,334 nodes mobile (a 14-chapter page; §9 build: 2,761) | same |

**Mobile 94 is not demonstrated.** In this harness both the new and the previous landing sit on the same LCP floor (~3.7 s for the hero headline over simulated Slow 4G on a shared 2-CPU box — the previous landing measured 94 on Vercel). The remaining lever is the network, not the page: measure on the Vercel preview after the commit (H2) before any further cut to the experience.
