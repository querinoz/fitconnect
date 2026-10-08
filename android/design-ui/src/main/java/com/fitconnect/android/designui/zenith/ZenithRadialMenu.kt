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
    val scrim = EliteSurfaceColors.FLOOR.toColor().copy(alpha = 0.72f)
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
            val barHeight = (EliteSurfaceDepth.BOTTOM_BAR_HEIGHT - 4).dp
            val orbCenterFromBottom = barHeight / 2 + EliteSurfaceDepth.ORB_LIFT.dp
            val radius = (maxWidth / 2 - 48.dp).coerceAtMost(150.dp)
            val count = items.size
            items.forEachIndexed { index, item ->
                val fraction = if (count == 1) 0.5f else index / (count - 1).toFloat()
                val angle = Math.toRadians((180.0 - 180.0 * fraction))
                val dx = radius * cos(angle).toFloat()
                val dy = radius * sin(angle).toFloat()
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
                        .offset(x = dx, y = -(orbCenterFromBottom + dy) + 28.dp)
                        .width(76.dp)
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
