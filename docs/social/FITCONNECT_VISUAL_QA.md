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
## Zenith pass 2026-10-24 (evening): web Perfil parity + coach honesty + test fixes

- Web /profile and /coach/profile follow mockup 18 through the shared ZenithProfileBody component: title with a compact "Menu completo" pill, identity card, devices card (athlete only), menu rows (athlete: Conexões, Metas, Definições, Privacidade; coach: Atletas, Sessões, Receita, Mensagens, Notificações, Definições), experience switcher below. The web level/XP bar is left out because the web has no real source for it. Captures: web-mobile-profile-v4, web-mobile-coach-profile-v4, sbs-web-profile-athlete-coach-v4.
- The experience switcher on web is now localized pt/en/es (it was hard-coded English).
- Android coach Inteligência desportiva: "Readiness 72 · trend · ACWR" and "Load risk" came from DefaultCoachSportsFacade feeding a fixed synthetic LoadSeries and ReadinessInputs, not real athlete data. They are replaced with "Sem dados de atletas ligados para esta modalidade." The seeded demo documents (threshold-warmup.pdf, drill-video.mp4) are hidden in local demo and an empty state is shown instead. Capture: android-coach-profile-v5-bottom.
- vitest: the 3 failures were caused by this Zenith work. tokens-sync: eaffbd37 set the CSS glows to 0.14/0.16, so packages/design-tokens now matches. menu-parity: the Android pt labels changed in 1f7ae28e and 49f85749, so the web pt labels now match ("Ascend · Painel", "Modo combate", "Análises").
- Checks: web tsc clean. vitest: 1221 passed, 11 skipped, 0 failed. Android athlete unit tests rerun with --rerun (85 tests, 0 failures). Coach and design-ui unit tests pass. installDebug OK. CI is unavailable.
## Zenith pass 2026-10-24 (night): screens 01-09, 20-23, coach es

- 01 Splash (Android e1994666): tagline "O teu mundo desportivo, num só lugar." plus a "Já tens conta? Entrar" link (logged-out only) that goes straight to sign-in. No artificial delay was added. Capture: android-splash-v1 / sbs-android-splash-v1.
- 02-04 Onboarding (Android): new pre-auth IntroPager, 3 pages (Treina melhor / Conecta a tua saúde / Explora a comunidade), bundled photos, dot indicator, Seguinte/Começar plus Saltar. The copy promises only shipped features (plans and workout metrics, Health Connect, feed and spots). Nothing is persisted locally. It replaces the old guest FoundationScreen. The post-sign-in athlete setup onboarding is unchanged. Captures: android-onboarding-1..3-v1 + sbs.
- 05 Login (Android): flat Zenith layout (no honeycomb, glass card, theme picker or intro gating), lockup, Bem-vindo, 12dp field gap, 44dp show/hide password, "Esqueceste a palavra-passe?", "ou" divider, Google/Apple shown only when identity core is configured, "Não tens conta? Regista-te". Web (97f6bcfe): on mobile the marketing aside and glow blobs are desktop-only, so the form is on the first screen. Web providers stay above the form (existing OAuthRow). Captures: android-login-v1, web-mobile-signin-v1 + sbs.
- 07 Verification/register: Android register/forgot/verify use a back button, shield or mail icon and title. There is no name field because the register contract has none. Web sign-up wizard is now pt/en/es and the simulated "Building your AI profile" step (timer-faked insight) was removed: Goals, Experience, Account. Captures: android-register-v1, android-forgot-v1, web-mobile-signup-v1 + sbs.
- 08 Role selection: not built on purpose. The product contract (unified account, athlete-first, Coach unlocked from Perfil; tests/identity/athlete-first) forbids a role choice at sign-up. Mode switching stays in Perfil.
- 09 Permissions: not built as a wall. Spec 6.4 requires in-context requests. Existing per-flow requests (Health Connect, location, notifications) stay. A permissions-status overview would be a new settings surface, pending a decision.
- 20 Marketplace (web 25bc9bbb): list layout with search, sport chips derived only from live data, one action per coach (profile), price only when the API returns one (no currency assumed), honest empty, error and retry states. The live directory is currently empty, so the empty state is captured. Android has no marketplace screen.
- 21 Marcação: not changed. The booking flow lives on /trainer/[id] and cannot be exercised while the directory is empty. No slots were invented.
- 22 Persona chat (web): pt-PT/en/es, pt-BR greetings and NOT_CONNECTED/engineering copy replaced, 3 free-text suggestions sent as messages, the "unknown" freshness tag hidden. Android has no Persona screen (AthleteMenu marks it "no Android equivalent yet"). 23 Voice not changed.
- Coach module values-es (801a9327): 321 entries, key parity with pt/en.
- Checks: Android app, coach and design-ui unit tests plus installDebug pass (StringResourcesParityTest updated for the new tagline). Web tsc clean. vitest: 1222 passed, 11 skipped, 0 failed. e2e helper signUpAthlete was updated for the 3-step wizard but not run (GitHub Actions blocked, no local e2e run).
## Zenith pass 2026-10-25: Ajuda (26)

