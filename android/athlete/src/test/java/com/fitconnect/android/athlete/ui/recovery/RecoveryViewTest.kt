package com.fitconnect.android.athlete.ui.recovery

import com.fitconnect.android.athlete.domain.RecoveryPoint
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class RecoveryViewTest {
    private val trend = listOf(RecoveryPoint("Seg", 72), RecoveryPoint("Ter", 78))

    @Test fun demoSessionHidesSeededRepositoryValues() {
        val v = buildRecoveryView(true, 78, 68, 48, trend, listOf("Rest"), listOf("Warn"), null, null, null)
        assertNull(v.score); assertNull(v.hrvMs); assertNull(v.restingHr)
        assertTrue(v.trend.isEmpty()); assertTrue(v.recommendations.isEmpty()); assertTrue(v.warnings.isEmpty())
    }

    @Test fun measuredVitalsShowEvenInDemo() {
        val v = buildRecoveryView(true, 78, 68, 48, trend, emptyList(), emptyList(), 61.4, 52.0, 420.0)
        assertEquals(61, v.hrvMs); assertEquals(52, v.restingHr); assertEquals(420, v.sleepMin)
    }

    @Test fun realSessionKeepsApiValues() {
        val v = buildRecoveryView(false, 78, 68, 48, trend, listOf("Rest"), emptyList(), null, null, null)
        assertEquals(78, v.score); assertEquals(2, v.trend.size); assertEquals(1, v.recommendations.size)
    }

    @Test fun formatsMinutes() = assertEquals("7h 05m", formatMinutes(425))
}
