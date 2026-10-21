# Pages and Screens Inventory

**Audit:** 2026-10-21T09:56:39Z  
**Branch:** `cursor/zenith-gitleaks-perms-0445`  
**Commit:** `16603e5ad95c3fdaa8601665f7eea5f6c7166bc8`  

**Counting method:**  
- Web: every `apps/web/**/page.tsx` (n=60)  
- Android: every `*Screen.kt` under `android/` (n=45)  
- Wear OS: selected Wear surface entry classes (n=7; not every .kt)  
- iOS: every `*View.swift` under `iosApp/FitConnect` (n=28)  

**Total screen/page records in this inventory:** 140

> Status default is `IMPLEMENTED_NOT_RUNTIME_VERIFIED` unless demo markers found. Runtime navigation was not exercised (no browser/device in this audit pass).

## Web (60)

| ID | Route | Group | File | Status |
| --- | --- | --- | --- | --- |
| WEB-001 | /achievements | app | apps/web/app/(app)/achievements/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-002 | /coach/athletes/[id] | app | apps/web/app/(app)/coach/athletes/[id]/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-003 | /coach/athletes/[id]/plan | app | apps/web/app/(app)/coach/athletes/[id]/plan/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-004 | /coach/dashboard | app | apps/web/app/(app)/coach/dashboard/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-005 | /coach/earnings | app | apps/web/app/(app)/coach/earnings/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-006 | /coach/inbox | app | apps/web/app/(app)/coach/inbox/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-007 | /coach/profile | app | apps/web/app/(app)/coach/profile/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-008 | /coach/roster | app | apps/web/app/(app)/coach/roster/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-009 | /coach/sessions | app | apps/web/app/(app)/coach/sessions/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-010 | /coaches | app | apps/web/app/(app)/coaches/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-011 | /dashboard | app | apps/web/app/(app)/dashboard/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-012 | /feed | app | apps/web/app/(app)/feed/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-013 | /inbox | app | apps/web/app/(app)/inbox/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-014 | /insights | app | apps/web/app/(app)/insights/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-015 | /map | app | apps/web/app/(app)/map/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-016 | /martial-arts | app | apps/web/app/(app)/martial-arts/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-017 | /my-coach | app | apps/web/app/(app)/my-coach/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-018 | /nutrition/grocery | app | apps/web/app/(app)/nutrition/grocery/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-019 | /nutrition/meals | app | apps/web/app/(app)/nutrition/meals/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-020 | /nutrition | app | apps/web/app/(app)/nutrition/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-021 | /nutrition/recipes | app | apps/web/app/(app)/nutrition/recipes/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-022 | /profile/coach | app | apps/web/app/(app)/profile/coach/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-023 | /profile | app | apps/web/app/(app)/profile/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-024 | /recovery | app | apps/web/app/(app)/recovery/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-025 | /sessions/[id]/room | app | apps/web/app/(app)/sessions/[id]/room/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-026 | /sessions | app | apps/web/app/(app)/sessions/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-027 | /settings/appearance | app | apps/web/app/(app)/settings/appearance/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-028 | /settings/privacy | app | apps/web/app/(app)/settings/privacy/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-029 | /settings/wearables | app | apps/web/app/(app)/settings/wearables/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-030 | /train | app | apps/web/app/(app)/train/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-031 | /community | marketing | apps/web/app/(marketing)/community/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-032 | /discover | marketing | apps/web/app/(marketing)/discover/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-033 | /investors | marketing | apps/web/app/(marketing)/investors/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-034 | /ios | marketing | apps/web/app/(marketing)/ios/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-035 | /methodology | marketing | apps/web/app/(marketing)/methodology/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-036 | /mobile | marketing | apps/web/app/(marketing)/mobile/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-037 | /onboarding/athlete | marketing | apps/web/app/(marketing)/onboarding/athlete/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-038 | /onboarding/coach | marketing | apps/web/app/(marketing)/onboarding/coach/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-039 | /pricing | marketing | apps/web/app/(marketing)/pricing/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-040 | /privacy | marketing | apps/web/app/(marketing)/privacy/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-041 | /programs/[id] | marketing | apps/web/app/(marketing)/programs/[id]/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-042 | /programs | marketing | apps/web/app/(marketing)/programs/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-043 | /signin | marketing | apps/web/app/(marketing)/signin/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-044 | /signup | marketing | apps/web/app/(marketing)/signup/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-045 | /terms | marketing | apps/web/app/(marketing)/terms/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-046 | /trainer/[id] | marketing | apps/web/app/(marketing)/trainer/[id]/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-047 | /trainer | marketing | apps/web/app/(marketing)/trainer/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-048 | (intercept) /pricing | modal | apps/web/app/@modal/(.)pricing/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-049 | (intercept) /signin | modal | apps/web/app/@modal/(.)signin/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-050 | (intercept) /signup | modal | apps/web/app/@modal/(.)signup/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-051 | (intercept) /trainer/[id] | modal | apps/web/app/@modal/(.)trainer/[id]/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-052 | /admin/analytics | admin | apps/web/app/admin/analytics/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-053 | /admin/athletes | admin | apps/web/app/admin/athletes/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-054 | /admin/coach-verification | admin | apps/web/app/admin/coach-verification/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-055 | /admin | admin | apps/web/app/admin/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-056 | /admin/payments | admin | apps/web/app/admin/payments/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-057 | /app/mobile | other | apps/web/app/app/mobile/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-058 | /brand | other | apps/web/app/brand/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-059 | /landing/[lang] | marketing | apps/web/app/landing/[lang]/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEB-060 | / | marketing | apps/web/app/page.tsx | IMPLEMENTED_NOT_RUNTIME_VERIFIED |