- Web `/help` (new app/(app)/help/page.tsx): FAQ (5 accordion items, only about shipped features: Atleta/Treinador switch in Perfil, connecting devices, why "Sem dados", language/theme, privacy), "Enviar email ao suporte" via `mailto()` with FITCONNECT_CONTACT_EMAIL, and Legal links to /privacy and /terms. pt-PT default, en/es. Added a Menu completo entry "help" (group account, Ajuda/Help/Ayuda) and "/help" to the server protected prefixes.
- Android: shared `ZenithHelpScreen` in design-ui (strings dui_help_* in pt/en/es). Mail opens via ACTION_SENDTO, legal pages via ACTION_VIEW on https://fitconnect-phi.vercel.app/privacy|terms. Athlete: AthleteDest.HELP (`athlete/help`, deep link fitconnect://app/athlete/help) and AthleteMenu item "help" (parity with web). Coach: CoachDest.HELP (`coach/help`). Dead links fixed: athlete Feed side-sheet "Ajuda" and coach Feed side-sheet "Ajuda" used to open Perfil and now open Ajuda.
- Not built: "Reportar um problema" from the mockup, because there is no reporting backend; the support email covers it.
- Captures: android-help-v1, -open, -bottom; web-mobile-help-v1, -open (each with sbs-*, mockup 26).
- Checks: web tsc clean; vitest full run 1222 passed, 0 failed after adding /help to protected prefixes (the route-protection test caught the gap). Android design-ui, athlete, coach and app unit tests plus installDebug pass.

## Zenith pass 2026-10-25 (cont.): Android Persona (22), EN scan, Wear round

- 22 Persona (Android): new athlete screen `athlete/persona` (PersonaChatScreen) on the real POST /api/persona/chat (Firebase bearer via OkHttpApiClient). Leo/Maya picker, 3 suggestions sent as messages, user/assistant bubbles, "A pensar…" while waiting. Honest states: local demo session or 401/403 shows "A Persona requer uma conta real" with input disabled (nothing sent, nothing invented); other failures show an error with "Tentar outra vez" (resends the last message). Menu completo now has Persona (removed from WEB_ONLY, so web/Android parity holds). pt/en/es. Capture: android-persona-v1 + sbs (demo account, so the requires-account state). A live reply was not exercised: no real-account Android session and the :3002 API was not running.
- Leftover EN (Android): 40 hard-coded EN UI literals moved to pt/en/es resources in Programs, Sports, Daily activity, Performance vault, Telemetry, Nutrition and Discover. Left as is: proper nouns (Health Connect, FITCONNECT WATCH, martial-art names), local-demo seed titles in repositories, the debug-only Crashlytics card, and 3 templated lines (Discover price tier/booking header, Nutrition subtitle, Telemetry HC SDK line).
- Wear round (fitconnect_wear_round AVD): still open before this pass. The full-width "MAIS" button on the readiness page was clipped by the round bezel. It is now 75% width. Captures: wear-round-v1 (before), wear-round-v2 and v2-bottom (after), sbs-wear-round-before-after.
- Empty-state audit (scan): the screens touched show honest empty/unavailable copy (Sem dados, INDISPONÍVEL, Ainda sem programas, Sem sinais vitais em direto). No new fake values were found in the scanned literals.
- Checks: full web vitest measured this turn: 292 files passed, 2 skipped; 1222 tests passed, 11 skipped, 0 failed. Android athlete and app unit tests, wear unit tests, assembleDebug and install pass.

## Zenith pass 2026-10-25 (cont. 2): real-account Persona, web sign-in providers

- Persona, Android with a real account: blocked. The debug build has no `android/app/google-services.json` (gitignored; the build notes it only matches the release applicationId), so FIREBASE_CONFIGURED=false and the app uses LocalAuthRepository. Signing in with the QA admin on the emulator gives a LOCAL_DEMO session with no Firebase token, so Persona correctly shows the requires-account state. A temporary host proxy :3002→:3001 was used for the API and then stopped.
- Persona, real reply verified on web instead (QA admin, real Firebase session): POST /api/persona/chat returned 200, mode "online", grounded=false. The reply is the rule-based orchestrator fallback (packages/ai), not an LLM. It used pt-BR ("Fala, atleta!") and engineering text (NOT_CONNECTED); now pt-PT, e.g. "Olá! Sou o Leo. Ainda não tenho sensores, dados de saúde, Spots, clima nem transportes ligados, por isso não invento valores." Device replies too. Tests updated (tests/persona/persona-orchestrator.test.ts). Captures: web-mobile-persona-real-v1 (before), v2 (after) + sbs.
- ONLINE badge: it reflects `navigator.onLine` (device network), not a live Persona service health check. Accurate for connectivity, but it is not a service status.
- Web sign-in providers, checked against the Firebase project with createAuthUri (public web key, in-process only):
  - Google: CONFIGURED (provider enabled; code path signInWithGoogle).
  - LinkedIn: MISSING (OPERATION_NOT_ALLOWED; no code path).
  - Microsoft: MISSING (OPERATION_NOT_ALLOWED; no code path).
  - Apple: MISSING (OPERATION_NOT_ALLOWED; no Firebase code path).
  - Email/password: CONFIGURED.
  - Env (root .env.local): NEXT_PUBLIC_FIREBASE_* SET; no LinkedIn/Microsoft/Apple keys.
  The OAuthRow now shows only Google on the Firebase backend (it previously showed four buttons and three answered "method unavailable"). The demo backend is unchanged. Capture: web-mobile-signin-providers-v2 + sbs.
- Sign-up e2e helper: not run. Against local it would create a real account in the live Firebase project, which breaks the no-writes rule. It needs an emulator or a throwaway project.
- Checks: web tsc clean; full vitest 1222 passed, 11 skipped, 0 failed after the test update.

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
