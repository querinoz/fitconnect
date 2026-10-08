package com.fitconnect.android.designui.neumorphic

import com.fitconnect.android.design.EliteSurfaceCharts
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.design.EliteSurfaceDepth
import com.fitconnect.android.design.EliteSurfaceRings
import com.fitconnect.android.design.EliteSurfaceGlass
import com.fitconnect.android.design.EliteSurfaceRadius
import com.fitconnect.android.designui.theme.toColor
import org.junit.Assert.assertEquals
import org.junit.Test

class EosGlassColorsTest {

    @Test
    fun glassColorsMatchGeneratedTokens() {
        assertEquals(0x12FFFFFFL, EliteSurfaceColors.GLASS_BG)
        assertEquals(0x21FFFFFFL, EliteSurfaceColors.GLASS_BORDER)
        assertEquals(EosGlassColors.Fill, EliteSurfaceColors.GLASS_BG.toColor())
        assertEquals(EosGlassColors.Border, EliteSurfaceColors.GLASS_BORDER.toColor())
    }

    @Test
    fun glassBlurAndRadiusTokensAreCanonical() {
        assertEquals(12, EliteSurfaceGlass.BLUR_STANDARD)
        assertEquals(10, EliteSurfaceGlass.BLUR_MIN)
        assertEquals(16, EliteSurfaceGlass.BLUR_MAX)
        // Zenith redesign (owner decision 8): molded cards share the 16 pt card corner.
        assertEquals(16, EliteSurfaceRadius.NEUMORPHIC)
        assertEquals(EliteSurfaceRadius.CARD, EliteSurfaceRadius.NEUMORPHIC)
    }

    /** Canva 01 ring hues at full neon (owner override of ADR-011 for rings only, 2026-10-08). */
    @Test
    fun ringRolesUseCanvaZenithHues() {
        assertEquals(0xFF3DBC62L, EliteSurfaceRings.READINESS)
        assertEquals(0xFF1EC0C8L, EliteSurfaceRings.RECOVERY)
        assertEquals(0xFF9975DEL, EliteSurfaceRings.SLEEP)
        assertEquals(0xFF40ADDFL, EliteSurfaceRings.LOAD)
        assertEquals(EliteSurfaceColors.VOLTLINE, EliteSurfaceRings.CALORIES)
        // ADR-011 still governs multi-series charts: chart series stay desaturated.
        assertEquals(0xFF7EA200L, EliteSurfaceCharts.READINESS)
    }

    /** Glass depth budget: never more than three blurred layers, blur inside the 16-32 dp band. */
    @Test
    fun depthTokensKeepBlurBudget() {
        assertEquals(3, EliteSurfaceDepth.MAX_BLUR_LAYERS)
        assert(EliteSurfaceDepth.BLUR_CARD in 16..32)
        assert(EliteSurfaceDepth.BLUR_CHROME in 16..32)
        assert(EliteSurfaceDepth.GLASS_SCRIM_ALPHA >= 0.7f) { "fallback scrim must keep AA text contrast" }
    }

    @Test
    fun chartPaletteMatchesApprovedSpec() {
        assertEquals(0xFFC8FF00L, EliteSurfaceColors.CHART_VOLTLINE)
        assertEquals(0xFF7ED957L, EliteSurfaceColors.CHART_SUCCESS)
        assertEquals(0xFFE24B4AL, EliteSurfaceColors.CHART_NEGATIVE)
        assertEquals(0xFF5B9BD1L, EliteSurfaceColors.CHART_SECONDARY)
        assertEquals(0xFF262F47L, EliteSurfaceColors.CHART_MUTED)
        assertEquals(0xFF5B6478L, EliteSurfaceColors.CHART_AXIS)
        assertEquals(0xFF5B9BD1L, EliteSurfaceColors.CHART_ZONE_1)
        assertEquals(0xFF5DCAA5L, EliteSurfaceColors.CHART_ZONE_2)
        assertEquals(0xFF97C459L, EliteSurfaceColors.CHART_ZONE_3)
        assertEquals(0xFFEF9F27L, EliteSurfaceColors.CHART_ZONE_4)
        assertEquals(0xFFE24B4AL, EliteSurfaceColors.CHART_ZONE_5)
    }

    @Test
    fun chartSemanticRolesResolveToPalette() {
        assertEquals(EliteSurfaceColors.CHART_VOLTLINE, EliteSurfaceCharts.VOLTLINE)
        assertEquals(EliteSurfaceColors.CHART_SUCCESS, EliteSurfaceCharts.SUCCESS)
        assertEquals(EliteSurfaceColors.CHART_NEGATIVE, EliteSurfaceCharts.NEGATIVE)
        assertEquals(EliteSurfaceColors.CHART_ZONE_3, EliteSurfaceCharts.ZONE_3)
    }
}