## Android phone (45)

Nav hosts: `AthleteNav.kt` (`AthleteDest`), `CoachNav.kt` (`CoachDest`), `AppDestinations.kt`.

| ID | Name | Group | File | Status |
| --- | --- | --- | --- | --- |
| AND-001 | AuthScreen | app | android/app/src/main/java/com/fitconnect/android/ui/auth/AuthScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-002 | CoachOnboardingScreen | app | android/app/src/main/java/com/fitconnect/android/ui/onboarding/CoachOnboardingScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-003 | OnboardingScreen | app | android/app/src/main/java/com/fitconnect/android/ui/onboarding/OnboardingScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-004 | ActivityRouteDetailScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/activity/ActivityRouteDetailScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-005 | ActivityScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/activity/ActivityScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-006 | RoutesHubScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/activity/RoutesHubScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-007 | AthleteAiScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/ai/AthleteAiScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-008 | CommunityScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/community/CommunityScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-009 | AthleteScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/components/AthleteScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-010 | DailyActivityScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/daily/DailyActivityScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-011 | DiscoverScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/discover/DiscoverScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-012 | FeedScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/feed/FeedScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-013 | HomeScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/home/HomeScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-014 | SportsIntelligenceMapScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/map/SportsIntelligenceMapScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-015 | NotificationsScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/notifications/NotificationsScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-016 | NutritionScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/nutrition/NutritionScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-017 | ProfileScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/profile/ProfileScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-018 | ProgramsScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/programs/ProgramsScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-019 | RecoveryScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/recovery/RecoveryScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-020 | SettingsScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/settings/SettingsScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-021 | SleepScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/sleep/SleepScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-022 | SportsScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/sports/SportsScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-023 | TelemetryScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/telemetry/TelemetryScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-024 | CombatFightModeScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/training/CombatFightModeScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-025 | TrainingScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/training/TrainingScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-026 | SportSelectorScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/train/SportSelectorScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-027 | TrainPlanScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/train/TrainPlanScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-028 | PerformanceVaultScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/vault/PerformanceVaultScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-029 | StrengthWorkoutScreen | athlete | android/athlete/src/main/java/com/fitconnect/android/athlete/ui/workout/StrengthWorkoutScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-030 | CoachAiScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/ai/CoachAiScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-031 | AnalyticsScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/analytics/AnalyticsScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-032 | AthleteDetailScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/athletes/AthleteDetailScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-033 | AthletesScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/athletes/AthletesScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-034 | BookingsScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/bookings/BookingsScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-035 | CalendarScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/calendar/CalendarScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-036 | CoachScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/components/CoachScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-037 | CoachFeedScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/feed/CoachFeedScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-038 | InboxScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/inbox/InboxScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-039 | NotificationsScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/notifications/NotificationsScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-040 | OverviewScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/overview/OverviewScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-041 | ProfileScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/profile/ProfileScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-042 | ProgramsScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/programs/ProgramsScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-043 | RevenueScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/revenue/RevenueScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-044 | SessionsScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/sessions/SessionsScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| AND-045 | CoachSettingsScreen | coach | android/coach/src/main/java/com/fitconnect/android/coach/ui/settings/CoachSettingsScreen.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |

## Wear OS (7)

| ID | Name | File | Status |
| --- | --- | --- | --- |
| WEAR-001 | WearMainActivity | android/wear/src/main/java/com/fitconnect/android/wear/WearMainActivity.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEAR-002 | WearWorkoutCompanion | android/wear/src/main/java/com/fitconnect/android/wear/WearWorkoutCompanion.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEAR-003 | WearPersonaGlance | android/wear/src/main/java/com/fitconnect/android/wear/WearPersonaGlance.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEAR-004 | WearTileService | android/wear/src/main/java/com/fitconnect/android/wear/WearTileService.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEAR-005 | WearComplicationService | android/wear/src/main/java/com/fitconnect/android/wear/WearComplicationService.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEAR-006 | CombatWearClock | android/wear/src/main/java/com/fitconnect/android/wear/CombatWearClock.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| WEAR-007 | WearReadinessInbox | android/wear/src/main/java/com/fitconnect/android/wear/WearReadinessInbox.kt | IMPLEMENTED_NOT_RUNTIME_VERIFIED |

