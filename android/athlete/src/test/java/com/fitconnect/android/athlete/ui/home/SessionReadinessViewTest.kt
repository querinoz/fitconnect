package com.fitconnect.android.athlete.ui.home

import com.fitconnect.android.athlete.domain.AthleteDataProvenance
import com.fitconnect.android.athlete.domain.Provenanced
import com.fitconnect.android.sports.intelligence.HonestMetric
import com.fitconnect.android.sports.intelligence.HonestyStatus
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class SessionReadinessViewTest {
    @Test
    fun demoReadinessOnHojeIsNotAlsoCalledUnavailable() {
        val demo = Provenanced(59, AthleteDataProvenance.LOCAL_DEMO)
        val metric = honestReadiness(demo)
        assertEquals(HonestyStatus.UNAVAILABLE, metric.status) // still never "measured"
        val view = sessionReadinessView(metric, demoReadinessScore(demo))
        assertEquals(59, view.score)
        assertTrue(view.isDemo)
    }

    @Test
    fun measuredWinsAndMissingStaysMissing() {
        val measured = sessionReadinessView(HonestMetric.available(81), demoScore = 40)
        assertEquals(81, measured.score)
        assertFalse(measured.isDemo)
        val missing = sessionReadinessView(HonestMetric.missing(), demoScore = null)
        assertNull(missing.score)
        assertEquals(HonestyStatus.MISSING, missing.status)
    }

    @Test
    fun onlyLocalDemoProvidesADemoScore() {
        assertNull(demoReadinessScore(null))
        assertNull(demoReadinessScore(Provenanced(70, AthleteDataProvenance.INSUFFICIENT_DATA)))
        assertEquals(64, demoReadinessScore(Provenanced(64, AthleteDataProvenance.LOCAL_DEMO)))
    }
}
