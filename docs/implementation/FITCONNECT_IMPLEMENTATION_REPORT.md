# FitConnect Zenith implementation report (2026-10-24/25)

Scope: bring the app to the Zenith design (spec section 6), web and Android, athlete and coach. Real data only, pt-PT default with en/es. All checks are local because GitHub Actions is blocked. Captures are in /workspace/uploads/zenith-2026-10-24/ (box), each with a side-by-side `sbs-*` against the mockup.

## Delivered (commit, evidence)
| Screen | Platform | Commit | Evidence |
|---|---|---|---|
| 18 Coach Perfil | Android | f8872b90 | android-coach-profile-v4/v5 + sbs |
| Perfil parity | Web | 21e24d35 | web-mobile-profile-v4, coach-profile-v4, sbs |
| 01 Splash, 02-04 Onboarding, 05 Login, 07 Register/Verify | Android | e1994666 | android-splash/onboarding-1..3/login/register-v1 + sbs |
| Coach values-es (321 entries) | Android | 801a9327 | StringResourcesParityTest |
| 05/07 Sign-in, sign-up | Web | 97f6bcfe | web-mobile-signin-v1, signup-v1 + sbs |
| 20 Marketplace, 22 Persona | Web | 25bc9bbb | web-mobile-marketplace-v1, persona-v1 + sbs |
| 26 Ajuda | Web + Android | 65ea88a0 | android-help-v1*, web-mobile-help-v1* + sbs |
| 22 Persona chat | Android | see git log ("Persona") | android-persona-v1 + sbs |
| Leftover EN (40 literals) | Android | same commit | resources pt/en/es |
| Wear round clipping | Wear | same commit | wear-round-v1 / v2 / sbs |

## Not built, on purpose
- 08 Role selection: the athlete-first contract (tests/identity/athlete-first) forbids a role choice at sign-up.
- 09 Permissions overview: Eduardo decided per-feature prompts only.
- 21 Booking: the live coach directory is empty, so there are no real coaches or slots to show.
- 23 Voice: /api/persona/voice is TTS only, with no speech-to-text contract.
- Android Marketplace: no Android screen; Discover covers coach search.
- Ajuda "Reportar um problema": no reporting backend.

## Open notes
- Android Persona (22): built. A real-account reply on Android is blocked: the debug build has no google-services.json, so every sign-in is LOCAL_DEMO. The real reply was verified on web (200, online, grounded=false, rule-based fallback, now pt-PT).
- The Persona "ONLINE" badge is navigator.onLine (network), not a service health check.
- Web providers: Google CONFIGURED; LinkedIn, Microsoft and Apple MISSING (hidden on the Firebase backend).
- The e2e helper signUpAthlete was not run: locally it would create a real account in the live Firebase project.
- Remaining EN: proper nouns, demo seed titles, debug card and 3 templated lines (see matrix).
- Empty-state audit was a literal scan plus the screens touched, not a full screen-by-screen pass.

## Checks (latest)
Web tsc clean; full vitest measured 2026-10-25: 1222 passed, 11 skipped, 0 failed (292 files passed, 2 skipped). Android design-ui, athlete, coach and app unit tests pass; installDebug OK.

## Hosted database: migrations 042 and 044 applied (2026-10-25)

Approved by Eduardo (card t68s532). Project `beuiammeedpovdkmhluw`. 041 NOT applied.

| Migration | Applied (Europe/Lisbon) | Version |
|---|---|---|
| 042_portugal_training_spots | 2026-10-25 01:06:19 (UTC+1) | 20261025000619 |
| 044_spots_community_and_import | 2026-10-25 01:06:30 (UTC+1) | 20261025000630 |

Verified with list_migrations and SQL:
- After 042: training_spots = 1509 (all creator_id fitconnect-osm-seed); training_spots_public = 1509; 042 provenance columns present.
- After 044: all 13 new training_spots columns present; 19 per-sport OSM copies archived via merged_into (nothing deleted); 1490 canonical spots (1486 OSM with external_id); public view = 1490; training_spot_sports = 1509 links.
- training_spot_likes / reviews / photos / spot_import_batches: RLS enabled + FORCED, 0 policies, no anon SELECT / authenticated INSERT. All 0 rows (no invented community data).
- No full OSM import (6,462-spot local dataset) was run against production. No Vercel deploy.

## Production OSM Portugal import (2026-10-25)

Approved by Eduardo (cards t68s540, t69s549). Project `beuiammeedpovdkmhluw`. Importer `scripts/spots/import-osm.mts --region pt-all --target postgres`.
Source: Geofabrik portugal-latest.osm.pbf (md5 853292b0...9e87 verified), OSM base 2026-10-24 21:20 Europe/Lisbon; 65,793 elements extracted.

| Run | Europe/Lisbon | Result |
|---|---|---|
| Dry-run | 2026-10-25 ~01:21 (UTC+1) | accepted 6,475 |
| Apply 1 | 01:22-01:41 (UTC+1) | inserted 4,975, updated 1,408, unchanged 92 |
| Apply 2 (idempotency) | 01:41 (UTC+1) - 01:04 (UTC+0, after DST change) | inserted 0, updated 0, unchanged 6,475 |

