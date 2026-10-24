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
