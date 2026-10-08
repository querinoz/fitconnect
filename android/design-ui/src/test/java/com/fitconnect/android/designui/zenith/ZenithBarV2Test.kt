package com.fitconnect.android.designui.zenith

import androidx.compose.ui.unit.dp
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Owner decision 28 (2026-10-08 18:40 PT): glass pill bar without the centre orb; small floating Persona. */
class ZenithBarV2Test {
    @Test
    fun personaIsASmallFloatingButton() {
        assertTrue(ZenithBarV2.PersonaSize in 44.dp..48.dp)
        assertEquals(ZenithBarV2.PersonaSize + ZenithBarV2.PersonaGap * 2, ZenithPersonaClearance)
    }

    @Test
    fun barIsARoundedPillThatReservesItsOwnSpace() {
        assertTrue(ZenithBarV2.Corner >= 16.dp)
        assertTrue(ZenithBarV2.ActiveCorner >= 16.dp)
        assertEquals(ZenithBarV2.Height + ZenithBarV2.BottomMargin, ZenithBottomBarReserve)
    }

    @Test
    fun barNoLongerCarriesTheCentreOrb() {
        val root = generateSequence(File("").absoluteFile) { it.parentFile }.first { File(it, "settings.gradle.kts").exists() }
        val src = File(root, "design-ui/src/main/java/com/fitconnect/android/designui/zenith/ZenithBottomBar.kt").readText()
        val bar = src.substringAfter("fun ZenithBottomBar(").substringBefore("private fun BarTab(")
        assertFalse(bar.contains("ZenithOrb("))
        assertTrue(src.substringAfter("fun ZenithPersonaButton(").contains("ZenithOrb("))
    }
}
