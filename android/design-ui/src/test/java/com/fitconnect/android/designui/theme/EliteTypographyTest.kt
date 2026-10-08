package com.fitconnect.android.designui.theme

import androidx.compose.ui.text.font.FontFamily
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Test

class EliteTypographyTest {

    @Test
    fun headlineSmall_usesBundledFont_notPlatformDefault() {
        val bodyFamily = EliteTypographyStyles.bodySmall.fontFamily
        assertNotEquals(FontFamily.Default, bodyFamily)
        assertEquals(bodyFamily, EliteTypographyStyles.headlineSmall.fontFamily)
        assertEquals(bodyFamily, EliteTypographyStyles.titleSmall.fontFamily)
    }

    @Test
    fun metricStyles_useMonoFamily() {
        assertEquals(EliteMonoTextStyle.fontFamily, EliteMetricTextStyle.fontFamily)
    }

    /** Zenith (owner decision 7): one family, Inter, for every slot; numerics keep tabular figures. */
    @Test
    fun everySlotUsesInter_withTabularFigures() {
        val t = EliteTypographyStyles
        listOf(
            t.displayLarge, t.displayMedium, t.displaySmall, t.headlineLarge, t.headlineMedium,
            t.headlineSmall, t.titleLarge, t.titleMedium, t.titleSmall, t.bodyLarge, t.bodyMedium,
            t.bodySmall, t.labelLarge, t.labelMedium, t.labelSmall,
            EliteMetricTextStyle, EliteMetricHeroTextStyle, EliteMonoTextStyle,
        ).forEach { style ->
            assertEquals(EliteInter, style.fontFamily)
            assertEquals("tnum", style.fontFeatureSettings)
        }
    }
}
