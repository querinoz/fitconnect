# Redesign phase 1 — Canva fidelity log

Method: the phone frame is cropped from the Canva board (`fitconnect-design/canva/0x-*/page-1.png`) and upscaled
to the app capture size (emulator 1080x2400, 411dp wide). We then make a side-by-side (`*-side.png`, Canva on the left,
app on the right) and a 50% overlay (`*-overlay.png`). Images are downscaled 50% for the repo.
Android = `com.fitconnect.android.debug` on emulator-5554, LOCAL_DEMO user tomas@fitconnect.demo.
iOS / watchOS: NOT_VERIFIED.

## Canva 02 — bar, orb and radial menu (Android)

Matched:
- plain Floor #070B14 background. The navy gradient and the repeated "F" watermark are removed (AthleteScaffold no
  longer draws EliteCinematicBackground or HoneycombAtmosphere).
- bar: Feed, Treino, orb, Perfil, Mais. 64dp tall with a 1px top hairline. 56dp orb raised 6dp.
- orb: persona face (Leo/Maya vector illustration, not a real person) inside an Iris #6C63FF glowing ring.
  Idle pulse 2.4s (1.00–1.06), listening = Telemetry waveform, thinking = 1.8s orbit, speaking glow 1.00–1.12.
  Reduced motion freezes it.
- radial: Treino (top), Nutrição, Sono, Definições (bottom), Insights, Recuperação, with a dashed guide ellipse.
  Button 0.24W, orb 0.36W, centred at 45.8% of screen height. Close X below. Labels 14sp semibold.
- glass: dark translucent #0F141F cards, 1px light rim, soft top highlight (not milky).

Remaining differences (accepted, within data/platform reality):
- the Canva face is a photo; ours is a generated vector illustration (no photo with provenance is available).
- the Canva board says "Configurações" (pt-BR); we use pt-PT "Definições".
- the status bar height differs (Canva 47pt notch frame vs the emulator status bar).

## Canva 01 — Feed (Android)

Matched:
- header: avatar + FEED + people icon + bell with badge. No wordmark.
- stories: "Adicionar story" (Voltline + badge), "Tu", then real post authors. 56dp ring circles. "VER TUDO".
- the "Para ti / Desporto / Criar" chip row is removed.
- activity card: avatar, name, sport icon, "sport • há X h", bookmark (wired to save/unsave). Then title, a stats row
  laid over the top of the photo, the photo filling the lower card, and a kudos footer on the photo with the comment count.
- "A TUA PRÓXIMA AÇÃO": workout name, sport • duration • type, a goal line with a Voltline target icon,
  a Voltline sparkline when there is history, and a full-width "Iniciar treino" pill with a filled play icon.
- density: gutter 24, card radius 16, padding 16, labels 10sp caps, body 13sp.

Remaining differences (data reality, no fake data):
- there is no route polyline over the photo, because posts carry no GPS route.
- the kudos avatar stack only appears when real reactor ids exist; otherwise a clapping-hands icon is shown.
- the sparkline is hidden when there are fewer than 2 completed sessions.
- the viewer avatar shows an initial when the profile has no photo.
- the Canva "more (⋮)" button is not added (it would have no action yet).
- the LOCAL_DEMO session title "Threshold intervals" is seed data (English in the demo catalogue).
