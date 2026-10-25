package com.fitconnect.android.designui.zenith

import androidx.compose.ui.graphics.nativeCanvas

import androidx.compose.ui.graphics.drawscope.drawIntoCanvas

import androidx.compose.ui.draw.drawBehind

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.design.EliteSurfaceMotionSpec
import com.fitconnect.android.designui.theme.reduceMotionEnabled
import com.fitconnect.android.designui.theme.toColor

/** Neon halo colours for hero cards and active states (DEPTH glow tokens). */
enum class ZenithGlow(internal val argb: Long) {
    Volt(EliteSurfaceColors.GLOW_VOLT),
    Iris(EliteSurfaceColors.GLOW_IRIS),
    Telemetry(EliteSurfaceColors.GLOW_TELEMETRY),
}

/** Settle curve shared with web (MOTION_TOKENS.ease.kinetic). */
val ZenithEase = CubicBezierEasing(0.16f, 1f, 0.3f, 1f)

/**
 * Zenith glass surface as in the Canva frames: dark translucent fill (#0F141F at ~88%), a 1dp light
 * rim that is brighter at the top (inner highlight) and a soft shadow. Not milky: the fill stays
 * dark. No backdrop blur here (blur is reserved for chrome: max 3 layers).
 */
fun Modifier.zenithGlass(
    shape: Shape = RoundedCornerShape(ZenithSpec.CardRadius),
    glow: ZenithGlow? = null,
    strong: Boolean = false,
    elevation: Dp = if (glow != null) 16.dp else 6.dp,
): Modifier {
    val fill = if (strong) ZenithSpec.CardFillRaised else ZenithSpec.CardFill
    val rim = Brush.verticalGradient(
        0f to ZenithSpec.CardRim,
        0.5f to ZenithSpec.CardRimFaint,
        1f to ZenithSpec.CardRimFaint,
    )
    val shadowColor = glow?.argb?.toColor() ?: Color.Black.copy(alpha = 0.6f)
    return this
        .zenithNeumorph(glow)
        .shadow(elevation = elevation, shape = shape, clip = false, ambientColor = shadowColor, spotColor = shadowColor)
        .clip(shape)
        .background(fill)
        .background(
            Brush.verticalGradient(
                0f to ZenithSpec.CardHighlight,
                0.35f to Color.Transparent,
            ),
        )
        .border(BorderStroke(1.dp, rim), shape)
}

/** Press feedback: scale to PRESS_SCALE while pressed (instant under reduced motion). */
fun Modifier.zenithPress(interaction: MutableInteractionSource): Modifier = composed {
    val reduce = reduceMotionEnabled()
    val pressed by interaction.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed && !reduce) EliteSurfaceMotionSpec.PRESS_SCALE else 1f,
        animationSpec = tween(EliteSurfaceMotionSpec.QUICK_MS, easing = ZenithEase),
        label = "zenithPress",
    )
    graphicsLayer {
        scaleX = scale
        scaleY = scale
    }
}

/**
 * Staggered rise-in: fades and lifts ENTRANCE_OFFSET_DP over EMPHASIZED_MS, delayed STAGGER_MS per
 * index (capped at 8). Reduced motion: content is shown in place immediately.
 */
fun Modifier.zenithEnter(index: Int = 0): Modifier = composed {
    val reduce = reduceMotionEnabled()
    val progress = remember { Animatable(if (reduce) 1f else 0f) }
    val offsetPx = with(LocalDensity.current) { EliteSurfaceMotionSpec.ENTRANCE_OFFSET_DP.dp.toPx() }
    LaunchedEffect(reduce) {
        if (reduce) {
            progress.snapTo(1f)
        } else {
            kotlinx.coroutines.delay(index.coerceIn(0, 8) * EliteSurfaceMotionSpec.STAGGER_MS.toLong())
            progress.animateTo(1f, tween(EliteSurfaceMotionSpec.EMPHASIZED_MS, easing = ZenithEase))
        }
    }
    graphicsLayer {
        alpha = progress.value
        translationY = (1f - progress.value) * offsetPx
    }
}

/** Soft top sheen inside glass (specular highlight). */
fun Modifier.zenithSheen(): Modifier = drawWithContent {
    drawContent()
    drawRect(
        brush = Brush.verticalGradient(
            0f to ZenithSpec.CardHighlight,
            0.35f to Color.Transparent,
        ),
    )
}

/** Reusable glass card: glass + press scale + optional stagger entrance. */
@Composable
fun GlassCard(
    modifier: Modifier = Modifier,
    glow: ZenithGlow? = null,
    strong: Boolean = false,
    cornerRadius: Dp = ZenithSpec.CardRadius,
    contentPadding: PaddingValues = PaddingValues(ZenithSpec.CardPadding),
    enterIndex: Int? = null,
    onClick: (() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    val shape = RoundedCornerShape(cornerRadius)
    val interaction = remember { MutableInteractionSource() }
    Column(
        modifier = modifier
            .then(if (enterIndex != null) Modifier.zenithEnter(enterIndex) else Modifier)
            .then(if (onClick != null) Modifier.zenithPress(interaction) else Modifier)
            .zenithGlass(shape = shape, glow = glow, strong = strong)
            .zenithSheen()
            .then(
                if (onClick != null) {
                    Modifier.clickable(interactionSource = interaction, indication = null, role = Role.Button, onClick = onClick)
                } else {
                    Modifier
                },
            )
            .padding(contentPadding),
        content = content,
    )
}

/**
 * Neumorphic depth (owner t74s597/t75u): a soft dark shadow to the bottom-right and a faint cool
 * highlight to the top-left, drawn with blurred shadow layers behind the glass, plus an optional glow.
 */
fun Modifier.zenithNeumorph(glow: ZenithGlow? = null, radius: Dp = ZenithSpec.CardRadius): Modifier = this.drawBehind {
    val r = radius.toPx()
    drawIntoCanvas { canvas ->
        val p = androidx.compose.ui.graphics.Paint().asFrameworkPaint()
        p.isAntiAlias = true
        p.color = android.graphics.Color.argb(1, 0, 0, 0)
        p.setShadowLayer(14.dp.toPx(), 6.dp.toPx(), 8.dp.toPx(), android.graphics.Color.argb(150, 0, 0, 0))
        canvas.nativeCanvas.drawRoundRect(0f, 0f, size.width, size.height, r, r, p)
        p.setShadowLayer(12.dp.toPx(), -4.dp.toPx(), -4.dp.toPx(), android.graphics.Color.argb(28, 150, 190, 255))
        canvas.nativeCanvas.drawRoundRect(0f, 0f, size.width, size.height, r, r, p)
        if (glow != null) {
            val g = glow.argb.toInt()
            p.setShadowLayer(22.dp.toPx(), 0f, 0f, android.graphics.Color.argb(90, (g shr 16) and 0xFF, (g shr 8) and 0xFF, g and 0xFF))
            canvas.nativeCanvas.drawRoundRect(0f, 0f, size.width, size.height, r, r, p)
        }
    }
}