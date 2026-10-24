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
- Android Persona (22): built; the live reply path is not exercised (demo account only, local API off).
- The Persona "ONLINE" badge is not verified against a live status.
- Web sign-in provider buttons sit above the form; whether each provider is configured is unverified.
- The e2e helper signUpAthlete was updated for the 3-step wizard but not run.
- Remaining EN: proper nouns, demo seed titles, debug card and 3 templated lines (see matrix).
- Empty-state audit was a literal scan plus the screens touched, not a full screen-by-screen pass.

## Checks (latest)
Web tsc clean; full vitest measured 2026-10-25: 1222 passed, 11 skipped, 0 failed (292 files passed, 2 skipped). Android design-ui, athlete, coach and app unit tests pass; installDebug OK.
