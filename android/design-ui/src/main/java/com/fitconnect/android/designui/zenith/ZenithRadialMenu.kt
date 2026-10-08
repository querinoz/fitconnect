package com.fitconnect.android.designui.zenith

import androidx.annotation.DrawableRes
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.design.EliteSurfaceMotionSpec
import com.fitconnect.android.designui.R
import com.fitconnect.android.designui.theme.EliteInter
import com.fitconnect.android.designui.theme.reduceMotionEnabled
import com.fitconnect.android.designui.theme.toColor
import kotlin.math.cos
import kotlin.math.sin

/**
 * Canva 02 "Orb global expandido", measured on the frame as fractions of the screen width W:
 * buttons 0.24W, orb ring 0.36W centred at 45.8% of the full screen height, close button 0.88W below the centre.
 */
internal const val RADIAL_BUTTON_FRACTION = 0.24f
internal const val RADIAL_ORB_FRACTION = 0.36f
internal const val RADIAL_CENTER_Y_FRACTION = 0.458f
internal const val RADIAL_CLOSE_FRACTION = 0.88f
internal const val RADIAL_MAX_WIDTH_DP = 430f
internal const val RADIAL_SCRIM_ALPHA = 0.985f

/** Button centres (x right, y down) as fractions of W, clockwise from the top like Canva 02. */
internal val RADIAL_CANVA_POSITIONS = listOf(
    0f to -0.53f, // Treino
    0.34f to -0.30f, // Nutrição
    0.34f to 0.25f, // Sono
    0f to 0.52f, // Definições
    -0.34f to 0.25f, // Insights
    -0.34f to -0.30f, // Recuperação
)

internal fun radialWidth(maxWidthDp: Float): Float = maxWidthDp.coerceAtMost(RADIAL_MAX_WIDTH_DP)

/** Button centres in dp relative to the orb centre. Six items use the Canva positions; other counts an ellipse. */
internal fun radialItemCenters(count: Int, maxWidthDp: Float): List<Pair<Float, Float>> {
    if (count <= 0) return emptyList()
    val w = radialWidth(maxWidthDp)
    if (count == RADIAL_CANVA_POSITIONS.size) return RADIAL_CANVA_POSITIONS.map { (x, y) -> x * w to y * w }
    return (0 until count).map { i ->
        val a = Math.toRadians(-90.0 + 360.0 * i / count)
        (0.36f * w * cos(a).toFloat()) to (0.5f * w * sin(a).toFloat())
    }
}

data class ZenithRadialItem(
    val label: String,
    @DrawableRes val icon: Int,
    val testTag: String,
    val onClick: () -> Unit,
)

/**
 * Canva 02 "Orb global expandido": the Persona orb centred on a dark scrim with the six shortcuts on
 * a dotted circle around it and a close button underneath. Items scale in with a stagger
 * (RADIAL_MENU_MS); reduced motion shows them in place at once.
 */
@Composable
fun ZenithRadialMenu(
    items: List<ZenithRadialItem>,
    dismissLabel: String,
    onDismiss: () -> Unit,
    face: ZenithPersonaFace = ZenithPersonaFace.Leo,
    onOrbClick: (() -> Unit)? = null,
) {
    val reduce = reduceMotionEnabled()
    val scrim = EliteSurfaceColors.FLOOR.toColor().copy(alpha = RADIAL_SCRIM_ALPHA)
    val guide = ZenithSpec.CardRim
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(scrim)
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClickLabel = dismissLabel,
                onClick = onDismiss,
            )
            .testTag("zenith_radial_menu"),
    ) {
        BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
            val w = radialWidth(maxWidth.value)
            val button = (RADIAL_BUTTON_FRACTION * w).dp
            val orb = (RADIAL_ORB_FRACTION * w).dp
            val centerY = maxHeight * RADIAL_CENTER_Y_FRACTION
            val centers = radialItemCenters(items.size, maxWidth.value)
            Canvas(modifier = Modifier.fillMaxSize()) {
                val rx = (0.36f * w).dp.toPx()
                val ry = (0.5f * w).dp.toPx()
                val c = Offset(center.x, centerY.toPx())
                drawOval(
                    color = guide,
                    topLeft = Offset(c.x - rx, c.y - ry),
                    size = Size(rx * 2, ry * 2),
                    style = Stroke(width = 1.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(3.dp.toPx(), 6.dp.toPx()))),
                )
                drawCircle(color = guide.copy(alpha = 0.05f), radius = rx * 0.7f, center = c, style = Stroke(width = 1.dp.toPx()))
            }
            Box(
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .offset(y = centerY - orb / 2)
                    .size(orb)
                    .then(if (onOrbClick != null) Modifier.clickable(role = Role.Button) { onDismiss(); onOrbClick() } else Modifier),
                contentAlignment = Alignment.Center,
            ) {
                ZenithOrb(diameter = orb, face = face)
            }
            items.forEachIndexed { index, item ->
                val (cx, cy) = centers[index]
                val anim = remember { Animatable(if (reduce) 1f else 0f) }
                LaunchedEffect(reduce) {
                    if (reduce) {
                        anim.snapTo(1f)
                    } else {
                        kotlinx.coroutines.delay(index * EliteSurfaceMotionSpec.STAGGER_MS.toLong())
                        anim.animateTo(1f, tween(EliteSurfaceMotionSpec.RADIAL_MENU_MS, easing = ZenithEase))
                    }
                }
                Column(
                    modifier = Modifier
                        .align(Alignment.TopCenter)
                        // The button (not the label) is centred on the Canva position.
                        .offset(x = cx.dp, y = centerY + cy.dp - button / 2)
                        .width(button + 36.dp)
                        .graphicsLayer {
                            alpha = anim.value
                            scaleX = 0.6f + 0.4f * anim.value
                            scaleY = 0.6f + 0.4f * anim.value
                        }
                        .clickable(role = Role.Button) {
                            onDismiss()
                            item.onClick()
                        }
                        .testTag(item.testTag),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(button)
                            .zenithGlass(shape = CircleShape, strong = true),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            painter = painterResource(item.icon),
                            contentDescription = null,
                            tint = EliteSurfaceColors.ON_SURFACE.toColor(),
                            modifier = Modifier.size(button * 0.36f),
                        )
                    }
                    Text(
                        text = item.label,
                        fontFamily = EliteInter,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = EliteSurfaceColors.ON_SURFACE.toColor(),
                        textAlign = TextAlign.Center,
                        maxLines = 1,
                    )
                }
            }
            Box(
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .offset(y = centerY + (RADIAL_CLOSE_FRACTION * w).dp - 26.dp)
                    .size(52.dp)
                    .zenithGlass(shape = CircleShape, strong = true)
                    .clickable(role = Role.Button, onClickLabel = dismissLabel, onClick = onDismiss)
                    .semantics { contentDescription = dismissLabel }
                    .testTag("zenith_radial_close"),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    painter = painterResource(R.drawable.ph_x),
                    contentDescription = null,
                    tint = EliteSurfaceColors.ON_SURFACE.toColor(),
                    modifier = Modifier.size(22.dp),
                )
            }
        }
    }
}
