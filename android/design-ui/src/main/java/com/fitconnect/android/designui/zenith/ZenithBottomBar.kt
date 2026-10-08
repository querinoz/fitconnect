package com.fitconnect.android.designui.zenith

import androidx.annotation.DrawableRes
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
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
import com.fitconnect.android.design.EliteSurfaceDepth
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

/** Visible height of the floating bar plus its bottom gap (screens pad by this). */
val ZenithBottomBarReserve: Dp get() = (EliteSurfaceDepth.BOTTOM_BAR_HEIGHT - 4 + 10).dp

/**
 * Canva 02 bottom bar (owner decision 1): two tabs, the Persona orb raised in the centre, two
 * tabs. Floating glass (backdrop blur on API 31+), 24dp radius, 12dp side inset.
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
) {
    val shape = RoundedCornerShape(24.dp)
    val rim = Brush.verticalGradient(
        0f to Color.White.copy(alpha = EliteSurfaceDepth.GLASS_STROKE_TOP_ALPHA),
        1f to Color.White.copy(alpha = EliteSurfaceDepth.GLASS_STROKE_BOTTOM_ALPHA),
    )
    val barHeight = (EliteSurfaceDepth.BOTTOM_BAR_HEIGHT - 4).dp
    Box(
        modifier = modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .padding(start = EliteSurfaceDepth.BOTTOM_BAR_INSET.dp, end = EliteSurfaceDepth.BOTTOM_BAR_INSET.dp, bottom = 10.dp)
            .testTag("zenith_bottom_bar"),
        contentAlignment = Alignment.BottomCenter,
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(barHeight)
                .shadow(24.dp, shape, clip = false, ambientColor = Color.Black, spotColor = Color.Black)
                .clip(shape)
                .then(
                    if (backdrop != null) {
                        Modifier.zenithBackdropGlass(backdrop)
                    } else {
                        Modifier.background(EliteSurfaceColors.GLASS_SCRIM.toColor())
                    },
                )
                .background(
                    Brush.verticalGradient(
                        0f to Color.White.copy(alpha = 0.09f),
                        1f to Color.White.copy(alpha = 0.03f),
                    ),
                )
                .border(BorderStroke(1.dp, rim), shape),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            left.forEach { BarTab(it, Modifier.weight(1f)) }
            Box(modifier = Modifier.weight(1f))
            right.forEach { BarTab(it, Modifier.weight(1f)) }
        }
        val orbInteraction = remember { MutableInteractionSource() }
        Box(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .offset(y = -(barHeight / 2) + EliteSurfaceDepth.ORB_DIAMETER.dp / 2 - EliteSurfaceDepth.ORB_LIFT.dp)
                .size(EliteSurfaceDepth.ORB_DIAMETER.dp)
                .zenithPress(orbInteraction)
                .clip(CircleShape)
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
            ZenithOrb(diameter = EliteSurfaceDepth.ORB_DIAMETER.dp - 4.dp, state = orbState)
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
        Box(contentAlignment = Alignment.Center) {
            Box(
                modifier = Modifier
                    .size(width = 44.dp, height = 30.dp)
                    .graphicsLayer { alpha = glow }
                    .background(
                        Brush.radialGradient(listOf(volt.copy(alpha = 0.32f), Color.Transparent)),
                        RoundedCornerShape(50),
                    ),
            )
            Icon(
                painter = painterResource(if (item.selected) item.iconSelected else item.icon),
                contentDescription = null,
                tint = if (item.selected) volt else idle,
                modifier = Modifier.size(24.dp),
            )
        }
        Text(
            text = item.label,
            fontFamily = EliteInter,
            fontSize = 11.sp,
            fontWeight = if (item.selected) FontWeight.SemiBold else FontWeight.Medium,
            color = if (item.selected) volt else idle,
            maxLines = 1,
        )
    }
}
