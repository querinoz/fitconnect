package com.fitconnect.android.designui.zenith

import com.fitconnect.android.design.EliteSurfaceColors
import org.junit.Assert.assertEquals
import org.junit.Test

/** Canva 02 "Animações do orb" numbers. */
class ZenithOrbMotionTest {
    @Test
    fun idlePulseIs2400msFrom1To106AtSixtyPercentGlow() {
        assertEquals(2400, ZenithOrbMotion.IDLE_CYCLE_MS)
        assertEquals(1.06f, ZenithOrbMotion.glowPeak(ZenithOrbState.Idle), 0.0001f)
        assertEquals(0.6f, ZenithOrbMotion.glowAlpha(ZenithOrbState.Idle), 0.0001f)
    }

    @Test
    fun thinkingOrbitsThreeParticlesIn1800ms() {
        assertEquals(1800, ZenithOrbMotion.THINKING_ORBIT_MS)
        assertEquals(3, ZenithOrbMotion.THINKING_PARTICLES)
    }

    @Test
    fun speakingGlowExpandsTo112AtFullOpacity() {
        assertEquals(1.12f, ZenithOrbMotion.glowPeak(ZenithOrbState.Speaking), 0.0001f)
        assertEquals(1f, ZenithOrbMotion.glowAlpha(ZenithOrbState.Speaking), 0.0001f)
    }

    @Test
    fun ringIsIrisAndTurnsTelemetryWhileListening() {
        assertEquals(EliteSurfaceColors.IRIS, ZenithOrbMotion.ringColor(ZenithOrbState.Idle))
        assertEquals(EliteSurfaceColors.TELEMETRY, ZenithOrbMotion.ringColor(ZenithOrbState.Listening))
    }

    @Test
    fun orbIs56dpLikeTheCanvaSpec() {
        assertEquals(56f, ZenithSpec.OrbDiameter.value, 0.0001f)
        assertEquals(24f, ZenithSpec.Gutter.value, 0.0001f)
        assertEquals(20f, ZenithSpec.CardRadius.value, 0.0001f)
    }
}
