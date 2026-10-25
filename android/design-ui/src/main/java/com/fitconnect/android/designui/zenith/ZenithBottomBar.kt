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
    /** Centre primary action (TRAIN / coach Sessões): 52dp Voltline disc, 56dp minimum hit area. */
    val primary: Boolean = false,
    /** Spoken name when it differs from the visible label (TRAIN → "Treinar: iniciar ou continuar treino"). */
    val contentDescription: String? = null,
)

/**
 * Bar v4 geometry (owner t74s597 / t75u; supersedes decision 30): floating frosted-glass pill,
 * 12dp side and 8dp bottom margin, 26dp corners, translucent fill, centre TRAIN disc 52dp (56dp hit).
 */
object ZenithBarV2 {
    val Height: Dp = 68.dp
    val SideMargin: Dp = 12.dp
    val BottomMargin: Dp = 8.dp
    val Corner: Dp = 26.dp
    val ActiveCorner: Dp = 12.dp
    val TrainDisc: Dp = 52.dp
    val TrainHit: Dp = 56.dp
    val Background: Color = Color(0x99101A2A)
    val Divider: Color = Color(0x331A293B)

    /** Legacy Persona orb size (the floating button is no longer placed by the scaffolds). */
    val PersonaSize: Dp = 48.dp
    val PersonaGap: Dp = 8.dp

    /** Extra end-of-list padding (spec 3.3: nav footprint + 16-24dp). */
    val PersonaClearance: Dp = 24.dp
}

/** Height the bar occupies above the navigation inset (screens pad their content by this). */
val ZenithBottomBarReserve: Dp get() = ZenithBarV2.Height + ZenithBarV2.BottomMargin

/** End-of-list breathing room above the bar (spec: 16-24dp). */
val ZenithPersonaClearance: Dp get() = ZenithBarV2.PersonaClearance

/**
 * Bar v4 (owner t74s597, supersedes decision 30): floating frosted-glass pill with a soft
 * neumorphic drop shadow and a top specular highlight. Feed, Mapa, TRAIN, Ascend, Perfil.
 * When a [backdrop] is supplied the content behind is blurred; otherwise a translucent tint is used.
 */
@Composable
fun ZenithBottomBar(
    items: List<ZenithBarItem>,
    modifier: Modifier = Modifier,
    backdrop: ZenithBackdropState? = null,
) {
    val shape = RoundedCornerShape(ZenithBarV2.Corner)
    Box(
        modifier = modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .padding(start = ZenithBarV2.SideMargin, end = ZenithBarV2.SideMargin, bottom = ZenithBarV2.BottomMargin)
            .shadow(18.dp, shape, ambientColor = Color.Black, spotColor = Color.Black)
            .clip(shape)
            .zenithBackdropGlass(backdrop)
            .background(ZenithBarV2.Background)
            .background(Brush.verticalGradient(listOf(Color.White.copy(alpha = 0.10f), Color.Transparent)))
            .border(1.dp, Brush.verticalGradient(listOf(Color.White.copy(alpha = 0.22f), ZenithBarV2.Divider)), shape)
            .testTag("zenith_bottom_bar"),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(ZenithBarV2.Height)
                .padding(horizontal = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            items.forEach { item ->
                if (item.primary) TrainTab(item, Modifier.weight(1f)) else BarTab(item, Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun TrainTab(item: ZenithBarItem, modifier: Modifier) {
    val volt = EliteSurfaceColors.VOLTLINE.toColor()
    val interaction = remember { MutableInteractionSource() }
    val description = item.contentDescription ?: item.label
    Box(modifier = modifier.fillMaxHeight(), contentAlignment = Alignment.Center) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .size(width = ZenithBarV2.TrainHit + 8.dp, height = ZenithBarV2.Height)
                .zenithPress(interaction)
                .clickable(interactionSource = interaction, indication = null, role = Role.Tab, onClick = item.onClick)
                .semantics {
                    selected = item.selected
                    role = Role.Tab
                    contentDescription = description
                }
                .testTag(item.testTag),
            verticalArrangement = Arrangement.Center,
        ) {
            Box(
                modifier = Modifier
                    .size(ZenithBarV2.TrainDisc)
                    .clip(CircleShape)
                    .background(if (item.selected) Color(0xFFD7FF4A) else volt),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    painter = painterResource(if (item.selected) item.iconSelected else item.icon),
                    contentDescription = null,
                    tint = Color(0xFF070B14),
                    modifier = Modifier.size(24.dp),
                )
            }
            Spacer(Modifier.height(2.dp))
            Text(
                text = item.label,
                fontFamily = EliteInter,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = volt,
                maxLines = 1,
            )
        }
    }
}

@Composable
private fun BarTab(item: ZenithBarItem, modifier: Modifier) {
    val volt = EliteSurfaceColors.VOLTLINE.toColor()
    val idle = Color(0xFF8593A8)
    val interaction = remember { MutableInteractionSource() }
    Box(
        modifier = modifier
            .fillMaxHeight()
            .zenithPress(interaction)
            .clickable(interactionSource = interaction, indication = null, role = Role.Tab, onClick = item.onClick)
            .semantics {
                selected = item.selected
                role = Role.Tab
                item.contentDescription?.let { contentDescription = it }
            }
            .testTag(item.testTag),
        contentAlignment = Alignment.Center,
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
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
                fontSize = 11.sp,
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
