package com.fitconnect.android.designui.zenith

import androidx.annotation.DrawableRes
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.design.EliteSurfaceMotionSpec
import com.fitconnect.android.designui.R
import com.fitconnect.android.designui.theme.reduceMotionEnabled
import com.fitconnect.android.designui.theme.toColor
import kotlin.math.cos
import kotlin.math.sin

enum class ZenithOrbState { Idle, Listening, Thinking, Speaking }

/** Persona art shown inside the orb: flat vector illustrations, not photos of real people. */
enum class ZenithPersonaFace(@DrawableRes val drawable: Int) {
    Leo(R.drawable.persona_leo),
    Maya(R.drawable.persona_maya),
}

/** Canva 02 orb timings, as pure numbers for tests. */
internal object ZenithOrbMotion {
    const val IDLE_CYCLE_MS = EliteSurfaceMotionSpec.ORB_IDLE_MS
    const val IDLE_PEAK = EliteSurfaceMotionSpec.ORB_IDLE_SCALE
    const val THINKING_ORBIT_MS = EliteSurfaceMotionSpec.ORB_THINKING_MS
    const val SPEAKING_PEAK = EliteSurfaceMotionSpec.ORB_SPEAKING_SCALE
    const val IDLE_GLOW_ALPHA = EliteSurfaceMotionSpec.ORB_GLOW_IDLE_ALPHA
    const val THINKING_PARTICLES = 3

    fun glowPeak(state: ZenithOrbState): Float = if (state == ZenithOrbState.Speaking) SPEAKING_PEAK else IDLE_PEAK
    fun glowAlpha(state: ZenithOrbState): Float = if (state == ZenithOrbState.Speaking) 1f else IDLE_GLOW_ALPHA
    fun ringColor(state: ZenithOrbState): Long =
        if (state == ZenithOrbState.Listening) EliteSurfaceColors.TELEMETRY else EliteSurfaceColors.IRIS
}

/**
 * Canva 02 Persona orb: the Persona face inside a glowing Iris ring (code-built, no Rive).
 * Idle: pulse 2.4 s, scale 1.00-1.06, glow 60%. Listening: Telemetry ring with a live waveform
 * arc. Thinking: 3 particles orbit in 1.8 s. Speaking: glow expands 1.00-1.12 at 100%.
 * Reduced motion: static orb, state still readable from the ring colour.
 */
@Composable
fun ZenithOrb(
    modifier: Modifier = Modifier,
    diameter: Dp = ZenithSpec.OrbDiameter,
    state: ZenithOrbState = ZenithOrbState.Idle,
    face: ZenithPersonaFace = ZenithPersonaFace.Leo,
) {
    val reduce = reduceMotionEnabled()
    val ring = ZenithOrbMotion.ringColor(state).toColor()
    val telemetry = EliteSurfaceColors.TELEMETRY.toColor()
    val transition = rememberInfiniteTransition(label = "zenithOrb")
    val pulse = transition.animateFloat(
        initialValue = 1f,
        targetValue = ZenithOrbMotion.glowPeak(state),
        animationSpec = infiniteRepeatable(
            tween(if (state == ZenithOrbState.Speaking) 600 else ZenithOrbMotion.IDLE_CYCLE_MS / 2),
            RepeatMode.Reverse,
        ),
        label = "pulse",
    )
    val orbit = transition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(tween(ZenithOrbMotion.THINKING_ORBIT_MS, easing = LinearEasing)),
        label = "orbit",
    )
    val wave = transition.animateFloat(
        initialValue = 0f,
        targetValue = (2 * Math.PI).toFloat(),
        animationSpec = infiniteRepeatable(tween(900, easing = LinearEasing)),
        label = "wave",
    )
    val s = if (reduce) 1f else pulse.value
    val glowAlpha = ZenithOrbMotion.glowAlpha(state)
    Box(modifier = modifier.size(diameter).testTag("zenith_orb"), contentAlignment = Alignment.Center) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val c = center
            val r = size.minDimension / 2f
            // Outer adaptive glow (scales with the pulse; speaking expands to 1.12).
            val glowR = r * 1.38f * s
            drawCircle(
                brush = Brush.radialGradient(
                    0f to ring.copy(alpha = 0.55f * glowAlpha),
                    0.62f to ring.copy(alpha = 0.22f * glowAlpha),
                    1f to Color.Transparent,
                    center = c,
                    radius = glowR,
                ),
                radius = glowR,
                center = c,
            )
            // Glowing ring.
            drawCircle(color = ring.copy(alpha = 0.35f), radius = r - 1.dp.toPx(), center = c, style = Stroke(width = 5.dp.toPx()))
            drawCircle(color = ring, radius = r - 2.dp.toPx(), center = c, style = Stroke(width = 2.5.dp.toPx()))
        }
        Image(
            painter = painterResource(face.drawable),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier
                .fillMaxSize()
                .padding(diameter * 0.085f)
                .graphicsLayer {
                    scaleX = 1f + (s - 1f) * 0.5f
                    scaleY = 1f + (s - 1f) * 0.5f
                }
                .clip(CircleShape)
                .testTag("zenith_orb_face"),
        )
        Canvas(modifier = Modifier.fillMaxSize()) {
            val c = center
            val r = size.minDimension / 2f
            if (state == ZenithOrbState.Thinking) {
                val a0 = if (reduce) 0f else orbit.value
                repeat(ZenithOrbMotion.THINKING_PARTICLES) { i ->
                    val a = Math.toRadians((a0 + i * 120f).toDouble())
                    drawCircle(
                        color = Color.White,
                        radius = 2.dp.toPx(),
                        center = Offset(c.x + (r - 2.dp.toPx()) * cos(a).toFloat(), c.y + (r - 2.dp.toPx()) * sin(a).toFloat()),
                    )
                }
            }
            if (state == ZenithOrbState.Listening) {
                val bars = 9
                val w = 2.dp.toPx()
                for (i in 0 until bars) {
                    val phase = if (reduce) 0.5f else ((sin(wave.value + i * 0.7f) + 1f) / 2f)
                    val h = (0.18f + 0.32f * phase) * r
                    val x = c.x + (i - (bars - 1) / 2f) * (w * 2.2f)
                    drawLine(
                        color = telemetry,
                        start = Offset(x, c.y + r * 0.62f - h / 2f),
                        end = Offset(x, c.y + r * 0.62f + h / 2f),
                        strokeWidth = w,
                    )
                }
            }
        }
    }
}
