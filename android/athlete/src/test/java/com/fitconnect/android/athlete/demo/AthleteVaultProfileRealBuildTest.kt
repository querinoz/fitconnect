package com.fitconnect.android.athlete.demo

import com.fitconnect.android.athlete.domain.AthleteDataProvenance
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

/** Real builds (allowLocalDemoContent=false) must never show catalog numbers on Vault/Profile. */
class AthleteVaultProfileRealBuildTest {
    @Before
    fun failClosed() {
        AthleteContentResolver.allowLocalDemoContent = false
    }

    @Test
    fun vaultProgressIsEmptyNotDemo() {
        val ui = AthleteContentResolver.vaultProgress()
        assertFalse(ui.isAnyDemo)
        assertTrue(ui.xpWeekly.isEmpty())
        assertTrue(ui.streakWeekly.isEmpty())
        assertEquals(AthleteDataProvenance.INSUFFICIENT_DATA, ui.heroStreakDays.provenance)
    }

    @Test
    fun vaultBadgesHaveNoCatalogDistance() {
        val ui = AthleteContentResolver.vaultBadges()
        assertFalse(ui.isDemo)
        assertEquals(0.0, ui.shareableKm, 0.0)
        assertEquals(0.0, ui.privateKm, 0.0)
        assertFalse(ui.summary.contains(AthleteDemoCatalog.MODE_LABEL))
    }

    @Test
    fun profileSurfaceIsNotDemo() {
        val ui = AthleteContentResolver.profileSurface("Ana")
        assertFalse(ui.isAnyDemo)
        assertFalse(ui.bodyMetricsDemo)
        assertFalse(ui.goalsDemo)
        assertEquals("Ana", ui.displayName.value)
        assertEquals(AthleteDataProvenance.MEASURED, ui.displayName.provenance)
    }
}
