package com.fitconnect.android.designui.zenith

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.design.EliteSurfaceMotionSpec
import com.fitconnect.android.designui.theme.reduceMotionEnabled
import com.fitconnect.android.designui.theme.toColor

enum class ZenithOrbState { Idle, Listening, Thinking, Speaking }

/**
 * Persona orb drawn in code (owner decision 21: no Rive). Layers: glow halo, rotating
 * volt/telemetry/iris ring, breathing iris core, specular highlight. Canva 02 timings: idle 2.4 s
 * scale 1.00-1.06, thinking orbit 1.8 s, speaking up to 1.12. Reduced motion: static orb.
 */
@Composable
fun ZenithOrb(
    modifier: Modifier = Modifier,
    diameter: Dp = EliteSurfaceDepthOrb.Diameter,
    state: ZenithOrbState = ZenithOrbState.Idle,
) {
    val reduce = reduceMotionEnabled()
    val iris = EliteSurfaceColors.IRIS.toColor()
    val telemetry = EliteSurfaceColors.TELEMETRY.toColor()
    val volt = EliteSurfaceColors.VOLTLINE.toColor()
    val floor = EliteSurfaceColors.FLOOR.toColor()
    val transition = rememberInfiniteTransition(label = "zenithOrb")
    val peak = if (state == ZenithOrbState.Speaking) EliteSurfaceMotionSpec.ORB_SPEAKING_SCALE else EliteSurfaceMotionSpec.ORB_IDLE_SCALE
    val breathMs = when (state) {
        ZenithOrbState.Speaking -> 800
        ZenithOrbState.Listening -> 1200
        else -> EliteSurfaceMotionSpec.ORB_IDLE_MS
    }
    val breath = transition.animateFloat(
        initialValue = 1f,
        targetValue = peak,
        animationSpec = infiniteRepeatable(tween(breathMs / 2), RepeatMode.Reverse),
        label = "breath",
    )
    val spinMs = if (state == ZenithOrbState.Thinking) EliteSurfaceMotionSpec.ORB_THINKING_MS else EliteSurfaceMotionSpec.ORB_IDLE_MS * 4
    val spin = transition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(tween(spinMs, easing = LinearEasing)),
        label = "spin",
    )
    val glowAlpha = transition.animateFloat(
        initialValue = EliteSurfaceMotionSpec.ORB_GLOW_IDLE_ALPHA,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(EliteSurfaceMotionSpec.ORB_IDLE_MS / 2), RepeatMode.Reverse),
        label = "glow",
    )
    Canvas(modifier = modifier.size(diameter).testTag("zenith_orb")) {
        val c = center
        val r = size.minDimension / 2f
        val g = if (reduce) EliteSurfaceMotionSpec.ORB_GLOW_IDLE_ALPHA else glowAlpha.value
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(iris.copy(alpha = 0.55f * g), telemetry.copy(alpha = 0.25f * g), Color.Transparent),
                center = c,
                radius = r * 1.45f,
            ),
            radius = r * 1.45f,
            center = c,
        )
        rotate(if (reduce) 0f else spin.value, c) {
            drawCircle(
                brush = Brush.sweepGradient(listOf(volt, telemetry, iris, volt), center = c),
                radius = r - 1.5.dp.toPx(),
                center = c,
                style = Stroke(width = 2.5.dp.toPx()),
            )
        }
        val s = if (reduce) 1f else breath.value
        scale(s, c) {
            val core = r - 5.dp.toPx()
            drawCircle(
                brush = Brush.radialGradient(
                    0f to Color.White.copy(alpha = 0.9f),
                    0.08f to telemetry,
                    0.55f to iris,
                    1f to Color(0xFF15123F),
                    center = Offset(c.x - core * 0.32f, c.y - core * 0.44f),
                    radius = core * 1.6f,
                ),
                radius = core,
                center = c,
            )
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(Color.Transparent, floor.copy(alpha = 0.45f)),
                    center = c,
                    radius = core,
                ),
                radius = core,
                center = c,
            )
            drawCircle(
                brush = Brush.verticalGradient(
                    0f to Color.White.copy(alpha = 0.38f),
                    0.4f to Color.Transparent,
                    startY = c.y - core,
                    endY = c.y + core,
                ),
                radius = core,
                center = c,
            )
        }
    }
}

internal object EliteSurfaceDepthOrb {
    val Diameter: Dp get() = com.fitconnect.android.design.EliteSurfaceDepth.ORB_DIAMETER.dp
}
