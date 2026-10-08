package com.fitconnect.android.designui.zenith

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.design.EliteSurfaceMotionSpec
import com.fitconnect.android.design.EliteSurfaceRings
import com.fitconnect.android.designui.theme.EliteInter
import com.fitconnect.android.designui.theme.reduceMotionEnabled
import com.fitconnect.android.designui.theme.toColor

/** Canva 01 ring roles (owner override of ADR-011 for rings only, 2026-10-08). */
enum class RingRole(val argb: Long) {
    Readiness(EliteSurfaceRings.READINESS),
    Recovery(EliteSurfaceRings.RECOVERY),
    Sleep(EliteSurfaceRings.SLEEP),
    Load(EliteSurfaceRings.LOAD),
    Calories(EliteSurfaceRings.CALORIES),
}

/** Canva rings sweep 300 degrees, gap at the bottom. */
const val RING_SWEEP_DEGREES = 300f

/** Start angle (Compose: 0 = 3 o'clock, clockwise) that centres the gap at 6 o'clock. */
const val RING_START_DEGREES = 90f + (360f - RING_SWEEP_DEGREES) / 2f

/**
 * Neon metric ring. The value and label are always printed, so colour is never the only signal.
 * value = null draws the track only (pass the localized "Sem dados" as [display]).
 */
@Composable
fun GlowRing(
    value: Float?,
    display: String,
    label: String,
    role: RingRole,
    modifier: Modifier = Modifier,
    diameter: Dp = 68.dp,
    stroke: Dp = 6.dp,
    caption: String? = null,
) {
    val reduce = reduceMotionEnabled()
    val target = value?.coerceIn(0f, 1f) ?: 0f
    val progress = remember { Animatable(if (reduce) target else 0f) }
    LaunchedEffect(target, reduce) {
        if (reduce) {
            progress.snapTo(target)
        } else {
            progress.animateTo(target, tween(EliteSurfaceMotionSpec.RING_FILL_MS, easing = ZenithEase))
        }
    }
    val color = role.argb.toColor()
    val track = EliteSurfaceRings.TRACK.toColor()
    Column(
        modifier = modifier.clearAndSetSemantics { contentDescription = "$label: $display" },
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Box(modifier = Modifier.size(diameter), contentAlignment = Alignment.Center) {
            Canvas(modifier = Modifier.size(diameter)) {
                val sw = stroke.toPx()
                val inset = sw / 2f + sw
                val arcSize = Size(size.width - inset * 2, size.height - inset * 2)
                val topLeft = Offset(inset, inset)
                drawArc(track, RING_START_DEGREES, RING_SWEEP_DEGREES, false, topLeft, arcSize, style = Stroke(sw, cap = StrokeCap.Round))
                val sweep = RING_SWEEP_DEGREES * progress.value
                if (sweep > 0.5f) {
                    // Glow: two wider translucent passes under the crisp arc.
                    drawArc(color.copy(alpha = 0.14f), RING_START_DEGREES, sweep, false, topLeft, arcSize, style = Stroke(sw * 3f, cap = StrokeCap.Round))
                    drawArc(color.copy(alpha = 0.28f), RING_START_DEGREES, sweep, false, topLeft, arcSize, style = Stroke(sw * 1.8f, cap = StrokeCap.Round))
                    drawArc(color, RING_START_DEGREES, sweep, false, topLeft, arcSize, style = Stroke(sw, cap = StrokeCap.Round))
                }
            }
            Text(
                text = display,
                fontFamily = EliteInter,
                fontWeight = FontWeight.SemiBold,
                fontSize = if (display.length > 4) 12.sp else 16.sp,
                color = EliteSurfaceColors.ON_SURFACE.toColor(),
                textAlign = TextAlign.Center,
            )
        }
        Text(
            text = label,
            fontFamily = EliteInter,
            fontWeight = FontWeight.Medium,
            fontSize = 11.sp,
            color = EliteSurfaceColors.INSTRUMENT_MUTED.toColor(),
            textAlign = TextAlign.Center,
            maxLines = 1,
        )
        if (caption != null) {
            Text(
                text = caption,
                fontFamily = EliteInter,
                fontSize = 10.sp,
                color = Color.White.copy(alpha = 0.55f),
                textAlign = TextAlign.Center,
                maxLines = 1,
            )
        }
    }
}