Verified (SQL): 6,401 active canonical spots; 0 duplicate (provider, external_id); 64 old 042 seed rows no longer in OSM marked MISSING_AT_SOURCE (not deleted); 36 sports in training_spot_sports; 10 import batches; 0 likes/reviews/photos.
Per region (by last batch): lisboa 1131, porto 1196, algarve 449, centro 1708, norte-interior 667, minho-litoral 221, alentejo 434 (+92 last seen in an overlapping region), madeira 265, acores 312, 042 seed still active 18.
Open: training_spots_public still lists MISSING_AT_SOURCE rows (6,465 vs 6,401 active).

## Migration 045 applied: hide MISSING_AT_SOURCE spots (2026-10-25)

Approved by Eduardo (card t69s559, "Esconder do mapa público"). Applied to `beuiammeedpovdkmhluw` at 2026-10-25 10:31:21 Europe/Lisbon (UTC+0), version 20261025103121.
training_spots_public now also requires `source_status IS DISTINCT FROM 'MISSING_AT_SOURCE'`. Public rows 6,465 -> 6,401; 0 missing rows public; the 64 rows are kept in training_spots (not deleted). security_invoker and anon SELECT unchanged. Rollback: supabase/rollbacks/045_spots_public_hide_missing_at_source.down.sql.

## 2026-10-25 (t71u/t72u): Zenith athlete setup, global calm pass, single worktree

- Athlete setup (Android, 7588ec29): rebuilt in the Zenith style. Back + "Passo N de 6" + thin progress, one title per step, chips, one full-width primary button. Removed the LOCAL_DEMO badge, "SYS.INIT · STEP n/6", "SYS.ONBOARD" loader, and the "Athlete Pro" plan card with simulated billing. Step 5 is now just a preference ("Como queres treinar?"). pt/en/es. Captures: android-athlete-setup-v2-s5, android-athlete-setup-v2-strip.
- Global calm (design-ui, 14ff6f8c): EliteSysLabel hides system-code labels (SYS.*, "... COMMAND", "... LANE", MODULE, PROTOCOL, "... OS"); the remaining overlines use a quiet label style instead of instrument mono. EliteOnboardingProgress has no SYS.INIT. EliteLoading has no SYS.* caption. HoneycombDivider is a plain hairline. HexBadge is round. HexStatus uses a quiet label style. This applies to every athlete/coach screen that uses these components. Coach setup subtitle "Iniciar centro de comando · …" removed.
- Still to review screen by screen: secondary Android screens (Programs, Discover, Settings, Telemetry, Nutrition, coach Athletes/Bookings/Calendar/Revenue/Inbox) and the web equivalents. The Feed "Explorar" tab shows no empty-state text when empty.
- Worktrees: D:\fitconnect-extras, D:\fitconnect-persona and D:\fc-map-wt removed (all HEADs were already on origin). fc-map-wt's uncommitted map e2e work was backed up to %TEMP%\fc-backup-fc-map-wt first. Remaining: D:\fitconnect (protected) and D:\fitconnect-latest. D:\fc-spots-localdb (not a git checkout; local spots DB helper) was left in place.

## Premium glass + neumorphism pass (t74s597, t75u, t76u), 2026-10-25
- Supersedes decision 30 (opaque bar). Bottom bar on Android and web is now a floating frosted-glass pill: 12dp side and 8dp bottom margin, 26dp radius, translucent fill, specular top highlight, deep drop shadow, and a Voltline glow on the TRAIN disc.
- Cards: translucent glass (Figma Zenith System tokens: fill about 6% white over Floor, 10% rim, 20dp radius) with neumorphic depth (dark bottom-right shadow, faint cool top-left highlight, inset rim). Android: `Modifier.zenithNeumorph` in ZenithGlass.kt, ZenithSpec card tokens. Web: overrides at the end of app/zenith-depth.css for .zn-glass, .fc-card, .glass, .premium-surface and .zn-bottom-bar.
- Android Telemetry, Nutrition, Discover and Programs are localized (pt/en/es) and calmed. The Explorar empty state has a title, body and a "Encontrar pessoas" CTA.
- Captures: sbs-android-glass-feed-profile-t76u.png and sbs-web-glass-feed-profile-t76u.png (PII masked).
- Open: the coach screens (Athletes, Bookings, Calendar, Revenue, Inbox) get the glass tokens through the shared components but were not individually recaptured. The Figma file is a token scaffold only, with no per-screen layouts.

### Premium pass, batch 2 (t75u, t76u)
- Web: 11 files had their hard-coded dark solid fills (#0B111C, #0D1522, #090F19, #121826 and similar, plus bg-eos-surface-container) replaced with the `.zn-glass-fill` utility (glass, blur and soft depth). The branded Strava share card and the map components were left alone (export art, and the map agent's area). Vitest: 1222 passed.
- Android: the athlete and coach screens use EliteCard, GlassCard or ZenithCard, which now all draw glass with neumorphic depth. The scan found no remaining solid card fills in athlete/coach.
- Captures: sbs-android-glass-athlete-all-t76u.png (storyboard + Ascend, Map, Discover, Nutrition, Programs, Settings, Telemetry) and sbs-web-glass-all-t76u.png (storyboard + Ascend, /coach, Help, Map, Nutrition, Programs, Settings, Train).
- Blocked: Android coach screens can't be captured because the QA session has no coach plan ("Coach não ativado") and turning it on would be a paid write. On web, /coach shows "Página não encontrada" for this account.
