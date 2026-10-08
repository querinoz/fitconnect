# Bar v2 evidence (owner decision 28, 2026-10-08)

Floating frosted pill bar with neumorphic depth, no centre orb; Persona is a 48dp floating button at the bottom-right, above the bar. See `docs/design-parity.md` §7.

| File | What |
| --- | --- |
| android-athlete-feed-bar.png | Android athlete Feed, bar v2 + Persona button (emulator, demo athlete tomas@fitconnect.demo) |
| android-athlete-radial-open.png | Persona tapped: radial shortcuts open, Persona button hidden |
| android-athlete-train-bar.png | TRAIN: Persona hidden (start/routes buttons own the corner) |
| android-athlete-map-bar.png | MAP: Persona hidden (spot sheet / routes FAB) |
| android-athlete-profile-bar.png | Perfil active, raised pill |
| android-coach-bar.png | Android coach: Feed, Painel, Sessões, Ascend, Perfil + Persona |
| web-mobile-feed-bar.png | Web 390x844, signed in as admin@fitconnect.com (athlete bar), Feed + Persona |
| web-mobile-radial-open.png | Web: Persona tapped, radial open |
| web-mobile-map-bar.png | Web /map: Persona hidden |
| web-mobile-train-bar.png | Web /train: Persona hidden |
| web-mobile-profile-bar.png | Web /profile: Perfil active |

Web captures come from a local dev server on a HEAD export with NEXT_PUBLIC_DEMO_MODE=false (no demo mode). Headless Chromium did not render `backdrop-filter` on these pages, so the web shots show the 92% Floor tint rather than the blur.