## iOS (28)

Shells: `iosApp/FitConnect/Navigation/{RootRouter,AthleteShell,CoachShell}.swift`

| ID | Name | Group | File | Status |
| --- | --- | --- | --- | --- |
| IOS-001 | AnalysisView | athlete | iosApp/FitConnect/Athlete/AnalysisView.swift | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| IOS-002 | AscendView | athlete | iosApp/FitConnect/Athlete/AscendView.swift | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| IOS-003 | AthleteBookingsView | athlete | iosApp/FitConnect/Athlete/AthleteBookingsView.swift | PARTIALLY_IMPLEMENTED |
| IOS-004 | AthleteNotificationsView | athlete | iosApp/FitConnect/Athlete/AthleteNotificationsView.swift | PARTIALLY_IMPLEMENTED |
| IOS-005 | AthleteProfileView | athlete | iosApp/FitConnect/Athlete/AthleteProfileView.swift | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| IOS-006 | AthleteProgramsView | athlete | iosApp/FitConnect/Athlete/AthleteProgramsView.swift | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| IOS-007 | AthleteSettingsView | athlete | iosApp/FitConnect/Athlete/AthleteSettingsView.swift | PARTIALLY_IMPLEMENTED |
| IOS-008 | DashboardView | athlete | iosApp/FitConnect/Athlete/DashboardView.swift | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| IOS-009 | DiscoverView | athlete | iosApp/FitConnect/Athlete/DiscoverView.swift | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| IOS-010 | FeedView | athlete | iosApp/FitConnect/Athlete/FeedView.swift | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| IOS-011 | HomeView | athlete | iosApp/FitConnect/Athlete/HomeView.swift | PARTIALLY_IMPLEMENTED |
| IOS-012 | MapActivityView | athlete | iosApp/FitConnect/Athlete/MapActivityView.swift | PARTIALLY_IMPLEMENTED |
| IOS-013 | MessagesView | athlete | iosApp/FitConnect/Athlete/MessagesView.swift | PARTIALLY_IMPLEMENTED |
| IOS-014 | TelemetryView | athlete | iosApp/FitConnect/Athlete/TelemetryView.swift | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| IOS-015 | TrainHomeView | athlete | iosApp/FitConnect/Athlete/TrainHomeView.swift | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| IOS-016 | VaultView | athlete | iosApp/FitConnect/Athlete/VaultView.swift | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| IOS-017 | WorkoutView | athlete | iosApp/FitConnect/Athlete/WorkoutView.swift | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| IOS-018 | AuthView | shared | iosApp/FitConnect/Auth/AuthView.swift | PARTIALLY_IMPLEMENTED |
| IOS-019 | AthletesView | coach | iosApp/FitConnect/Coach/AthletesView.swift | PARTIALLY_IMPLEMENTED |
| IOS-020 | CalendarView | coach | iosApp/FitConnect/Coach/CalendarView.swift | PARTIALLY_IMPLEMENTED |
| IOS-021 | CoachBookingsView | coach | iosApp/FitConnect/Coach/CoachBookingsView.swift | PARTIALLY_IMPLEMENTED |
| IOS-022 | CoachNotificationsView | coach | iosApp/FitConnect/Coach/CoachNotificationsView.swift | PARTIALLY_IMPLEMENTED |
| IOS-023 | CoachProfileView | coach | iosApp/FitConnect/Coach/CoachProfileView.swift | IMPLEMENTED_NOT_RUNTIME_VERIFIED |
| IOS-024 | CoachProgramsView | coach | iosApp/FitConnect/Coach/CoachProgramsView.swift | PARTIALLY_IMPLEMENTED |
| IOS-025 | CoachSettingsView | coach | iosApp/FitConnect/Coach/CoachSettingsView.swift | PARTIALLY_IMPLEMENTED |
| IOS-026 | InboxView | coach | iosApp/FitConnect/Coach/InboxView.swift | PARTIALLY_IMPLEMENTED |
| IOS-027 | OverviewView | coach | iosApp/FitConnect/Coach/OverviewView.swift | PARTIALLY_IMPLEMENTED |
| IOS-028 | RevenueView | coach | iosApp/FitConnect/Coach/RevenueView.swift | PARTIALLY_IMPLEMENTED |

## Orphans / gaps (code-scan)

- Intercepting modal routes under `app/@modal/(.)` mirror pricing/signin/signup/trainer — soft-nav overlays; not separate product features.
- `AthleteScreen.kt` / `CoachScreen.kt` are scaffold components, not destinations.
- Full deep-link matrix beyond AthleteNav deepLinks (`fitconnect://app/athlete/recovery|sleep`) not exhaustively mapped.
