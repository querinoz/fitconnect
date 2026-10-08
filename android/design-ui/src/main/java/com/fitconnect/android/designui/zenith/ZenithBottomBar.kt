package com.fitconnect.android.designui.zenith

import androidx.annotation.DrawableRes
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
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
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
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
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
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

/**
 * Bar v2 geometry (owner decision 28, 2026-10-08 18:40 PT, supersedes the Canva 02 centre orb):
 * a floating frosted pill, 64dp tall, 12dp side and 8dp bottom margins, 24dp corners.
 */
object ZenithBarV2 {
    val Height: Dp = 64.dp
    val SideMargin: Dp = 12.dp
    val BottomMargin: Dp = 8.dp
    val Corner: Dp = 24.dp
    val ActiveCorner: Dp = 16.dp

    /** Persona floating button (owner decision 28): 48dp, bottom-right, 8dp above the bar. */
    val PersonaSize: Dp = 48.dp
    val PersonaGap: Dp = 8.dp

    /** Extra end-of-list padding so the last content scrolls clear of the floating Persona. */
    val PersonaClearance: Dp = PersonaSize + PersonaGap * 2
}

/** Height the bar occupies above the navigation inset (screens pad their content by this). */
val ZenithBottomBarReserve: Dp get() = ZenithBarV2.Height + ZenithBarV2.BottomMargin

/** End-of-list padding for scrolling screens so nothing ends under the floating Persona. */
val ZenithPersonaClearance: Dp get() = ZenithBarV2.PersonaClearance

private val BarShape = RoundedCornerShape(ZenithBarV2.Corner)

/**
 * Bar v2 (owner decision 28): frosted translucent glass (Haze blur on API 31+, tinted scrim
 * fallback) with soft neumorphic depth: a soft dark outer shadow, a subtle top inner highlight and
 * a faint rim. No centre orb; the Persona is [ZenithPersonaButton], floating above the bar's right
 * end. The active item sits on a raised (embossed) pill with a Voltline accent.
 */
@Composable
fun ZenithBottomBar(
    items: List<ZenithBarItem>,
    modifier: Modifier = Modifier,
    backdrop: ZenithBackdropState? = null,
) {
    val floor = EliteSurfaceColors.FLOOR.toColor()
    Box(
        modifier = modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .padding(start = ZenithBarV2.SideMargin, end = ZenithBarV2.SideMargin, bottom = ZenithBarV2.BottomMargin)
            .testTag("zenith_bottom_bar"),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(ZenithBarV2.Height)
                // Neumorphic outer depth: soft dark shadow under the pill.
                .shadow(elevation = 18.dp, shape = BarShape, ambientColor = Color.Black, spotColor = Color.Black)
                .clip(BarShape)
                .then(
                    if (backdrop != null) Modifier.zenithBackdropGlass(backdrop) else Modifier.background(floor.copy(alpha = 0.9f)),
                )
                .background(
                    Brush.verticalGradient(
                        0f to Color.White.copy(alpha = 0.075f),
                        1f to Color.White.copy(alpha = 0.02f),
                    ),
                )
                .drawBehind {
                    // Subtle top inner highlight (light from above).
                    drawRect(
                        brush = Brush.verticalGradient(
                            0f to Color.White.copy(alpha = 0.10f),
                            1f to Color.Transparent,
                            endY = 10.dp.toPx(),
                        ),
                        size = Size(size.width, 10.dp.toPx()),
                    )
                }
                .border(
                    width = 1.dp,
                    brush = Brush.verticalGradient(
                        0f to Color.White.copy(alpha = 0.16f),
                        1f to Color.White.copy(alpha = 0.04f),
                    ),
                    shape = BarShape,
                )
                .padding(horizontal = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            items.forEach { BarTab(it, Modifier.weight(1f)) }
        }
    }
}

