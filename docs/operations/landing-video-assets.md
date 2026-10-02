# Landing video assets — manifest and licence ledger

Canonical record of every photographic / video asset the landing (`/`) may use. Code reads the
licence state from `apps/web/lib/landing/scene-journey.ts → SCENE_VIDEOS`; this file is the human
ledger behind it. **An asset whose rights cannot be established is not shipped.**

**Status (2026-09-25): H14 = ASSET_REQUIRED.** No footage or photography with a recorded commercial
licence exists. `SCENE_VIDEOS` is empty, so every scene renders its original telemetry art
(`components/landing/zenith/scene-art.tsx`, served as `/zenith/scene/<id>.svg`). The video engine,
loading plan, mobile renditions, posters and licence gate are built and tested; adding a clip needs
only the files and one record.

## Why nothing was sourced in this run

| Route | Result |
| --- | --- |
| Generated original footage (Everygen / other generators) | Account has no active plan (image generation returned *purchase a plan first*). Buying credits is an owner cost decision. |
| Licensed stock (Getty, Shutterstock, Adobe Stock, Artgrid, Storyblocks) | Paid licences — owner purchase. Hosts are also outside the sandbox allowlist. |
| Free-licence libraries (Pexels, Pixabay, Mixkit, Coverr) | Hosts outside the sandbox allowlist, and a mixed set of unrelated clips fails the art direction below (*one production house, not a stock collage*). Only acceptable if one coherent set is found and each clip's licence page is archived. |
| Owned material / commissioned shoot | The right answer for a campaign that must look like one production. Owner decision (H14). |

## Scene list (registered sports only)

Every clip maps to a sport in `lib/sport-intelligence/sport-registry.ts`. The brief's *motocross*
is not a registered sport — the owner chose **mountain biking** for that leg. **Surf** is not
registered; it is not shown (the water legs are swimming and rowing) until the product models it.

| Scene id | Sport (registry) | Carries chapter | Shot (one campaign) | Desktop file | Mobile file | Poster | Source | Licence | Usage rights | Resolution | Duration | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| run | RUNNING | 01 hero · 02 | Blue-hour coastal road, low tracking shot, runner mid-stride right third, breath visible | `run-1920.mp4/.webm` | `run-720x1280.mp4/.webm` | `run-1920.avif` / `run-720x1280.avif` | — | — | — | 1920×1080 / 720×1280 | 6–8 s loop | ASSET_REQUIRED |
| football | FOOTBALL | 03 Feed | Floodlit elite training pitch at night, ball strike, low tracking | `football-*` | `football-*` | `football-*` | — | — | — | same | 6–8 s | ASSET_REQUIRED |
| swim | SWIMMING | 04 Recovery | Dark pool, over-under water line, caustics, stroke rhythm | `swim-*` | `swim-*` | `swim-*` | — | — | — | same | 6–8 s | ASSET_REQUIRED |
| tennis | TENNIS | 05 Train | Court-level camera, serve toss back-lit, shoe slide, long shadow | `tennis-*` | `tennis-*` | `tennis-*` | — | — | — | same | 6–8 s | ASSET_REQUIRED |
| ride | CYCLING | 06 Map | Dawn switchback, telephoto, wheel detail then rider small in frame | `ride-*` | `ride-*` | `ride-*` | — | — | — | same | 6–8 s | ASSET_REQUIRED |
| lift | STRENGTH (and BODYBUILDING) | 07 Nutrition | Industrial gym, plates, chalk in a light beam, controlled lockout, shallow depth | `lift-*` | `lift-*` | `lift-*` | — | — | — | same | 6–8 s | ASSET_REQUIRED |
| mtb | MOUNTAIN_BIKING | 08 Intelligence · 09 Ecosystem | Low tracking shot on a dusty descent, acceleration, terrain moving past | `mtb-*` | `mtb-*` | `mtb-*` | — | — | — | same | 6–8 s | ASSET_REQUIRED |
| bjj | MARTIAL_ARTS (discipline `bjj`) | 10 Ascend · 11 Coach | Mat-level camera, grappling rotation, dramatic side light | `bjj-*` | `bjj-*` | `bjj-*` | — | — | — | same | 6–8 s | ASSET_REQUIRED |
| court | BASKETBALL | 13 World | Outdoor court at night, dribble to jump, single hard light | `court-*` | `court-*` | `court-*` | — | — | — | same | 4–6 s | ASSET_REQUIRED |
| fight | BOXING | 13 World | Dark gym, rim-lit boxer, combination on pads, sweat spray | `fight-*` | `fight-*` | `fight-*` | — | — | — | same | 4–6 s | ASSET_REQUIRED |
| row | ROWING | 13 World | Single scull on a mirror lake at first light, fog, long wake | `row-*` | `row-*` | `row-*` | — | — | — | same | 4–6 s | ASSET_REQUIRED |
| summit | HIKING (outdoor / endurance) | 12 Devices · 13 World end · 14 Start | Ridge at sunrise, athlete cresting — every line converges | `summit-*` | `summit-*` | `summit-*` | — | — | — | same | 6–8 s | ASSET_REQUIRED |

