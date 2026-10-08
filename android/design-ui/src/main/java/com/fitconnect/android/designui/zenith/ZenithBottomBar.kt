package com.fitconnect.android.designui.zenith

import androidx.annotation.DrawableRes
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.design.EliteSurfaceMotionSpec
import com.fitconnect.android.designui.theme.EliteInter
import com.fitconnect.android.designui.theme.reduceMotionEnabled
import com.fitconnect.android.designui.theme.toColor

data class ZenithBarItem(
    val label: String,
    @DrawableRes val icon: Int,
    @DrawableRes val iconSelected: Int = icon,
    val selected: Boolean,
    val testTag: String,
    val onClick: () -> Unit,
)

/** Height the bar occupies above the navigation inset (screens pad their content by this). */
val ZenithBottomBarReserve: Dp get() = ZenithSpec.BarHeight

/** How far the orb centre sits above the bar centre (Canva 02: the orb barely breaks the top edge). */
internal val OrbRaise: Dp = 6.dp

/**
 * Canva 02 bottom bar (owner decision 1): Feed, Treino, Persona orb, Perfil, Mais. Full-width dark
 * bar with a 1dp top hairline (backdrop blur on API 31+), the 56dp orb centred and slightly raised.
 * Tap the orb to open the Persona; long-press opens the radial shortcut menu.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
fun ZenithBottomBar(
    left: List<ZenithBarItem>,
    right: List<ZenithBarItem>,
    orbContentDescription: String,
    orbLongPressLabel: String,
    onOrbClick: () -> Unit,
    onOrbLongPress: () -> Unit,
    modifier: Modifier = Modifier,
    backdrop: ZenithBackdropState? = null,
    orbState: ZenithOrbState = ZenithOrbState.Idle,
    face: ZenithPersonaFace = ZenithPersonaFace.Leo,
) {
    val floor = EliteSurfaceColors.FLOOR.toColor()
    Box(
        modifier = modifier
            .fillMaxWidth()
            .testTag("zenith_bottom_bar"),
        contentAlignment = Alignment.BottomCenter,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .then(
                    if (backdrop != null) {
                        Modifier.zenithBackdropGlass(backdrop)
                    } else {
                        Modifier.background(floor.copy(alpha = 0.96f))
                    },
                )
                .background(floor.copy(alpha = 0.55f))
                .drawBehind {
                    drawLine(
                        color = ZenithSpec.CardRimFaint,
                        start = Offset(0f, 0f),
                        end = Offset(size.width, 0f),
                        strokeWidth = 1.dp.toPx(),
                    )
                }
                .navigationBarsPadding(),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(ZenithSpec.BarHeight)
                    .padding(horizontal = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                left.forEach { BarTab(it, Modifier.weight(1f)) }
                Box(modifier = Modifier.weight(1.1f))
                right.forEach { BarTab(it, Modifier.weight(1f)) }
            }
        }
        val orbInteraction = remember { MutableInteractionSource() }
        Box(
            modifier = Modifier
                .align(Alignment.TopCenter)
                .offset(y = ZenithSpec.BarHeight / 2 - ZenithSpec.OrbDiameter / 2 - OrbRaise)
                .size(ZenithSpec.OrbDiameter)
                .zenithPress(orbInteraction)
                .combinedClickable(
                    interactionSource = orbInteraction,
                    indication = null,
                    role = Role.Button,
                    onClickLabel = orbContentDescription,
                    onLongClickLabel = orbLongPressLabel,
                    onLongClick = onOrbLongPress,
                    onClick = onOrbClick,
                )
                .semantics { contentDescription = orbContentDescription }
                .testTag("zenith_orb_button"),
            contentAlignment = Alignment.Center,
        ) {
            ZenithOrb(diameter = ZenithSpec.OrbDiameter, state = orbState, face = face)
        }
    }
}

@Composable
private fun BarTab(item: ZenithBarItem, modifier: Modifier) {
    val reduce = reduceMotionEnabled()
    val volt = EliteSurfaceColors.VOLTLINE.toColor()
    val idle = EliteSurfaceColors.ON_SURFACE.toColor().copy(alpha = 0.66f)
    val glow by animateFloatAsState(
        targetValue = if (item.selected) 1f else 0f,
        animationSpec = tween(if (reduce) 0 else EliteSurfaceMotionSpec.STANDARD_MS, easing = ZenithEase),
        label = "tabGlow",
    )
    val interaction = remember { MutableInteractionSource() }
    Column(
        modifier = modifier
            .fillMaxHeight()
            .zenithPress(interaction)
            .clickable(interactionSource = interaction, indication = null, role = Role.Tab, onClick = item.onClick)
            .semantics {
                selected = item.selected
                role = Role.Tab
            }
            .testTag(item.testTag),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Box(contentAlignment = Alignment.Center, modifier = Modifier.graphicsLayer { alpha = 0.85f + 0.15f * glow }) {
            Icon(
                painter = painterResource(if (item.selected) item.iconSelected else item.icon),
                contentDescription = null,
                tint = if (item.selected) volt else idle,
                modifier = Modifier.size(22.dp),
            )
        }
        Spacer(Modifier.height(4.dp))
        Text(
            text = item.label,
            fontFamily = EliteInter,
            fontSize = 10.sp,
            fontWeight = if (item.selected) FontWeight.SemiBold else FontWeight.Medium,
            color = if (item.selected) volt else idle,
            maxLines = 1,
        )
    }
}
