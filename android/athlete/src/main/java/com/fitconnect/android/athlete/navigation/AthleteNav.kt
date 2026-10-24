package com.fitconnect.android.athlete.navigation

import androidx.annotation.StringRes
import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.navArgument
import androidx.navigation.navDeepLink
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.ui.activity.ActivityRouteDetailScreen
import com.fitconnect.android.athlete.ui.activity.ActivityScreen
import com.fitconnect.android.athlete.ui.activity.RoutesHubScreen
import com.fitconnect.android.athlete.ui.ai.AthleteAiScreen
import com.fitconnect.android.athlete.ui.community.CommunityScreen
import com.fitconnect.android.athlete.ui.daily.DailyActivityScreen
import com.fitconnect.android.athlete.ui.discover.DiscoverScreen
import com.fitconnect.android.athlete.ui.feed.FeedScreen
import com.fitconnect.android.athlete.ui.home.HomeScreen
import com.fitconnect.android.athlete.ui.ascend.AscendIntelligenceScreen
import com.fitconnect.android.athlete.ui.map.SportsIntelligenceMapScreen
import com.fitconnect.android.athlete.ui.notifications.NotificationsScreen
import com.fitconnect.android.athlete.ui.nutrition.NutritionScreen
import com.fitconnect.android.athlete.ui.profile.ProfileScreen
import com.fitconnect.android.athlete.ui.programs.ProgramsScreen
import com.fitconnect.android.athlete.ui.recovery.RecoveryScreen
import com.fitconnect.android.athlete.ui.settings.SettingsScreen
import com.fitconnect.android.athlete.ui.sleep.SleepScreen
import com.fitconnect.android.athlete.ui.sports.SportsScreen
import com.fitconnect.android.athlete.ui.telemetry.TelemetryScreen
import com.fitconnect.android.athlete.ui.train.SportSelectorScreen
import com.fitconnect.android.athlete.ui.train.TrainPlanScreen
import com.fitconnect.android.athlete.ui.training.CombatFightModeScreen
import com.fitconnect.android.athlete.ui.training.SessionDetailScreen
import com.fitconnect.android.athlete.ui.training.TrainingScreen
import com.fitconnect.android.athlete.ui.vault.PerformanceVaultScreen
import com.fitconnect.android.athlete.ui.workout.StrengthWorkoutScreen

/**
 * Canva Zenith IA:
 * PRIMARY bottom: Feed · Map · (Train FAB) · Ascend · Profile
 * Ascend tab → athlete intelligence (DASHBOARD route). Progression Ascend is secondary.
 * SECONDARY: Ascend progression, Discover, Programs, Sports, Settings, etc.
 */
