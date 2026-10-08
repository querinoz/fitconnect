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

## Canva 01 — TRAIN (Android)

Matched:
- "TRAIN" title centred, with a sliders icon on the right (it opens the training plan).
- sport row: Voltline ring with the sport icon, "DESPORTO ESCOLHIDO", sport name + caret, "Mudar desporto" pill.
- "TREINO DE HOJE": session name + Iris intensity tag, clock • duration • sport, description,
  full-width "Iniciar treino" (filled play icon) + a round "more" button (opens the plan).
- PRONTIDÃO (270° gauge, Readiness→Telemetry→Iris gradient, /100, band label) and RECUPERAÇÃO
  (value %, band label, hint) side by side, each with an arrow to Recuperação. Demo values carry a DEMO tag.
- "PROGRESSO / Esta semana": Monday–Sunday bars from real completed sessions, "N treinos",
  and dashed outlines for days still ahead.
- "MELHOR SPOT HOJE" card with a navigate button (opens routes when the sport supports GPS).
- live tracking (countdown/running/paused/finish) still uses the existing cockpit; only the idle Train tab changed.
  Test tags kept: athlete_activity, outdoor_start/activity_start (the start button),
  train_change_sport, train_open_plan, train_open_routes.

Remaining differences (data reality):
- there is no distance or level in the meta line: the recommendation engine has no planned distance or level.
- there is no interval bar chart in the today card: the recommendation carries no interval structure.
- "MELHOR SPOT HOJE" is an empty state, because the app has no spot data source yet (the map shows "no spots" too).
  No spot is invented.
- the demo user has no primary sport, so it shows "Desporto não definido" (the engine falls back to Força).
- Maestro flows that use the old `train_nutrition_cta` / `train_adaptation_card` tags are stale
  (they also target the removed `athlete_train_fab`).

## Canva 01 — ASCEND / INTELLIGENCE (Android)

Ascend is its own screen on the DASHBOARD route. You reach it from the radial "Insights" item
and the `fitconnect://app/athlete/dashboard` deep link. The old Hoje HomeScreen stays on the legacy HOME route.

Matched:
- "ASCEND" + "INTELLIGENCE" + sparkle (opens the Persona/AI).
- "EM RESUMO" + "Editar" (opens Definições). Four rings: Prontidão #3DBC62, Recuperação #1EC0C8,
  Sono #9975DE, Carga #40ADDF, each with its value, icon and label.
- "AI INSIGHT" + "Novo": a recommendation derived from readiness/load bands, plus "Ver recomendação →" to the AI.
- "NUTRIÇÃO" + "Ver nutrição": kcal ring + Proteína / Hidratos / Gordura bars.
- "CONQUISTAS" + "Ver tudo": hexagon badges (locked ones are greyed out).
- "DISPOSITIVOS LIGADOS" + "Gerir": the device row with a battery slot.
- four tiles: VFC, FC repouso, SpO2, Temp. pele (see `android-01-ascend-scrolled.png`).

Honesty rules (no fake values):
- LOCAL_DEMO values only show inside a LOCAL_DEMO session, tagged DEMO. Anything else shows "Sem dados".
- nutrition shows the backend's targets (objetivo kcal, macros in grams). Consumption is "—", because logs carry no kcal.
  Offline, everything shows "Sem dados".
- no provider exposes battery, so the battery slot shows "Sem dados". SpO2 and skin temperature come only from
  telemetry samples (SPO2 / BODY_TEMPERATURE).
- the demo achievement titles (a1–a3) are localized; other titles come from the backend as they are.

Remaining differences: the Canva rings card and tiles are ~10% denser, because the frame is 390pt
against our 411dp emulator plus a taller status bar. The hexagon badges use a trophy icon instead of illustrated art.

## Canva 01 — MAP (Android)

Matched:
- the map is a full-bleed screen without the old FITCONNECT premium header.
- glass search pill ("Pesquisar spots, cidades, percursos") + round sliders button (clears the filters).
- sport icon chips: "Todos os desportos" (Voltline selected) + Corrida, Ciclismo, Natação, Caminhada, Força.
- level chips: Todos (Voltline), Mestre, Secreto, Iniciante, Amador, Pro (pt-PT labels; the API ids stay English).
- dark map canvas under a top gradient, plus a bottom spot sheet (drag handle, 24dp glass, Voltline navigate FAB → routes).

Remaining differences (data reality, no invented spots):
- there are no star pins, no user dot and no photo spot card, because the app has no spot data source and no location fix
  on this screen. The sheet is an honest empty state: "Sem spots nesta zona", plus the secret-spot rule
  ("Os spots secretos mostram apenas a localização aproximada"). SpotBottomSheet still never shows exact coordinates
  for secret spots.
- the map canvas is a neutral dark grid, not terrain. The previous route-map empty state ("A tua primeira sessão desenha
  este mapa") was route copy and is not used here.
- there is no re-centre button, because the screen has no location.

## Superseded: Canva 02 bar centre orb (owner decision 28, 18:40 PT)

The bar/orb comparison above documents the Canva 02 bar as it was rebuilt at 4a940626 (Android)
and 7f91d854 (web). Owner decision 28 replaced it with bar v2 (glass pill, no centre orb,
48dp floating Persona). Evidence for bar v2: `../bar-v2/`. The orb itself and the radial menu
still follow Canva 02.
## Web (phase 1)

Captured at 390x844 in headless Chromium, signed in as admin@fitconnect.com on a separate local
server (never demo mode). Each screen has `*-side.png` (Canva crop on the left) and `*-overlay.png`.

- `web-feed/` (f19d095a, next-action card 136d8112): meta line, composer chips and the "A tua proxima acao" card in pt-PT.
- `web-train/` (f14c8d40): intensity, blocks, day letters and the honest "Sem dados" / "Sem ligacao" states.
- `web-ascend/` (136d8112): the new /ascend route against the Canva 01 ASCEND board.
- `web-map/` (94165692): attribution as a dark pill above the spot sheet.

Known gaps: catalog session names and the deeper TRAIN flows (filters, player) stay English; free-form AI text passes through untranslated. The captures show the glass tint, not the blur, because headless Chromium does not render backdrop-filter on these pages.
