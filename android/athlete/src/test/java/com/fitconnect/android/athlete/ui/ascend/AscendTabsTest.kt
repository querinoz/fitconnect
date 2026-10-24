package com.fitconnect.android.athlete.ui.ascend

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class AscendTabsTest {
    @Test fun ringIsEmptyWithoutVerifiedScore() {
        assertNull(overallFraction(null)); assertNull(overallFraction(140))
        assertEquals(0.5f, overallFraction(50)!!, 0.0001f)
    }
}