enum class AthleteDest(
    val route: String,
    /** Stable English id used by contract tests and analytics. UI uses [labelRes]. */
    val label: String,
    val iconLabel: String,
    val bottom: Boolean = false,
) {
    /** Social home — app start destination. */
    FEED("athlete/feed", "Feed", "F", bottom = true),
    /** Sports Intelligence Map™ — first-class discovery surface. */
    MAP("athlete/map", "Map", "M", bottom = true),
    /**
     * Athlete intelligence hub (Canva "ASCEND / INTELLIGENCE").
     * Dock label is Ascend; route remains dashboard for deep-link stability.
     */
    DASHBOARD("athlete/dashboard", "Ascend", "A", bottom = true),
    PROFILE("athlete/profile", "Profile", "Y", bottom = true),

    /** Progression / achievements / goals — secondary (not dock). */
    ASCEND("athlete/ascend", "Progress", "P", bottom = false),

    // Train action (FAB / not a tab)
    ACTIVITY("athlete/activity", "Train", "T", bottom = false),
    ACTIVITY_ROUTE("athlete/activity/route/{activityId}", "Route", "R", bottom = false),
    SPORT_SELECTOR("athlete/sport-selector", "Sport", "Z", bottom = false),
    TRAIN_PLAN("athlete/train-plan", "Plan", "L", bottom = false),
    ROUTES("athlete/routes", "Routes", "G", bottom = false),
    WORKOUT("athlete/workout", "Guided", "W", bottom = false),
    TRAINING("athlete/training", "Sessions", "S"),
    SESSION("athlete/training/{sessionId}", "Session", "T"),
    FIGHT("athlete/fight", "Fight", "K"),
    /** Nutrition Intelligence — entry from Dashboard/TRAIN, never a 5th tab. */
    NUTRITION("athlete/nutrition", "Nutrition", "U", bottom = false),

    // Secondary / drawer
    DISCOVER("athlete/discover", "Discover", "C"),
    PROGRAMS("athlete/programs", "Programs", "P"),
    SPORTS("athlete/sports", "Sports", "S"),
    COMMUNITY("athlete/community", "Community", "O"),
    RECOVERY("athlete/recovery", "Recover", "R"),
    TELEMETRY("athlete/telemetry", "Telemetry", "Y"),
    AI("athlete/ai", "AI", "I"),
    NOTIFICATIONS("athlete/notifications", "Alerts", "N"),
    SLEEP("athlete/sleep", "Sleep", "Z"),
    DAILY("athlete/daily", "Daily", "D"),
    SETTINGS("athlete/settings", "Settings", "G"),
    HELP("athlete/help", "Help", "?"),
    PERSONA("athlete/persona", "Persona", "P"),
    /** Legacy vault path — redirects to Ascend progression content. */
    VAULT("athlete/vault", "Achievements", "V"),
    /** Legacy Today path aliases Dashboard. */
    HOME("athlete/home", "Today", "H");

    /** Localized label (pt-PT by default, English in values-en). */
    @get:StringRes
    val labelRes: Int
        get() = when (this) {
            FEED -> R.string.athlete_dest_feed
            MAP -> R.string.athlete_dest_map
            DASHBOARD -> R.string.athlete_dest_dashboard
            PROFILE -> R.string.athlete_dest_profile
            ASCEND -> R.string.athlete_dest_ascend
            ACTIVITY -> R.string.athlete_dest_activity
            ACTIVITY_ROUTE -> R.string.athlete_dest_activity_route
            SPORT_SELECTOR -> R.string.athlete_dest_sport_selector
            TRAIN_PLAN -> R.string.athlete_dest_train_plan
            ROUTES -> R.string.athlete_dest_routes
            WORKOUT -> R.string.athlete_dest_workout
            TRAINING -> R.string.athlete_dest_training
            SESSION -> R.string.athlete_dest_session
            FIGHT -> R.string.athlete_dest_fight
            NUTRITION -> R.string.athlete_dest_nutrition
            DISCOVER -> R.string.athlete_dest_discover
            PROGRAMS -> R.string.athlete_dest_programs
            SPORTS -> R.string.athlete_dest_sports
            COMMUNITY -> R.string.athlete_dest_community
            RECOVERY -> R.string.athlete_dest_recovery
            TELEMETRY -> R.string.athlete_dest_telemetry
            AI -> R.string.athlete_dest_ai
            NOTIFICATIONS -> R.string.athlete_dest_notifications
            SLEEP -> R.string.athlete_dest_sleep
            DAILY -> R.string.athlete_dest_daily
            SETTINGS -> R.string.athlete_dest_settings
            HELP -> R.string.athlete_dest_help
            PERSONA -> R.string.athlete_dest_persona
            VAULT -> R.string.athlete_dest_vault
            HOME -> R.string.athlete_dest_home
        }

    companion object {
        /** Exactly four primary destinations; Train is the center FAB. Canva: Feed·Map·Ascend·Profile */
        val bottomTabs = listOf(FEED, MAP, DASHBOARD, PROFILE)

        /**
         * Canva 02 phone bar (owner decision 1, 2026-10-08): Feed, Treino, [Persona orb], Perfil,
         * [Mais]. The orb opens AI; Mais opens the full menu. Map and Ascend move to the menu and
         * the orb's radial shortcuts on phones; tablets keep [bottomTabs] in the rail.
         */
        /** Phone bar v3 (owner decision 30): Feed · Mapa · TRAIN · Ascend · Perfil. */
        val zenithBarTabs = listOf(FEED, MAP, ACTIVITY, DASHBOARD, PROFILE)
        val zenithOrbDestination = AI
        val zenithRadialShortcuts = listOf(ACTIVITY, NUTRITION, SLEEP, SETTINGS, DASHBOARD, RECOVERY)
    }
}

