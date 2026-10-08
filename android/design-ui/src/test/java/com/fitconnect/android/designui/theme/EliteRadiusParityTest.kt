package com.fitconnect.android.designui.theme

import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * Role radii must equal the web values (apps/web/app/elite-os.css --eos-radius-*,
 * Tailwind rounded-glass / rounded-glass-lg). The web side is checked by
 * apps/web/lib/design-system/tokens-sync.test.ts against the same RADIUS_TOKENS.
 */
class EliteRadiusParityTest {
    @Test
    fun roleRadiiMatchWeb() {
        assertEquals(12.dp, EliteRadius.Nested)
        assertEquals(18.dp, EliteRadius.Control)
        assertEquals(20.dp, EliteRadius.Glass)
        assertEquals(24.dp, EliteRadius.Card)
        assertEquals(28.dp, EliteRadius.Modal)
    }
}
