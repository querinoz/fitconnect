package com.fitconnect.android.athlete.ui.train

import com.fitconnect.android.athlete.domain.SessionStatus
import com.fitconnect.android.athlete.domain.TrainingSession
import com.fitconnect.android.sports.domain.SportId
import java.time.LocalDate
import java.time.ZoneId
import org.junit.Assert.assertEquals
import org.junit.Test

class ZenithTrainLogicTest {
    private val zone = ZoneId.of("Europe/Lisbon")
    private fun at(date: LocalDate, hour: Int = 9) = date.atTime(hour, 0).atZone(zone).toInstant().toEpochMilli()
    private fun session(date: LocalDate, min: Int, status: SessionStatus = SessionStatus.COMPLETED) = TrainingSession(
        id = "$date-$min", title = "t", sport = SportId.STRENGTH, scheduledAtEpochMs = at(date), durationMin = min,
        status = status, exercises = emptyList(), notes = null, coachFeedback = null, mediaUrls = emptyList(),
    )

    @Test
    fun weekProgress_countsOnlyCompletedSessionsOfThisWeekUpToToday() {
        val thursday = LocalDate.of(2026, 10, 8)
        val monday = thursday.minusDays(3)
        val p = weekProgress(
            listOf(
                session(monday, 40),
                session(monday, 20),
                session(thursday, 55),
                session(thursday.plusDays(1), 30, SessionStatus.UPCOMING),
                session(monday.minusDays(1), 60), // last Sunday: previous week
                session(thursday.minusDays(1), 45, SessionStatus.CANCELLED),
            ),
            nowMs = at(thursday, 18),
            zone = zone,
        )
        assertEquals(listOf(60, 0, 0, 55, 0, 0, 0), p.minutesPerDay)
        assertEquals(3, p.workouts)
        assertEquals(3, p.todayIndex)
    }

    @Test
    fun weekProgress_emptyWhenNoSessions() {
        val p = weekProgress(emptyList(), at(LocalDate.of(2026, 10, 5)), zone)
        assertEquals(0, p.workouts)
        assertEquals(0, p.todayIndex)
        assertEquals(List(7) { 0 }, p.minutesPerDay)
    }

    @Test
    fun trainBand_thresholds() {
        assertEquals(TrainBand.GOOD, trainBand(70))
        assertEquals(TrainBand.MODERATE, trainBand(69))
        assertEquals(TrainBand.MODERATE, trainBand(40))
        assertEquals(TrainBand.LOW, trainBand(39))
    }
}