@Composable
fun AthleteNavHost(
    navController: NavHostController,
) {
    NavHost(
        navController = navController,
        startDestination = AthleteDest.FEED.route,
    ) {
        composable(
            AthleteDest.FEED.route,
            deepLinks = listOf(
                navDeepLink { uriPattern = "fitconnect://app/athlete/feed" },
                navDeepLink { uriPattern = "fitconnect://app/athlete" },
            ),
        ) {
            FeedScreen(
                onOpenHelp = { navController.navigate(AthleteDest.HELP.route) },
                onOpenDiscover = { navController.navigate(AthleteDest.DISCOVER.route) },
                onOpenPrograms = { navController.navigate(AthleteDest.PROGRAMS.route) },
                onOpenSports = { navController.navigate(AthleteDest.SPORTS.route) },
                onOpenNotifications = { navController.navigate(AthleteDest.NOTIFICATIONS.route) },
                onOpenProfile = { navController.navigate(AthleteDest.PROFILE.route) },
                onOpenAscend = { navController.navigate(AthleteDest.ASCEND.route) },
                onOpenDashboard = { navController.navigate(AthleteDest.DASHBOARD.route) },
                onOpenSettings = { navController.navigate(AthleteDest.SETTINGS.route) },
                onOpenCommunityLegacy = { navController.navigate(AthleteDest.COMMUNITY.route) },
                onOpenActivity = { navController.navigate(AthleteDest.ACTIVITY.route) },
                onOpenMap = { navController.navigate(AthleteDest.MAP.route) },
                onOpenSession = { id -> navController.navigate("athlete/training/$id") },
            )
        }
        composable(
            AthleteDest.MAP.route,
            deepLinks = listOf(
                navDeepLink { uriPattern = "fitconnect://app/athlete/map" },
                navDeepLink { uriPattern = "fitconnect://app/map" },
            ),
        ) {
            SportsIntelligenceMapScreen(onOpenRoutes = { navController.navigate(AthleteDest.ROUTES.route) })
        }
        composable(
            AthleteDest.ASCEND.route,
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/ascend" }),
        ) {
            PerformanceVaultScreen()
        }
        composable(
            AthleteDest.DASHBOARD.route,
            deepLinks = listOf(
                navDeepLink { uriPattern = "fitconnect://app/athlete/dashboard" },
                navDeepLink { uriPattern = "fitconnect://app/athlete/home" },
            ),
        ) {
            AscendIntelligenceScreen(
                onOpenAi = { navController.navigate(AthleteDest.AI.route) },
                onOpenNutrition = { navController.navigate(AthleteDest.NUTRITION.route) },
                onOpenProgress = { navController.navigate(AthleteDest.ASCEND.route) },
                onOpenDevices = { navController.navigate(AthleteDest.TELEMETRY.route) },
                onOpenRecovery = { navController.navigate(AthleteDest.RECOVERY.route) },
                onOpenSleep = { navController.navigate(AthleteDest.SLEEP.route) },
                onEdit = { navController.navigate(AthleteDest.SETTINGS.route) },
            )
        }
        // Legacy aliases
        composable(AthleteDest.HOME.route) {
            HomeScreen(
                onOpenRecovery = { navController.navigate(AthleteDest.RECOVERY.route) },
                onOpenTraining = { navController.navigate(AthleteDest.TRAINING.route) },
                onOpenSession = { id -> navController.navigate("athlete/training/$id") },
                onOpenNotifications = { navController.navigate(AthleteDest.NOTIFICATIONS.route) },
                onOpenPrograms = { navController.navigate(AthleteDest.PROGRAMS.route) },
                onOpenSports = { navController.navigate(AthleteDest.SPORTS.route) },
                onOpenAi = { navController.navigate(AthleteDest.AI.route) },
                onOpenCommunity = { navController.navigate(AthleteDest.FEED.route) },
                onOpenProfile = { navController.navigate(AthleteDest.PROFILE.route) },
                onOpenDiscover = { navController.navigate(AthleteDest.DISCOVER.route) },
                onOpenActivity = { navController.navigate(AthleteDest.ACTIVITY.route) },
                onOpenSleep = { navController.navigate(AthleteDest.SLEEP.route) },
                onOpenDaily = { navController.navigate(AthleteDest.DAILY.route) },
                onOpenVault = { navController.navigate(AthleteDest.ASCEND.route) },
                onOpenNutrition = { navController.navigate(AthleteDest.NUTRITION.route) },
            )
        }
        composable(AthleteDest.VAULT.route) { PerformanceVaultScreen() }
        composable(AthleteDest.COMMUNITY.route) { CommunityScreen() }

        composable(
            AthleteDest.WORKOUT.route,
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/workout" }),
        ) { StrengthWorkoutScreen() }
        composable(
            AthleteDest.ACTIVITY.route,
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/activity" }),
        ) {
            ActivityScreen(
                onOpenRouteDetail = { id ->
                    navController.navigate("athlete/activity/route/$id")
                },
                onOpenNutrition = { navController.navigate(AthleteDest.NUTRITION.route) },
                onOpenGuided = { navController.navigate(AthleteDest.WORKOUT.route) },
                onOpenFight = { navController.navigate(AthleteDest.FIGHT.route) },
                onOpenSportSelector = { navController.navigate(AthleteDest.SPORT_SELECTOR.route) },
                onOpenTrainPlan = { navController.navigate(AthleteDest.TRAIN_PLAN.route) },
                onOpenRoutes = { navController.navigate(AthleteDest.ROUTES.route) },
                onOpenRecovery = { navController.navigate(AthleteDest.RECOVERY.route) },
            )
        }
        composable(
            AthleteDest.SPORT_SELECTOR.route,
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/sport-selector" }),
        ) {
            SportSelectorScreen(
                onConfirmed = { navController.popBackStack() },
            )
        }
        composable(
            AthleteDest.TRAIN_PLAN.route,
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/train-plan" }),
        ) {
            TrainPlanScreen(
                onOpenGuided = { navController.navigate(AthleteDest.WORKOUT.route) },
                onOpenPlan = { id -> navController.navigate(GuidedPlanLaunch.route(id)) },
            )
        }
        composable(
            route = GuidedPlanLaunch.ROUTE,
            arguments = listOf(navArgument(GuidedPlanLaunch.ARG) { type = NavType.StringType }),
        ) { entry ->
            StrengthWorkoutScreen(planId = entry.arguments?.getString(GuidedPlanLaunch.ARG))
        }
        composable(
            AthleteDest.ROUTES.route,
            deepLinks = listOf(
                navDeepLink { uriPattern = "fitconnect://app/athlete/routes" },
                navDeepLink { uriPattern = "fitconnect://app/routes" },
            ),
        ) {
            RoutesHubScreen(
                onOpenRoute = { id -> navController.navigate("athlete/activity/route/$id") },
            )
        }
        composable(
            AthleteDest.NUTRITION.route,
            deepLinks = listOf(
                navDeepLink { uriPattern = "fitconnect://app/athlete/nutrition" },
                navDeepLink { uriPattern = "fitconnect://app/nutrition" },
            ),
        ) {
            NutritionScreen()
        }
        composable(
            route = AthleteDest.ACTIVITY_ROUTE.route,
            arguments = listOf(navArgument("activityId") { type = NavType.StringType }),
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/activity/route/{activityId}" }),
        ) { entry ->
            ActivityRouteDetailScreen(
                activityId = entry.arguments?.getString("activityId").orEmpty(),
            )
        }
        composable(AthleteDest.RECOVERY.route, deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/recovery" })) {
            RecoveryScreen()
        }
        composable(AthleteDest.SLEEP.route, deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/sleep" })) {
            SleepScreen()
        }
        composable(AthleteDest.DAILY.route) { DailyActivityScreen() }
        composable(
            AthleteDest.TRAINING.route,
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/training" }),
        ) {
            TrainingScreen(
                onOpenSession = { id -> navController.navigate("athlete/training/$id") },
                onOpenFight = { navController.navigate(AthleteDest.FIGHT.route) },
            )
        }
        composable(
            route = AthleteDest.SESSION.route,
            arguments = listOf(navArgument("sessionId") { type = NavType.StringType }),
            deepLinks = listOf(
                navDeepLink { uriPattern = "fitconnect://app/athlete/training/{sessionId}" },
                navDeepLink { uriPattern = "fitconnect://app/athlete/session/{sessionId}" },
            ),
        ) { entry ->
            SessionDetailScreen(sessionId = entry.arguments?.getString("sessionId").orEmpty())
        }
        composable(
            AthleteDest.FIGHT.route,
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/fight" }),
        ) {
            CombatFightModeScreen(onFinished = { navController.popBackStack() })
        }
        composable(AthleteDest.SPORTS.route) { SportsScreen() }
        composable(AthleteDest.PROGRAMS.route) { ProgramsScreen() }
        composable(
            AthleteDest.DISCOVER.route,
            deepLinks = listOf(
                navDeepLink { uriPattern = "fitconnect://app/athlete/discover" },
                navDeepLink { uriPattern = "fitconnect://app/athlete/booking" },
                navDeepLink { uriPattern = "fitconnect://app/athlete/bookings" },
            ),
        ) { DiscoverScreen() }
        composable(
            AthleteDest.TELEMETRY.route,
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/telemetry" }),
        ) { TelemetryScreen() }
        composable(
            AthleteDest.AI.route,
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/ai" }),
        ) { AthleteAiScreen() }
        composable(
            AthleteDest.PROFILE.route,
            // Coach links without the coach capability land here (Become a Coach upsell).
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/profile" }),
        ) {
            ProfileScreen(
                onOpenTelemetry = { navController.navigate(AthleteDest.TELEMETRY.route) },
                onOpenAi = { navController.navigate(AthleteDest.AI.route) },
                onOpenSettings = { navController.navigate(AthleteDest.SETTINGS.route) },
                onOpenVault = { navController.navigate(AthleteDest.ASCEND.route) },
            )
        }
        composable(AthleteDest.SETTINGS.route) {
            SettingsScreen(
                onOpenProfile = { navController.navigate(AthleteDest.PROFILE.route) },
                onOpenNotifications = { navController.navigate(AthleteDest.NOTIFICATIONS.route) },
                onOpenTelemetry = { navController.navigate(AthleteDest.TELEMETRY.route) },
            )
        }
        composable(
            AthleteDest.NOTIFICATIONS.route,
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/notifications" }),
        ) { NotificationsScreen() }
        composable(
            AthleteDest.HELP.route,
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/help" }),
        ) { com.fitconnect.android.designui.help.ZenithHelpScreen() }
        composable(
            AthleteDest.PERSONA.route,
            deepLinks = listOf(navDeepLink { uriPattern = "fitconnect://app/athlete/persona" }),
        ) { com.fitconnect.android.athlete.ui.persona.PersonaChatScreen() }
    }
}
