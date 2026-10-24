package com.fitconnect.android.designui.zenith

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Owner decision 30 (2026-10-24): opaque bar, 64-72dp row, centre TRAIN 52-56dp with a 56dp hit area. */
class ZenithBarV2Test {
    @Test
    fun barGeometryMatchesSpec() {
        assertTrue(ZenithBarV2.Height in 64.dp..72.dp)
        assertTrue(ZenithBarV2.TrainDisc in 52.dp..56.dp)
        assertTrue(ZenithBarV2.TrainHit >= 56.dp)
        assertEquals(Color(0xFF090F19), ZenithBarV2.Background)
        assertEquals(ZenithBarV2.Height + ZenithBarV2.BottomMargin, ZenithBottomBarReserve)
        assertTrue(ZenithPersonaClearance in 16.dp..24.dp)
    }

    @Test
    fun barIsOpaqueWithoutGlassOrOrb() {
        val root = generateSequence(File("").absoluteFile) { it.parentFile }.first { File(it, "settings.gradle.kts").exists() }
        val src = File(root, "design-ui/src/main/java/com/fitconnect/android/designui/zenith/ZenithBottomBar.kt").readText()
        val bar = src.substringAfter("fun ZenithBottomBar(").substringBefore("private fun TrainTab(")
        assertFalse(bar.contains("ZenithOrb("))
        assertFalse(bar.contains("zenithBackdropGlass"))
        assertTrue(bar.contains("ZenithBarV2.Background"))
    }
}
