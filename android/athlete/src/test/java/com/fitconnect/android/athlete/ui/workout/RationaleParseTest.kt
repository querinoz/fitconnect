package com.fitconnect.android.athlete.ui.workout

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class RationaleParseTest {
    @Test fun up() = assertEquals("up" to listOf("8", "2.5"), parseRationale("Double progression: hit top of rep range (8) — +2.5kg, reset reps."))
    @Test fun hold() = assertEquals("hold", parseRationale("Double progression: missed reps — hold weight and rebuild rep range.")?.first)
    @Test fun rep() = assertEquals(listOf("7", "8", "60.0"), parseRationale("Double progression: add rep within range (7–8) at 60.0kg.")?.second)
    @Test fun unknownHidden() = assertNull(parseRationale("something else"))
}
