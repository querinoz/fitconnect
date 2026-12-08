package com.fitconnect.android.athlete.navigation

import androidx.annotation.StringRes
import com.fitconnect.android.athlete.R

/** Same group ids and order as `GROUP_ORDER` in apps/web/lib/shell/authenticated-ia.ts. */
enum class AthleteMenuGroup(val id: String, @StringRes val labelRes: Int) {
    TODAY("today", R.string.athlete_menu_group_today),
    NUTRITION("nutrition", R.string.athlete_menu_group_nutrition),
    TRAINING("training", R.string.athlete_menu_group_training),
    PEOPLE("people", R.string.athlete_menu_group_people),
    ACCOUNT("account", R.string.athlete_menu_group_account),
}

data class AthleteMenuItem(
    /** Same id as the web `FEATURES` entry (or an ANDROID_ONLY id). */
    val id: String,
    val group: AthleteMenuGroup,
    val dest: AthleteDest,
    @StringRes val labelRes: Int,
)

/**
 * The one Android menu list: every athlete page, grouped like the web side rail and
 * the web mobile "Mais" sheet. apps/web/lib/shell/menu-parity.test.ts reads this file
 * and fails when an id, group or label drifts from the web list.
 */
object AthleteMenu {
    val items: List<AthleteMenuItem> = listOf(
        item("dashboard", AthleteMenuGroup.TODAY, AthleteDest.DASHBOARD, R.string.athlete_menu_dashboard),
        item("train", AthleteMenuGroup.TODAY, AthleteDest.ACTIVITY, R.string.athlete_menu_train),
        item("fight-mode", AthleteMenuGroup.TODAY, AthleteDest.FIGHT, R.string.athlete_menu_fight_mode),
        item("feed", AthleteMenuGroup.TODAY, AthleteDest.FEED, R.string.athlete_menu_feed),
        item("map", AthleteMenuGroup.TODAY, AthleteDest.MAP, R.string.athlete_menu_map),
        item("insights", AthleteMenuGroup.TODAY, AthleteDest.AI, R.string.athlete_menu_insights),
        item("daily", AthleteMenuGroup.TODAY, AthleteDest.DAILY, R.string.athlete_menu_daily),
        item("nutrition", AthleteMenuGroup.NUTRITION, AthleteDest.NUTRITION, R.string.athlete_menu_nutrition),
        item("sport-identity", AthleteMenuGroup.NUTRITION, AthleteDest.SPORTS, R.string.athlete_menu_sport_identity),
        item("recovery", AthleteMenuGroup.NUTRITION, AthleteDest.RECOVERY, R.string.athlete_menu_recovery),
        item("sleep", AthleteMenuGroup.NUTRITION, AthleteDest.SLEEP, R.string.athlete_menu_sleep),
        item("sessions", AthleteMenuGroup.TRAINING, AthleteDest.TRAINING, R.string.athlete_menu_sessions),
        item("achievements", AthleteMenuGroup.TRAINING, AthleteDest.ASCEND, R.string.athlete_menu_achievements),
        item("routes", AthleteMenuGroup.TRAINING, AthleteDest.ROUTES, R.string.athlete_menu_routes),
        item("guided-workout", AthleteMenuGroup.TRAINING, AthleteDest.WORKOUT, R.string.athlete_menu_guided_workout),
        item("train-plan", AthleteMenuGroup.TRAINING, AthleteDest.TRAIN_PLAN, R.string.athlete_menu_train_plan),
        item("community", AthleteMenuGroup.PEOPLE, AthleteDest.COMMUNITY, R.string.athlete_menu_community),
        item("discover", AthleteMenuGroup.PEOPLE, AthleteDest.DISCOVER, R.string.athlete_menu_discover),
        item("programs", AthleteMenuGroup.PEOPLE, AthleteDest.PROGRAMS, R.string.athlete_menu_programs),
        item("notifications", AthleteMenuGroup.PEOPLE, AthleteDest.NOTIFICATIONS, R.string.athlete_menu_notifications),
        item("profile", AthleteMenuGroup.ACCOUNT, AthleteDest.PROFILE, R.string.athlete_menu_profile),
        item("devices", AthleteMenuGroup.ACCOUNT, AthleteDest.TELEMETRY, R.string.athlete_menu_devices),
        item("settings", AthleteMenuGroup.ACCOUNT, AthleteDest.SETTINGS, R.string.athlete_menu_settings),
        item("help", AthleteMenuGroup.ACCOUNT, AthleteDest.HELP, R.string.athlete_menu_help),
        item("persona", AthleteMenuGroup.ACCOUNT, AthleteDest.PERSONA, R.string.athlete_menu_persona),
    )

    /** Web athlete menu ids with no Android destination yet. Each needs a reason. */
    val WEB_ONLY: Map<String, String> = mapOf(
        "meals" to "Meals are a tab inside the Nutrition screen on Android.",
        "grocery" to "Grocery is a tab inside the Nutrition screen on Android.",
        "recipes" to "Recipes are a tab inside the Nutrition screen on Android.",
        "martial-arts" to "Fight Mode covers martial arts on Android.",
        "trainer" to "Coach and trainer search lives in Discover on Android.",
        "coaches" to "Coach and trainer search lives in Discover on Android.",
        "my-coach" to "No Android screen yet.",
        "inbox" to "No Android inbox yet.",
        "profile-coach" to "The Coach upsell lives in Profile on Android.",
        "privacy" to "Privacy controls live in Settings on Android.",
        "zenith-os" to "The licensable showcase is a web surface. Android uses the same tokens without a separate page.",
    )

    /** Android menu ids the web menu does not have yet. Each needs a reason. */
    val ANDROID_ONLY: Map<String, String> = mapOf(
        "daily" to "Daily activity screen; no web page yet.",
        "sleep" to "Sleep screen; no web page yet.",
        "routes" to "Routes hub; no web page yet.",
        "guided-workout" to "Guided strength workout; no web page yet.",
        "train-plan" to "Training plan screen; no web page yet.",
    )

    /** Destinations that are not menu entries, each with a reason. */
    val NOT_IN_MENU: Map<AthleteDest, String> = mapOf(
        AthleteDest.ACTIVITY_ROUTE to "One route, opened from Routes or Train.",
        AthleteDest.SPORT_SELECTOR to "Step inside Train.",
        AthleteDest.SESSION to "One session, opened from Sessions.",
        AthleteDest.VAULT to "Legacy alias of Progress (achievements).",
        AthleteDest.HOME to "Legacy alias of Ascend (dashboard).",
    )

    fun groups(): List<Pair<AthleteMenuGroup, List<AthleteMenuItem>>> =
        AthleteMenuGroup.entries.map { group -> group to items.filter { it.group == group } }
            .filter { it.second.isNotEmpty() }

    /** Menu entry for the current route, so the sheet can highlight it. */
    fun activeItem(route: String?): AthleteMenuItem? {
        if (route == null) return null
        return items.firstOrNull { it.dest.route == route }
            ?: when (route) {
                AthleteDest.HOME.route -> items.firstOrNull { it.dest == AthleteDest.DASHBOARD }
                AthleteDest.VAULT.route -> items.firstOrNull { it.dest == AthleteDest.ASCEND }
                else -> null
            }
    }

    private fun item(id: String, group: AthleteMenuGroup, dest: AthleteDest, @StringRes label: Int) =
        AthleteMenuItem(id, group, dest, label)
}
