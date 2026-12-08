package com.fitconnect.android.designui.zenith

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * Canva fidelity spec (designs 01 "Zenith core" and 02 "Persona orb / UI spec", 2026-10-08).
 * Measured from the Canva frames: plain Floor background, dark translucent cards with a 1dp light
 * rim, 16dp card radius and padding, 24dp screen gutters, compact type (13-14sp body, 10-11sp caps
 * labels), 56dp Persona orb. Ring colours follow Canva 01 (ADR-011 override, see
 * docs/design/zenith-depth-system.md).
 */
object ZenithSpec {
    val Gutter = 24.dp
    val CardRadius = 20.dp
    val CardPadding = 16.dp
    val CardGap = 12.dp
    val SectionGap = 20.dp
    val OrbDiameter = 56.dp
    val OrbRadialDiameter = 100.dp
    val BarHeight = 64.dp
    val StoryDiameter = 56.dp

    /** Card fill: dark translucent (#0F141F at 88%) so the Floor barely shows through. */
    /** Floor #070B14 at 78% — same scrim as web `--eos-glass-scrim`. Not a blue plate. */
    val CardFill = Color(0xC7070B14)
    val CardFillRaised = Color(0xE6111827)
    val CardRim = Color(0x2EFFFFFF)
    val CardRimFaint = Color(0x14FFFFFF)
    val CardHighlight = Color(0x17FFFFFF)
    val Muted = Color(0xFF8A93A6)
    val Subtle = Color(0xFF5D6577)
    val Track = Color(0x1AFFFFFF)

    /** Canva 01 Ascend ring colours. */
    val RingReadiness = Color(0xFF3DBC62)
    val RingRecovery = Color(0xFF1EC0C8)
    val RingSleep = Color(0xFF9975DE)
    val RingLoad = Color(0xFF40ADDF)

    val Title = 15.sp
    val Body = 13.sp
    val Label = 10.sp
    val Caption = 11.sp
}
