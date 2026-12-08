package com.fitconnect.android.i18n

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/**
 * pt-PT is the default Android locale (values/), English is secondary (values-en/).
 * Fails when a key exists in one locale and not the other, or when the default
 * folder drifts back to English copy.
 */
class StringResourcesParityTest {
    private val androidRoot: File = generateSequence(File("").absoluteFile) { it.parentFile }
        .first { File(it, "settings.gradle.kts").exists() }

    private fun keys(module: String, folder: String): Map<String, String> {
        val file = File(androidRoot, "$module/src/main/res/$folder/strings.xml")
        assertTrue("missing ${file.path}", file.exists())
        val re = Regex("""<string name="([^"]+)"[^>]*>(.*?)</string>""", RegexOption.DOT_MATCHES_ALL)
        return re.findAll(file.readText()).associate { it.groupValues[1] to it.groupValues[2] }
    }

    private fun assertLocaleKeyParity(module: String) {
        val pt = keys(module, "values").keys
        val en = keys(module, "values-en").keys
        val es = keys(module, "values-es").keys
        assertEquals("$module pt-PT vs en", pt, en)
        assertEquals("$module pt-PT vs es", pt, es)
    }

    @Test
    fun appDefaultEnglishAndSpanishShareKeys() {
        assertLocaleKeyParity("app")
    }

    @Test
    fun athleteDefaultEnglishAndSpanishShareKeys() {
        assertLocaleKeyParity("athlete")
    }

