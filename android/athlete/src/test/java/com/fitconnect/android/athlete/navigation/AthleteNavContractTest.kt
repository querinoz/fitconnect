package com.fitconnect.android.athlete.navigation

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import com.fitconnect.android.sports.guided.catalog.GuidedPlanCatalog
import com.fitconnect.android.sports.guided.domain.WorkoutPhase
import java.io.File

/** Canva Zenith IA: Feed · Map · Ascend · Profile (+ Train FAB). */
class AthleteNavContractTest {
    @Test
    fun fourDestinationsPlusTrainAction() {
        val tabs = AthleteDest.bottomTabs.map { it.name }
        assertEquals(listOf("FEED", "MAP", "DASHBOARD", "PROFILE"), tabs)
        assertEquals("Ascend", AthleteDest.DASHBOARD.label)
        assertEquals("Map", AthleteDest.MAP.label)
        assertFalse(AthleteDest.ACTIVITY.bottom)
        assertFalse(AthleteDest.ASCEND.bottom)
        assertFalse(AthleteDest.WORKOUT.bottom)
        assertFalse(AthleteDest.DISCOVER.bottom)
        assertFalse(AthleteDest.COMMUNITY.bottom)
        assertFalse(AthleteDest.NUTRITION.bottom)
        assertFalse(AthleteDest.ROUTES.bottom)
        assertFalse(AthleteDest.SPORT_SELECTOR.bottom)
        assertFalse(AthleteDest.TRAIN_PLAN.bottom)
        assertTrue(AthleteDest.FEED.bottom)
        assertTrue(AthleteDest.MAP.bottom)
        assertEquals("athlete/feed", AthleteDest.FEED.route)
        assertEquals("athlete/map", AthleteDest.MAP.route)
        assertTrue(AthleteDest.bottomTabs.size == 4)
    }

    @Test
    fun feedIsStartDestinationContract() {
        assertEquals("athlete/feed", AthleteDest.FEED.route)
        assertTrue(AthleteDest.bottomTabs.first() == AthleteDest.FEED)
    }

    @Test
    fun iaV12SecondaryRoutesExist() {
        assertEquals("athlete/sport-selector", AthleteDest.SPORT_SELECTOR.route)
        assertEquals("athlete/train-plan", AthleteDest.TRAIN_PLAN.route)
        assertEquals("athlete/routes", AthleteDest.ROUTES.route)
        assertEquals("athlete/nutrition", AthleteDest.NUTRITION.route)
        assertEquals("athlete/ascend", AthleteDest.ASCEND.route)
    }

    /** Regression: catalog plan cards opened athlete/training/{id} and showed "Couldn't load". */
    @Test
    fun guidedPlanCardsOpenGuidedWorkoutNotScheduledSession() {
        val ids = GuidedPlanCatalog.cards().map { it.plan.workoutId }
        assertTrue(ids.isNotEmpty())
        ids.forEach { id ->
            val route = GuidedPlanLaunch.route(id)
            assertEquals("athlete/workout/plan/$id", route)
            assertFalse(route.startsWith("athlete/training/"))
        }
        assertEquals("athlete/workout/plan/{planId}", GuidedPlanLaunch.ROUTE)
        val root = generateSequence(File("").absoluteFile) { it.parentFile }
            .first { File(it, "settings.gradle.kts").exists() }
        val nav = File(root, "athlete/src/main/java/com/fitconnect/android/athlete/navigation/AthleteNav.kt").readText()
        val trainPlanBlock = nav.substringAfter("TrainPlanScreen(").substringBefore(")\n")
        assertFalse(trainPlanBlock.contains("athlete/training"))
        assertTrue(trainPlanBlock.contains("GuidedPlanLaunch.route"))
    }

    @Test
    fun guidedPlanSelectionNeverReplacesLiveSessionOrUnknownPlan() {
        val known = GuidedPlanCatalog.cards().map { it.plan.workoutId }.toSet()
        val other = known.first { it != GuidedPlanCatalog.featuredId }
        assertTrue(GuidedPlanLaunch.shouldSelect(other, GuidedPlanCatalog.featuredId, WorkoutPhase.PREP, known))
        assertFalse(GuidedPlanLaunch.shouldSelect(other, other, WorkoutPhase.PREP, known))
        assertFalse(GuidedPlanLaunch.shouldSelect("not_a_plan", GuidedPlanCatalog.featuredId, WorkoutPhase.PREP, known))
        assertFalse(GuidedPlanLaunch.shouldSelect(null, GuidedPlanCatalog.featuredId, WorkoutPhase.PREP, known))
        assertFalse(GuidedPlanLaunch.shouldSelect(other, GuidedPlanCatalog.featuredId, WorkoutPhase.ACTIVE, known))
        assertFalse(GuidedPlanLaunch.shouldSelect(other, GuidedPlanCatalog.featuredId, WorkoutPhase.REST, known))
    }
}