@Composable
private fun BarTab(item: ZenithBarItem, modifier: Modifier) {
    val reduce = reduceMotionEnabled()
    val volt = EliteSurfaceColors.VOLTLINE.toColor()
    val idle = EliteSurfaceColors.ON_SURFACE.toColor().copy(alpha = 0.66f)
    val raise by animateFloatAsState(
        targetValue = if (item.selected) 1f else 0f,
        animationSpec = tween(if (reduce) 0 else EliteSurfaceMotionSpec.STANDARD_MS, easing = ZenithEase),
        label = "tabRaise",
    )
    val interaction = remember { MutableInteractionSource() }
    Box(
        modifier = modifier
            .fillMaxHeight()
            .zenithPress(interaction)
            .clickable(interactionSource = interaction, indication = null, role = Role.Tab, onClick = item.onClick)
            .semantics {
                selected = item.selected
                role = Role.Tab
            }
            .testTag(item.testTag),
        contentAlignment = Alignment.Center,
    ) {
        // Raised (embossed) pill behind the active item: lit top edge, dark lower shadow, Voltline accent.
        Box(
            modifier = Modifier
                .padding(vertical = 7.dp, horizontal = 2.dp)
                .fillMaxWidth()
                .fillMaxHeight()
                .graphicsLayer { alpha = raise }
                .drawBehind {
                    val r = ZenithBarV2.ActiveCorner.toPx()
                    drawRoundRect(
                        color = Color.Black.copy(alpha = 0.45f),
                        topLeft = Offset(0f, 3.dp.toPx()),
                        size = size,
                        cornerRadius = CornerRadius(r, r),
                    )
                    drawRoundRect(
                        brush = Brush.verticalGradient(
                            0f to Color.White.copy(alpha = 0.13f),
                            1f to Color.White.copy(alpha = 0.04f),
                        ),
                        size = size,
                        cornerRadius = CornerRadius(r, r),
                    )
                    drawRoundRect(
                        color = Color(0xFF151B29),
                        topLeft = Offset(0f, 1.dp.toPx()),
                        size = Size(size.width, size.height - 1.dp.toPx()),
                        cornerRadius = CornerRadius(r, r),
                        alpha = 0.85f,
                    )
                    drawRoundRect(
                        color = volt.copy(alpha = 0.10f),
                        size = size,
                        cornerRadius = CornerRadius(r, r),
                    )
                    // Voltline accent under the label.
                    val w = 16.dp.toPx()
                    drawRoundRect(
                        color = volt,
                        topLeft = Offset((size.width - w) / 2f, size.height - 3.dp.toPx()),
                        size = Size(w, 2.dp.toPx()),
                        cornerRadius = CornerRadius(1.dp.toPx(), 1.dp.toPx()),
                    )
                }
                .testTag("${item.testTag}_raised"),
        )
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier.graphicsLayer { translationY = -1.dp.toPx() * raise },
        ) {
            Icon(
                painter = painterResource(if (item.selected) item.iconSelected else item.icon),
                contentDescription = null,
                tint = if (item.selected) volt else idle,
                modifier = Modifier.size(22.dp),
            )
            Spacer(Modifier.height(3.dp))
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
}

/**
 * Persona floating button (owner decision 28): the code-built orb (Leo/Maya face, Iris ring,
 * idle/listening/thinking/speaking, reduced motion respected) at 48dp, bottom-right, 8dp above
 * the bar and inside the navigation-bar inset. Tap opens the radial shortcuts (whose centre orb
 * opens the Persona chat); long-press opens the Persona chat directly.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
fun ZenithPersonaButton(
    contentDescription: String,
    longPressLabel: String,
    onClick: () -> Unit,
    onLongPress: () -> Unit,
    modifier: Modifier = Modifier,
    state: ZenithOrbState = ZenithOrbState.Idle,
    face: ZenithPersonaFace = ZenithPersonaFace.Leo,
) {
    val interaction = remember { MutableInteractionSource() }
    Box(
        modifier = modifier
            .navigationBarsPadding()
            .padding(
                end = ZenithBarV2.SideMargin + 4.dp,
                bottom = ZenithBarV2.BottomMargin + ZenithBarV2.Height + ZenithBarV2.PersonaGap,
            )
            .size(ZenithBarV2.PersonaSize)
            .shadow(elevation = 12.dp, shape = CircleShape, clip = false, ambientColor = Color.Black, spotColor = Color.Black)
            .zenithPress(interaction)
            .combinedClickable(
                interactionSource = interaction,
                indication = null,
                role = Role.Button,
                onClickLabel = contentDescription,
                onLongClickLabel = longPressLabel,
                onLongClick = onLongPress,
                onClick = onClick,
            )
            .semantics { this.contentDescription = contentDescription }
            .testTag("zenith_persona_button"),
        contentAlignment = Alignment.Center,
    ) {
        ZenithOrb(diameter = ZenithBarV2.PersonaSize, state = state, face = face)
    }
}
