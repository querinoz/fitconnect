package com.fitconnect.android.designui.zenith

import androidx.annotation.DrawableRes
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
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
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.design.EliteSurfaceDepth
import com.fitconnect.android.design.EliteSurfaceMotionSpec
import com.fitconnect.android.designui.theme.EliteInter
import com.fitconnect.android.designui.theme.reduceMotionEnabled
import com.fitconnect.android.designui.theme.toColor
import kotlin.math.cos
import kotlin.math.sin

/** Radial item box: 52dp glass button + 6dp gap + one 11sp label line. */
internal const val RADIAL_ITEM_HEIGHT_DP = 74f
internal const val RADIAL_ITEM_WIDTH_DP = 76f
/** Clearance between the lowest label and the top edge of the bottom bar. */
internal const val RADIAL_BAR_CLEARANCE_DP = 14f
internal const val RADIAL_START_DEG = 162.0
internal const val RADIAL_END_DEG = 18.0
internal const val RADIAL_SCRIM_ALPHA = 0.9f

/**
 * Item centres (x from screen centre, y up from the bottom inset) on a raised arc. The arc's base is
 * lifted so the lowest items (at the arc ends) and their labels sit fully above the bar instead of over
 * its tab labels (interim screenshot bug, 2026-10-08).
 */
internal fun radialItemCenters(count: Int, maxWidthDp: Float, barHeightDp: Float): List<Pair<Float, Float>> {
    if (count <= 0) return emptyList()
    val radius = (maxWidthDp / 2f - RADIAL_ITEM_WIDTH_DP / 2f - 8f).coerceIn(96f, 150f)
    val lowSin = kotlin.math.sin(Math.toRadians(RADIAL_END_DEG)).toFloat()
    val baseY = barHeightDp + RADIAL_BAR_CLEARANCE_DP + RADIAL_ITEM_HEIGHT_DP / 2f - radius * lowSin
    return (0 until count).map { i ->
        val f = if (count == 1) 0.5 else i / (count - 1).toDouble()
        val a = Math.toRadians(RADIAL_START_DEG - (RADIAL_START_DEG - RADIAL_END_DEG) * f)
        Pair(radius * cos(a).toFloat(), baseY + radius * sin(a).toFloat())
    }
}

data class ZenithRadialItem(
    val label: String,
    @DrawableRes val icon: Int,
    val testTag: String,
    val onClick: () -> Unit,
)

/**
 * Canva 02 radial menu around the Persona orb: shortcuts fan out on an arc above the orb.
 * Items scale in with a stagger (RADIAL_MENU_MS); reduced motion shows them in place at once.
 */
@Composable
fun ZenithRadialMenu(
    items: List<ZenithRadialItem>,
    dismissLabel: String,
    onDismiss: () -> Unit,
) {
    val reduce = reduceMotionEnabled()
    // Opaque enough that bright Voltline CTAs on the screen underneath (e.g. TRAIN "Iniciar") don't read through.
    val scrim = EliteSurfaceColors.FLOOR.toColor().copy(alpha = RADIAL_SCRIM_ALPHA)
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
        BoxWithConstraints(
            modifier = Modifier
                .fillMaxSize()
                .navigationBarsPadding()
                .padding(bottom = 10.dp),
        ) {
            val barHeight = EliteSurfaceDepth.BOTTOM_BAR_HEIGHT.toFloat()
            val centers = radialItemCenters(items.size, maxWidth.value, barHeight)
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
                        .align(Alignment.BottomCenter)
                        .offset(x = cx.dp, y = -(cy - RADIAL_ITEM_HEIGHT_DP / 2f).dp)
                        .width(RADIAL_ITEM_WIDTH_DP.dp)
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
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(52.dp)
                            .zenithGlass(shape = CircleShape, glow = ZenithGlow.Iris, strong = true),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            painter = painterResource(item.icon),
                            contentDescription = null,
                            tint = EliteSurfaceColors.VOLTLINE.toColor(),
                            modifier = Modifier.size(24.dp),
                        )
                    }
                    Text(
                        text = item.label,
                        fontFamily = EliteInter,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Medium,
                        color = EliteSurfaceColors.ON_SURFACE.toColor(),
                        textAlign = TextAlign.Center,
                        maxLines = 1,
                    )
                }
            }
        }
    }
}
