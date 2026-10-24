package com.fitconnect.android.athlete.demo

import com.fitconnect.android.athlete.domain.AthleteDataProvenance
import com.fitconnect.android.athlete.domain.CoachMessage
import com.fitconnect.android.athlete.domain.DailyReadiness
import com.fitconnect.android.athlete.domain.HomeSnapshot
import com.fitconnect.android.athlete.domain.SessionStatus
import com.fitconnect.android.athlete.domain.TrainingSession
import com.fitconnect.android.athlete.domain.WeatherBrief
import com.fitconnect.android.sports.domain.SportId
import com.fitconnect.android.telemetry.aggregate.AggregationEngine
import com.fitconnect.android.telemetry.integration.AthleteTelemetryFacade
import com.fitconnect.android.telemetry.store.InMemoryTelemetryStore
import com.fitconnect.android.telemetry.time.SystemTelemetryClock
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class AthleteContentResolverTest {

    @org.junit.Before
    fun enableDemoForCatalogTests() {
        AthleteContentResolver.allowLocalDemoContent = true
    }

    @org.junit.After
    fun restoreFailClosed() {
        AthleteContentResolver.allowLocalDemoContent = false
    }

    @Test
    fun realBuildNeverRendersCatalogMetrics() = runBlocking {
        AthleteContentResolver.allowLocalDemoContent = false
        val ui = AthleteContentResolver.todayReadiness(athleteId, homeSnapshot(readiness()), emptyFacade)
        assertTrue(!ui.isAnyDemo)
        assertTrue(ui.readinessUnavailable)
        assertEquals(AthleteDataProvenance.INSUFFICIENT_DATA, ui.hrvMs.provenance)
        assertEquals(AthleteDataProvenance.INSUFFICIENT_DATA, ui.steps.provenance)
        assertEquals("", ui.sleepLabel.value)
        val analysis = AthleteContentResolver.analysisSurface()
        assertTrue(analysis.weeklyLoad.isEmpty() && analysis.hrvTrendMs.isEmpty() && !analysis.isAnyDemo)
        val map = AthleteContentResolver.discoverMapPreview(null, null)
        assertTrue(!map.isAnyDemo)
        assertEquals(AthleteDataProvenance.INSUFFICIENT_DATA, map.heartRateBpm.provenance)
    }

    private val athleteId = "ath-test"

    private fun homeSnapshot(readiness: DailyReadiness) = HomeSnapshot(
        greeting = "Good evening, Test",
        readiness = readiness,
        weather = WeatherBrief("Clear", 18),
        nextSession = TrainingSession(
            id = "s1",
            title = "Run",
            sport = SportId.RUNNING,
            scheduledAtEpochMs = 0L,
            durationMin = 45,
            status = SessionStatus.UPCOMING,
            exercises = emptyList(),
            notes = null,
            coachFeedback = null,
            mediaUrls = emptyList(),
        ),
        coachMessage = CoachMessage("m1", "Coach", "Hi", 0L, false),
        tasks = emptyList(),
        recentActivity = emptyList(),
        quickActions = emptyList(),
    )

    private fun readiness(
        recoveryScore: Int = 85,
        hrvMs: Int = AthleteDemoCatalog.FALLBACK_HRV_MS,
        trainingLoad: Double = 0.82,
    ) = DailyReadiness(
        score = recoveryScore,
        recoveryScore = recoveryScore,
        sleepQuality = AthleteDemoCatalog.FALLBACK_SLEEP_QUALITY,
        hrvMs = hrvMs,
        restingHrBpm = AthleteDemoCatalog.FALLBACK_RESTING_HR_BPM,
        trainingLoad = trainingLoad,
        recommendation = "Go easy",
        recoveryRecommendation = "Sleep",
        warnings = emptyList(),
        aiSummary = "Summary",
    )

    private val emptyFacade = AthleteTelemetryFacade(
        InMemoryTelemetryStore(),
        AggregationEngine(InMemoryTelemetryStore()),
        SystemTelemetryClock,
    )

    @Test
    fun marksAllDemoWhenTelemetryEmpty() = runBlocking {
        val ui = AthleteContentResolver.todayReadiness(
            athleteId = athleteId,
            home = homeSnapshot(readiness()),
            telemetry = emptyFacade,
        )
        assertTrue(ui.isAnyDemo)
        assertEquals(AthleteDataProvenance.LOCAL_DEMO, ui.hrvMs.provenance)
        assertEquals(AthleteDemoCatalog.FALLBACK_SLEEP_LABEL, ui.sleepLabel.value)
        assertEquals(AthleteDataProvenance.LOCAL_DEMO, ui.readinessPercent.provenance)
    }

    @Test
    fun readinessChartAppendsLatestScore() {
        val points = AthleteContentResolver.readinessChartPoints(88)
        assertEquals(5, points.size)
        assertEquals(88f, points.last().y)
        assertEquals(4f, points.last().x)
    }

    @Test
    fun discoverMapPreviewUsesCatalogWhenRouteMissing() {
        val ui = AthleteContentResolver.discoverMapPreview(null, null)
        assertTrue(ui.isAnyDemo)
        assertEquals(AthleteDemoCatalog.DISCOVER_MAP_DISTANCE_KM, ui.distanceKm.value, 0.01)
        assertEquals(AthleteDemoCatalog.DISCOVER_MAP_HR_BPM, ui.heartRateBpm.value)
    }

    @Test
    fun vaultBadgesSeparatesShareableAndPrivate() {
        val ui = AthleteContentResolver.vaultBadges()
        assertTrue(ui.isDemo)
        assertTrue(ui.shareableKm > 0.0)
        assertTrue(ui.privateKm > 0.0)
        assertTrue(ui.summary.contains(AthleteDemoCatalog.MODE_LABEL))
    }

    @Test
    fun profileSurfaceMarksDemo() {
        val ui = AthleteContentResolver.profileSurface("Test Athlete")
        assertTrue(ui.isAnyDemo)
        assertEquals(AthleteDataProvenance.LOCAL_DEMO, ui.displayName.provenance)
        assertEquals(AthleteDemoCatalog.HEXATAR_DETERMINISTIC_NOTE, ui.hexatarNote)
    }

    @Test
    fun analysisSurfaceProvidesDemoCharts() {
        val ui = AthleteContentResolver.analysisSurface()
        assertTrue(ui.isAnyDemo)
        assertEquals(7, ui.weeklyLoad.size)
        assertEquals(AthleteDemoCatalog.ANALYSIS_TODAY_INDEX, ui.todayIndex)
        assertEquals(7, ui.hrvTrendMs.size)
        assertEquals(5, ui.zoneMinutes.size)
        assertEquals(AthleteDemoCatalog.ANALYSIS_HRV_DELTA_PCT, ui.hrvDeltaPercent.value, 0.01f)
    }

    @Test
    fun vaultProgressProvidesDemoCharts() {
        val ui = AthleteContentResolver.vaultProgress()
        assertTrue(ui.isAnyDemo)
        assertEquals(7, ui.xpWeekly.size)
        assertEquals(AthleteDemoCatalog.VAULT_HERO_STREAK_DAYS, ui.heroStreakDays.value)
        assertEquals(AthleteDemoCatalog.VAULT_XP_TODAY_INDEX, ui.xpTodayIndex)
    }

    @Test
    fun trainSurfaceDetectsDemoCapture() {
        val demo = AthleteContentResolver.trainSurface(AthleteDemoCatalog.TRAIN_CAPTURE_SOURCE)
        assertTrue(demo.isDemoCapture)
        val live = AthleteContentResolver.trainSurface("HEALTH_CONNECT")
        assertTrue(!live.isDemoCapture)
    }
}
