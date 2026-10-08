package com.fitconnect.android.designui.zenith

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.abs
import kotlin.math.hypot

class ZenithRadialGeometryTest {
    private val bar = 72f

    @Test
    fun everyItemAndLabelSitsAboveTheBar() {
        for (width in listOf(360f, 393f, 411f, 600f)) {
            val centers = radialItemCenters(6, width, bar)
            assertEquals(6, centers.size)
            centers.forEach { (_, y) ->
                val bottom = y - RADIAL_ITEM_HEIGHT_DP / 2f
                assertTrue("label bottom $bottom must clear bar $bar at width $width", bottom >= bar + RADIAL_BAR_CLEARANCE_DP - 0.5f)
            }
        }
    }

    @Test
    fun itemsStayOnScreenAndDoNotOverlapEachOther() {
        for (width in listOf(360f, 393f, 411f)) {
            val centers = radialItemCenters(6, width, bar)
            centers.forEach { (x, _) -> assertTrue(abs(x) + RADIAL_ITEM_WIDTH_DP / 2f <= width / 2f) }
            centers.zipWithNext().forEach { (a, b) ->
                assertTrue("neighbours too close at width $width", hypot(a.first - b.first, a.second - b.second) >= 56f)
            }
        }
    }

    @Test
    fun scrimHidesBrightContentUnderneath() {
        assertTrue(RADIAL_SCRIM_ALPHA >= 0.85f)
    }
}
