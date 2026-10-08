package com.fitconnect.android.athlete.ui.ascend

import com.fitconnect.android.athlete.domain.AthleteDataProvenance
import com.fitconnect.android.athlete.domain.Provenanced
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class AscendLogicTest {
    @Test
    fun demoValuesOnlyInsideLocalDemoSession() {
        val demo = Provenanced(59, AthleteDataProvenance.LOCAL_DEMO, "demo")
        assertNull(honestValue(demo, sessionLocalDemo = false))
        assertEquals(AscendValue(59, true), honestValue(demo, sessionLocalDemo = true))
    }

    @Test
    fun measuredShownAndInsufficientHidden() {
        assertEquals(AscendValue(61, false), honestValue(Provenanced(61, AthleteDataProvenance.MEASURED, "t"), false))
        assertNull(honestValue(Provenanced(0, AthleteDataProvenance.INSUFFICIENT_DATA, "t"), true))
        assertNull(honestValue<Int>(null, true))
    }

    @Test
    fun parsesSleepLabels() {
        assertEquals(438, parseSleepMinutes("7h 18m"))
        assertEquals(480, parseSleepMinutes("8h"))
        assertNull(parseSleepMinutes("Sem dados"))
    }

    @Test
    fun insightKinds() {
        assertEquals(InsightKind.NO_DATA, insightKind(null, null))
        assertEquals(InsightKind.STRONG, insightKind(78, 1.2f))
        assertEquals(InsightKind.REST, insightKind(78, 1.7f))
        assertEquals(InsightKind.STEADY, insightKind(59, null))
        assertEquals(InsightKind.REST, insightKind(30, null))
    }
}