## Art direction — one production house

One grade for everything: obsidian shadows (floor `#070B14`), cool blue-hour ambience with one warm
practical, **Voltline never in the image** (it belongs to the UI), 35 mm feel, shallow depth of field,
fine grain, anamorphic-wide framing, anonymous athletes (faces turned or motion-blurred), no logos,
no text, same subject scale and camera height family across sports. Each frame keeps a calm area
for type (left 45 % desktop, top 40 % in the portrait crop). Camera moves: slow tracking or locked
low angle — never handheld shake. Background loops: seamless, no audio.

## Encoding (one command per licensed master)

```bash
scripts/landing-encode-video.sh <master> <scene-id> [focal-x 0..1] [start-s] [duration-s]
```

Produces H.264 High (`+faststart`, 2 s GOP, CRF 24/27) and VP9 WebM (CRF 34/37) for 1920×1080 and a
dedicated 720×1280 portrait crop around the focal point, AVIF poster stills, strips audio (and fails
if any audio track remains), prints file sizes and the `SCENE_VIDEOS` entry. Verified on a synthetic
4K master in this environment (outputs probed: h264 1920×1080 6.0 s, vp9 720×1280 6.0 s, no audio).
Budget per clip: desktop ≤ 2.5 MB, mobile ≤ 1.2 MB; drop the WebM if it is not smaller than the MP4.

## Loading behaviour (implemented — `components/landing/zenith/scene-engine.ts`)

- Nothing but the art is in the first HTML: `<video preload="none">` without a source.
- Active scene: attaches the rendition for the screen (portrait crop on phones, WebM where VP9 plays),
  shows the poster still once decoded, plays; the clip fades in only once frames are playing.
- The first clip loads alone; once the reader scrolls, the next scene gets its source
  (`preload="auto"`, paused). Previous: paused, buffer kept. Everything else: source removed so the
  browser frees it. One clip plays at a time; at most three hold a source.
- The first scene's poster is a prioritised `<picture>` (AVIF, mobile/desktop) in the first HTML, so
  once footage exists the LCP is a ~5–12 KB still, not the video.
- Reduced motion, Save-Data: no video at all (art only). Hidden tab: paused.
- Sport World climax (rapid cycle): all clips paused; the cycle runs on art and posters.

## Verified with temporary fixtures (2026-09-25, removed afterwards)

Three synthetic clips (run / football / swim) were encoded with the script, registered as cleared
**test fixtures** in a local build, measured, then deleted (`SCENE_VIDEOS` is back to `{}`, no files
under `public/zenith/landing/video/`). Real Chromium, `next start`, `DEMO_MODE=false`:

| Check | Result |
| --- | --- |
| 390×844 first load | only `run-720x1280.webm` + its AVIF poster requested; 1 clip playing |
| Scroll to Feed | football plays; run held; swim warmed — 1 playing, 3 attached |
| Scroll to Train (no clip) | nothing playing; distant sources detached |
| Back to top | run plays again from its kept buffer |
| 1440×900 | desktop 1920×1080 WebM renditions instead of the mobile crop |
| Reduced motion · Save-Data | **0** media requests, art only |
| Lighthouse with footage | mobile 83 / 84 / 85 (LCP 3.8–3.9 s — unchanged vs. no footage), desktop 99 |

## To clear a clip

1. Keep the licence (contract / invoice / licence page archive) with the owner.
2. Encode with the script; commit the files under `apps/web/public/zenith/landing/video/`.
3. Paste the printed record into `SCENE_VIDEOS` and fill `status: "cleared"`, `source`, `licence`,
   `reference`, `clearedOn` (ISO date). `clearedVideo()` refuses anything incomplete, hot-linked,
   longer than 12 s or without a mobile rendition (`lib/landing/scene-journey.test.ts`).
4. Update the row above from ASSET_REQUIRED to CLEARED with the same facts.