    @Test
    fun coachDefaultEnglishAndSpanishShareKeys() {
        assertLocaleKeyParity("coach")
        val plurals = Regex("""<plurals name="([^"]+)"""")
        fun pluralNames(folder: String) =
            plurals.findAll(File(androidRoot, "coach/src/main/res/$folder/strings.xml").readText()).map { it.groupValues[1] }.toSet()
        assertEquals(pluralNames("values"), pluralNames("values-en"))
        assertEquals(pluralNames("values"), pluralNames("values-es"))
    }

    @Test
    fun designUiDefaultEnglishAndSpanishShareKeys() {
        assertLocaleKeyParity("design-ui")
    }

    @Test
    fun everyRegistryDisciplineHasLocalizedName() {
        // Sport ids stay stable in :sports; the athlete UI maps each one to a pt-PT/en label.
        val catalog = File(androidRoot, "sports/src/main/java/com/fitconnect/android/sports/registry/DefaultSportsCatalog.kt").readText()
        val combat = File(androidRoot, "sports/src/main/java/com/fitconnect/android/sports/combat/CombatCatalog.kt").readText()
        val combatIds = Regex("""requiredIds[^(]*\(([^)]*)\)""").find(combat)!!.groupValues[1]
            .let { list -> Regex(""""([a-z_0-9]+)"""").findAll(list).map { it.groupValues[1] }.toList() }
        val ids = Regex("""Spec\("([a-z_0-9]+)"""").findAll(catalog).map { it.groupValues[1] }.toList() +
            Regex("""SportId\.of\("([a-z_0-9]+)"\)""").findAll(catalog).map { it.groupValues[1] }.toList() +
            combatIds
        assertTrue(ids.size > 70)
        val athlete = keys("athlete", "values")
        val copy = File(androidRoot, "athlete/src/main/java/com/fitconnect/android/athlete/ui/i18n/AthleteCopy.kt").readText()
        for (id in ids) {
            val mapped = copy.contains("\"$id\" -> R.string.athlete_sport_") || copy.contains("\"$id\",")
            assertTrue("no localized name mapping for sport $id", mapped)
        }
        assertEquals("Bicicleta elétrica", athlete["athlete_sport_e_bike_ride"])
        assertEquals("Elíptica", athlete["athlete_sport_elliptical"])
        assertEquals("Remo", athlete["athlete_sport_rowing"])
        assertEquals("Boxe", athlete["athlete_sport_boxing"])
    }

    @Test
    fun everyGuidedCatalogPlanHasLocalizedNameAndPurpose() {
        val dir = "sports/src/main/java/com/fitconnect/android/sports/guided/catalog"
        val catalog = File(androidRoot, "$dir/GuidedPlanCatalog.kt").readText() + File(androidRoot, "$dir/DefaultGuidedPlan.kt").readText()
        val ids = Regex("""(?:workoutId = |WORKOUT_ID = )"([a-z_0-9]+)"""").findAll(catalog).map { it.groupValues[1] }.toSet()
        assertTrue(ids.size >= 6)
        val copy = File(androidRoot, "athlete/src/main/java/com/fitconnect/android/athlete/ui/i18n/GuidedPlanCopy.kt").readText()
        for (id in ids) {
            assertTrue("no localized name for plan $id", copy.contains("\"$id\" -> R.string.athlete_guided_plan_"))
            assertTrue("no localized purpose for plan $id", copy.contains("\"$id\" -> R.string.athlete_guided_purpose_"))
        }
        val athlete = keys("athlete", "values")
        assertEquals("Força superior", athlete["athlete_guided_plan_upper"])
        assertEquals("Alta", athlete["athlete_guided_level_high"])
    }

    @Test
    fun guestScreenOffersNoAnonymousDeadEnd() {
        // Anonymous sessions cannot enter any shell, so the guest screen must not offer one.
        for (folder in listOf("values", "values-en", "values-es")) {
            assertFalse(folder, keys("app", folder).containsKey("nav_continue_anonymous"))
        }
        val navHost = File(androidRoot, "app/src/main/java/com/fitconnect/android/ui/navigation/FitConnectNavHost.kt").readText()
        assertFalse(navHost.contains("signInAnonymously"))
    }

    @Test
    fun defaultLocaleIsEuropeanPortuguese() {
        val app = keys("app", "values")
        assertEquals("Começar", app["splash_get_started"])
        assertEquals("FitConnect Elite OS: liga, treina e evolui. Inicia sessão ou cria conta para começar.", app["nav_guest_body"])
        assertEquals("O teu mundo desportivo,", app["splash_tagline_line1"])
        assertEquals("Get Started", keys("app", "values-en")["splash_get_started"])
        val athlete = keys("athlete", "values")
        assertEquals("Mapa", athlete["athlete_dest_map"])
        assertEquals("Perfil", athlete["athlete_dest_profile"])
        assertEquals("TREINAR", athlete["athlete_nav_train_fab"])
        assertEquals("Definições", athlete["athlete_settings_title"])
        assertEquals("Para ti", athlete["athlete_community_chip_for_you"])
        assertEquals("Terminar sessão", athlete["athlete_profile_sign_out"])
        val designUi = keys("design-ui", "values")
        assertEquals("Idioma da interface", designUi["eos_language_title"])
        assertEquals("Escuro", designUi["eos_appearance_dark"])
        assertEquals("A tua primeira sessão desenha este mapa.", designUi["eos_map_empty_title"])
        assertEquals("Rumo a %1\$s", designUi["eos_patent_toward"])
        assertEquals("PRONTIDÃO", athlete["athlete_home_readiness_label"])
        assertEquals("Pesquisar spots, cidades, percursos", athlete["athlete_map_search"])
        assertEquals("Vídeo", athlete["athlete_post_kind_video"])
        assertEquals("DESPORTO DE TREINO ATIVO", athlete["athlete_train_active_sport"])
        assertEquals("Iniciar", athlete["athlete_activity_start"])
        assertEquals("Registar série", athlete["athlete_workout_log_set"])
        assertEquals("Centro de treino", athlete["athlete_training_title"])
        assertEquals("Entrar no Coach OS", app["onb_coach_finish"])
        assertEquals("Continuar", app["onb_coach_continue"])
        val coach = keys("coach", "values")
        assertEquals("Painel", coach["coach_dest_dashboard"])
        assertEquals("Centro de comando do plantel", coach["coach_squad_command_center"])
        assertEquals("Marcações", coach["coach_bookings"])
    }

    /**
     * Screens already moved to string resources must not regain hard-coded English UI copy.
     * Brand and product names are allowed.
     */
    /** The athlete overline and the nav "selected" suffix were English under pt-PT. */
    @Test
    fun athleteOverlineAndNavSelectedSuffixAreLocalized() {
        val athleteUi = File(androidRoot, "athlete/src/main/java/com/fitconnect/android/athlete/ui")
        val offenders = athleteUi.walkTopDown().filter { it.extension == "kt" }
            .filter { it.readText().contains("\"ATHLETE OS") }
            .map { it.name }.toList()
        assertEquals(emptyList<String>(), offenders)
        val nav = File(androidRoot, "design-ui/src/main/java/com/fitconnect/android/designui/components/EliteNavigation.kt").readText()
        assertFalse(nav.contains(", selected\""))
        val pt = File(androidRoot, "design-ui/src/main/res/values/strings.xml").readText()
        assertTrue(pt.contains("<string name=\"eos_nav_selected\">%1\$s, selecionado</string>"))
        val athletePt = File(androidRoot, "athlete/src/main/res/values/strings.xml").readText()
        assertFalse(athletePt.contains(">ATHLETE OS"))
    }

    @Test
    fun localizedScreensHaveNoHardCodedCopy() {
        val allowed = setOf("FitConnect", "Health Connect", "HEALTH CONNECT", "SYS.FEED", "SYS.ONBOARD", "HRV")
        val files = listOf(
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/feed/FeedScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/community/CommunityScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/community/CreatePostSheet.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/settings/SettingsScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/profile/ProfileScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/profile/ConnectionCenterCard.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/menu/AthleteMaisMenu.kt",
            "design-ui/src/main/java/com/fitconnect/android/designui/components/EliteAppearance.kt",
            "design-ui/src/main/java/com/fitconnect/android/designui/components/EliteLanguage.kt",
            "design-ui/src/main/java/com/fitconnect/android/designui/identity/ActiveExperienceSwitcher.kt",
            // Increment 6a: dashboard, map, tier progress.
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/home/HomeScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/home/TodayCommandCenter.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/home/TodayEditorialHeader.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/home/TodayMetricStrip.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/home/TodaySessionCarousel.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/home/TodaySportSessionCard.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/home/TodayStreakBar.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/home/HealthConnectStatusCard.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/map/SportsIntelligenceMapScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/map/SpotBottomSheet.kt",
            "design-ui/src/main/java/com/fitconnect/android/designui/maps/FitConnectRouteMap.kt",
            "design-ui/src/main/java/com/fitconnect/android/designui/components/ElitePatent.kt",
            // Increment 6b: training.
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/train/TrainIntelligenceHub.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/train/SportSelectorScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/train/TrainPlanScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/train/TrainingMusicBar.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/training/TrainingScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/training/CombatFightModeScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/workout/StrengthWorkoutScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/activity/ActivityScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/activity/RoutesHubScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/activity/ActivityRouteDetailScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/activity/TrainLiveMonitorCard.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/activity/TrainTelemetryPanel.kt",
            // Increment 9: coach onboarding (app module).
            "app/src/main/java/com/fitconnect/android/ui/onboarding/CoachOnboardingScreen.kt",
            // Increment 7: coach app.
            "coach/src/main/java/com/fitconnect/android/coach/ui/CoachScaffold.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/ai/CoachAiScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/analytics/AnalyticsScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/athletes/AthleteDetailScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/athletes/AthletesScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/bookings/BookingsScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/calendar/CalendarScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/components/CoachScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/feed/CoachFeedScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/inbox/InboxScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/notifications/NotificationsScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/overview/OverviewScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/profile/ProfileScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/programs/ProgramsScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/revenue/RevenueScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/sessions/SessionsScreen.kt",
            "coach/src/main/java/com/fitconnect/android/coach/ui/settings/CoachSettingsScreen.kt",
        )
        val copy = Regex(
            """(?:Text\(\s*|(?:text|label|title|subtitle|actionLabel|sysLabel|contentDescription) = |EliteSysLabel\()"([A-Za-z][^"$]*)"""",
        )
        val offenders = files.flatMap { path ->
            val file = File(androidRoot, path)
            assertTrue("missing $path", file.exists())
            copy.findAll(file.readText())
                .map { it.groupValues[1] }
                .filterNot { it in allowed }
                .map { "$path: \"$it\"" }
                .toList()
        }
        assertEquals(emptyList<String>(), offenders)
    }

    @Test
    fun singlePortugueseSource() {
        // values/ is the only pt-PT copy; a stale values-pt* folder would shadow it on pt devices.
        listOf("values-pt", "values-pt-rPT").forEach { folder ->
            assertFalse(
                "$folder must not exist; pt-PT lives in values/",
                File(androidRoot, "app/src/main/res/$folder").exists(),
            )
        }
    }

    @Test
    fun localeConfigListsPortugalEnglishAndSpanish() {
        val config = File(androidRoot, "app/src/main/res/xml/locales_config.xml").readText()
        assertTrue(config.contains("android:name=\"pt-PT\""))
        assertTrue(config.contains("android:name=\"en\""))
        assertTrue(config.contains("android:name=\"es\""))
    }
}
