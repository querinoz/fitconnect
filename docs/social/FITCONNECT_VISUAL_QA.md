# FitConnect — Visual QA (social slice)

**Date:** 2026-08-17

| Surface | This slice | Evidence |
| ------- | ---------- | -------- |
| Profile 2.0 | Implemented | Code + unit titles. Emulator screenshot **not recaptured** (prior FLAG_SECURE black capture). |
| Community reactions | All `ReactionType` chips | Code |
| Player card | `ElitePlayerCard` tokens | Code |
| Landing | Unchanged | Previous `web-landing-hero.png` |
| Stories / Reels | Not built | — |

Do not claim visual PASS for Profile 2.0 until a new emulator PNG exists.

## 2026-10-24 Android emulator QA (fitconnect_phone, demo tomas@fitconnect.demo)

Captures in /workspace/uploads/zenith-2026-10-24/ (no PII):
- sbs-android-athlete-ascend-v2.png — PASS structure vs mockup 16.
- android-athlete-ascend-sleep-v2 / -recovery-v2 — PASS: Sem dados (seeded demo values removed).
- sbs-android-athlete-recovery-sleep-v2.png — PASS: Zenith ring/tiles, pt-PT, honest empty states (no mockup exists for these screens).
- sbs-android-coach-painel-ascend-sessoes-v2.png — PASS: KPI tiles, pt-PT lifecycle labels (Agendada/Concluída), demo analytics hidden.
- Known gaps: coach Painel header cards still EOS style; coach AI brief text is English from the local repository; Map/Perfil/Conexões/Notificações/Definições/Ajuda not yet redone.
Checks run: :athlete:testDebugUnitTest, :coach:testDebugUnitTest, :app:installDebug. Not run: full suite, iOS, e2e, web build (GitHub Actions blocked).

### Update 2026-10-24 17:00 (Europe/Lisbon)
- Coach Painel: Zenith header + Agora card; seeded AI brief hidden in demo (590c22e5). Capture android-coach-dashboard-v3.
- Perfil (18) Android athlete: Zenith header "Perfil" + name/sessions/goals meta + volt "Menu completo" pill (62f9454b). Capture android-athlete-profile-v2. Hero/switcher sections below still legacy style; coach Perfil and web parity pending.
- Full menu re-captured opaque above the bar; Fight Mode/Insights → Modo combate/Análises (pt-PT, es) (49f85749). Capture android-athlete-full-menu-v4.
- Pending: Agora card buttons, Conexões, Notificações, Definições, Ajuda, TREINO live/summary. Map intentionally skipped (other agent).

### Update 2026-10-24 17:30 (Europe/Lisbon)
| Item | Status | Commit | Capture (zenith-2026-10-24/) |
|---|---|---|---|
| Agora buttons + app-wide calm buttons (flat pill, no glow/sheen) | done | 2e55012c | android-coach-dashboard-v4 |
| Calm headers (no hex badge / honeycomb divider) app-wide | done | 6cec45cf | android-athlete-settings-v2 |
| Notificações (Android) pt-PT, no raw deep links/UNREAD codes, seeded demo inbox hidden | done | 6cec45cf | android-athlete-notifications-v2 |
| Conexões categories/details localized pt-PT/en/es | done | a1fb7d5d | android-athlete-connections-v2 |
| TREINO live/rest/summary: pt-PT phase labels, localized progression, dev effort note removed | done | 0dedda54 | android-athlete-train-live-v2, -rest-v2, -summary-v3 |
| Perfil coach Zenith header; pt-PT string scan fixes | done | c7b8c64c | android-coach-profile-v3 |
| Perfil athlete full scroll (masked email) | reviewed | 62f9454b | android-athlete-profile-v3-s1..s4 |
| Web parity: Definições/Notificações/theme pt-PT | done | 0b2d2a78 | web-mobile-settings-v3, web-mobile-notifications-v3, web-mobile-profile-v2, web-mobile-coach-profile-v2 |
| Ajuda | blocked: no Help screen/route or content contract on Android or web (Feed "Ajuda" link opens Perfil) | — | — |
| Feeling rating on summary | not built: no feeling field in the workout-session contract | — | — |
| Map | skipped (other agent) | — | — |
Known: web /notifications stayed on "A carregar notificações…" during capture (API slow/hanging locally); remaining pt==en strings are proper nouns (sports, brands).

## Zenith pass 2026-10-24 (late): Perfil v4 + notifications diagnosis

- Android athlete Perfil (68dd946b): body follows mockup 18. Identity row (avatar, name, role, level/XP bar), devices card (Wearable/Saúde/Apps), menu rows (Conexões, Metas, Definições, Privacidade), experience switcher moved below. Seeded body metrics, medical and emergency fields are hidden in local demo. Captures: android-athlete-profile-v4-s1..s3, sbs-android-athlete-profile-v4.
- Android coach Perfil (f8872b90): flat identity ZCard, workspace ZMenuRow list replaces the button stack, switcher and appearance moved below. Captures: android-coach-profile-v4-s1..s2. Open item: the Inteligência desportiva cards still show catalog sport surfaces (e.g. Readiness 72) and need a data-source check.
- Web Perfil parity (/profile, /coach/profile): pending.
- Web notifications: not a bug. The dev route compiles on the first hit and takes longer than the 3.5 s capture wait. /api/notifications returns 200 in 679 ms with an empty postgres list, and the page shows "Sem notificações por agora." Capture: web-mobile-notifications-v4.
- Ajuda: blocked until Eduardo confirms its content. Map: skipped (owned by another agent).
- Checks: Gradle coach unit tests and installDebug ran locally. CI is unavailable (GitHub Actions blocked).