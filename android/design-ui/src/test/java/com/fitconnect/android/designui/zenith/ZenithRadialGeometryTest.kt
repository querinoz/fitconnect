package com.fitconnect.android.designui.zenith

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.abs
import kotlin.math.hypot

class ZenithRadialGeometryTest {
    @Test
    fun sixItemsUseTheCanva02PositionsClockwiseFromTheTop() {
        val w = 411f
        val centers = radialItemCenters(6, w)
        assertEquals(6, centers.size)
        assertEquals(0f, centers[0].first, 0.01f)
        assertTrue("Treino straight above the orb", centers[0].second < 0f)
        assertTrue("Nutrição upper right", centers[1].first > 0f && centers[1].second < 0f)
        assertTrue("Sono lower right", centers[2].first > 0f && centers[2].second > 0f)
        assertTrue("Definições straight below", abs(centers[3].first) < 0.01f && centers[3].second > 0f)
        assertTrue("Insights lower left", centers[4].first < 0f && centers[4].second > 0f)
        assertTrue("Recuperação upper left", centers[5].first < 0f && centers[5].second < 0f)
    }

    @Test
    fun itemsStayOnScreenClearTheOrbAndDoNotOverlap() {
        for (width in listOf(360f, 393f, 411f, 600f)) {
            val w = radialWidth(width)
            val button = RADIAL_BUTTON_FRACTION * w
            val orb = RADIAL_ORB_FRACTION * w
            val centers = radialItemCenters(6, width)
            centers.forEach { (x, y) ->
                assertTrue("item off screen at width $width", abs(x) + button / 2f <= width / 2f)
                assertTrue("item overlaps the orb at width $width", hypot(x, y) - button / 2f >= orb / 2f + 8f)
            }
            centers.indices.forEach { i ->
                val a = centers[i]
                val b = centers[(i + 1) % centers.size]
                assertTrue("neighbours too close at width $width", hypot(a.first - b.first, a.second - b.second) >= button + 12f)
            }
            assertTrue("close button below the last item", RADIAL_CLOSE_FRACTION * w > centers[3].second + button)
        }
    }

    @Test
    fun scrimHidesBrightContentUnderneath() {
        assertTrue(RADIAL_SCRIM_ALPHA >= 0.95f)
    }
}
