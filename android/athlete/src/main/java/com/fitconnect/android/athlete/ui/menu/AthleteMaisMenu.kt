package com.fitconnect.android.athlete.ui.menu

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.DirectionsRun
import androidx.compose.material.icons.automirrored.outlined.EventNote
import androidx.compose.material.icons.automirrored.outlined.MenuBook
import androidx.compose.material.icons.automirrored.outlined.ShowChart
import androidx.compose.material.icons.outlined.Bedtime
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.EmojiEvents
import androidx.compose.material.icons.outlined.FitnessCenter
import androidx.compose.material.icons.outlined.GridView
import androidx.compose.material.icons.outlined.Groups
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Map
import androidx.compose.material.icons.outlined.MilitaryTech
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.People
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.PlayCircle
import androidx.compose.material.icons.outlined.Restaurant
import androidx.compose.material.icons.outlined.Route
import androidx.compose.material.icons.outlined.SelfImprovement
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.SportsMma
import androidx.compose.material.icons.outlined.Today
import androidx.compose.material.icons.outlined.Watch
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.navigation.AthleteMenu
import com.fitconnect.android.athlete.navigation.AthleteMenuItem
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.designui.theme.EliteNavChrome
import com.fitconnect.android.designui.theme.EliteOpacity
import com.fitconnect.android.designui.theme.EliteRadius
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.designui.theme.toColor
import com.fitconnect.android.foundation.a11y.Accessibility

/**
 * Android twin of the web mobile "Mais" sheet (apps/web/components/shell/elite/mobile-mais-sheet.tsx):
 * a pill above the dock, bottom-left, that opens a grouped list of every athlete page.
 * It is a bottom sheet, not a drawer (AGENTS.md section 6), and not a fifth dock tab.
 */
@Composable
fun AthleteMaisMenu(
    currentRoute: String?,
    onNavigate: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    var open by remember { mutableStateOf(false) }
    val triggerLabel = stringResource(R.string.athlete_menu_trigger)
    Box(
        modifier = modifier
            .navigationBarsPadding()
            .padding(start = EliteSpace.Md, bottom = EliteNavChrome.Bar + EliteSpace.Sm),
    ) {
        Row(
            modifier = Modifier
                .clip(RoundedCornerShape(percent = 50))
                .background(EliteSurfaceColors.CARBON.toColor().copy(alpha = 0.95f))
                .border(
                    width = 1.dp,
                    color = EliteSurfaceColors.ON_SURFACE.toColor().copy(alpha = EliteOpacity.Border),
                    shape = RoundedCornerShape(percent = 50),
                )
                .clickable(role = Role.Button) { open = true }
                .heightIn(min = 36.dp)
                .padding(horizontal = EliteSpace.Md, vertical = EliteSpace.Sm)
                .testTag("athlete_mais_trigger")
                .semantics { contentDescription = triggerLabel },
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Icon(
                imageVector = Icons.Outlined.GridView,
                contentDescription = null,
                tint = EliteSurfaceColors.VOLTLINE.toColor(),
                modifier = Modifier.size(14.dp),
            )
            Text(
                text = triggerLabel,
                style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.SemiBold),
                color = EliteSurfaceColors.ON_SURFACE.toColor(),
            )
        }
    }
    if (open) {
        AthleteMaisSheet(
            currentRoute = currentRoute,
            onDismiss = { open = false },
            onNavigate = { route ->
                open = false
                onNavigate(route)
            },
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun AthleteMaisSheet(
    currentRoute: String?,
    onDismiss: () -> Unit,
    onNavigate: (String) -> Unit,
    aboveBar: Dp? = null,
) {
    val state = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val active = AthleteMenu.activeItem(currentRoute)
    val title = stringResource(R.string.athlete_menu_sheet_title)
    val body: @Composable ColumnScope.() -> Unit = {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = EliteSpace.Lg)
                .semantics { contentDescription = title },
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(
                text = title,
                style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.SemiBold),
                color = EliteSurfaceColors.ON_SURFACE.toColor(),
            )
            IconButton(
                onClick = onDismiss,
                modifier = Modifier.size(Accessibility.MIN_TOUCH_TARGET_DP.dp),
            ) {
                Icon(
                    imageVector = Icons.Outlined.Close,
                    contentDescription = stringResource(R.string.athlete_menu_close),
                    tint = EliteSurfaceColors.INSTRUMENT_MUTED.toColor(),
                )
            }
        }
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = EliteSpace.Md)
                .padding(bottom = EliteSpace.Xl),
        ) {
            AthleteMenu.groups().forEach { (group, items) ->
                Text(
                    text = stringResource(group.labelRes).uppercase(),
                    style = MaterialTheme.typography.labelSmall.copy(
                        fontSize = 10.sp,
                        fontWeight = FontWeight.SemiBold,
                        letterSpacing = 1.6.sp,
                    ),
                    color = EliteSurfaceColors.INSTRUMENT_MUTED.toColor(),
                    modifier = Modifier.padding(start = EliteSpace.Md, top = EliteSpace.Lg, bottom = EliteSpace.Xs),
                )
                items.forEach { item ->
                    MenuRow(item = item, selected = item == active, onClick = { onNavigate(item.dest.route) })
                }
            }
            Spacer(Modifier.height(EliteSpace.Md))
        }
    }
    if (aboveBar != null) {
        // Decision 30: like web, the sheet sits above the bottom bar, which stays visible and tappable.
        BackHandler(onBack = onDismiss)
        Box(
            modifier = Modifier
                .fillMaxSize()
                .navigationBarsPadding()
                .padding(bottom = aboveBar),
        ) {
            Box(
                modifier = Modifier
                    .matchParentSize()
                    .background(EliteSurfaceColors.FLOOR.toColor().copy(alpha = 0.7f))
                    .clickable(onClickLabel = stringResource(R.string.athlete_menu_close), onClick = onDismiss),
            )
            Column(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .heightIn(max = 600.dp)
                    .clip(RoundedCornerShape(topStart = EliteRadius.Modal, topEnd = EliteRadius.Modal))
                    .background(androidx.compose.ui.graphics.Color(0xFF0B121D))
                    .padding(top = EliteSpace.Md)
                    .testTag("athlete_mais_sheet"),
                content = body,
            )
        }
    } else {
        ModalBottomSheet(
            onDismissRequest = onDismiss,
            sheetState = state,
            shape = RoundedCornerShape(topStart = EliteRadius.Modal, topEnd = EliteRadius.Modal),
            containerColor = EliteSurfaceColors.GLASS_SCRIM.toColor(),
            tonalElevation = EliteSpace.None,
            scrimColor = EliteSurfaceColors.FLOOR.toColor().copy(alpha = 0.7f),
            modifier = Modifier.testTag("athlete_mais_sheet"),
        ) {
                body()
        }
    }
}

@Composable
private fun MenuRow(item: AthleteMenuItem, selected: Boolean, onClick: () -> Unit) {
    val volt = EliteSurfaceColors.VOLTLINE.toColor()
    val shape = RoundedCornerShape(EliteRadius.Control)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 2.dp)
            .clip(shape)
            .background(if (selected) volt.copy(alpha = 0.12f) else EliteSurfaceColors.CARBON.toColor())
            .then(if (selected) Modifier.border(1.dp, volt.copy(alpha = 0.18f), shape) else Modifier)
            .clickable(role = Role.Button, onClick = onClick)
            .heightIn(min = Accessibility.MIN_TOUCH_TARGET_DP.dp)
            .padding(horizontal = EliteSpace.Md, vertical = 10.dp)
            .testTag("athlete_menu_${item.id}"),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(EliteSpace.Md),
    ) {
        Icon(
            imageVector = iconFor(item.id),
            contentDescription = null,
            tint = if (selected) volt else EliteSurfaceColors.INSTRUMENT_MUTED.toColor(),
            modifier = Modifier.size(18.dp),
        )
        Text(
            text = stringResource(item.labelRes),
            style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium),
            color = if (selected) volt else EliteSurfaceColors.ON_SURFACE.toColor().copy(alpha = 0.82f),
        )
    }
}

/** Material equivalents of the lucide icons used by the web menu. */
private fun iconFor(id: String): ImageVector = when (id) {
    "dashboard" -> Icons.Outlined.EmojiEvents
    "train" -> Icons.Outlined.FitnessCenter
    "fight-mode" -> Icons.Outlined.SportsMma
    "feed" -> Icons.Outlined.Home
    "map" -> Icons.Outlined.Map
    "insights" -> Icons.AutoMirrored.Outlined.ShowChart
    "daily" -> Icons.Outlined.Today
    "nutrition" -> Icons.Outlined.Restaurant
    "sport-identity" -> Icons.AutoMirrored.Outlined.DirectionsRun
    "recovery" -> Icons.Outlined.SelfImprovement
    "sleep" -> Icons.Outlined.Bedtime
    "sessions" -> Icons.Outlined.CalendarMonth
    "achievements" -> Icons.Outlined.MilitaryTech
    "routes" -> Icons.Outlined.Route
    "guided-workout" -> Icons.Outlined.PlayCircle
    "train-plan" -> Icons.AutoMirrored.Outlined.EventNote
    "community" -> Icons.Outlined.Groups
    "discover" -> Icons.Outlined.People
    "programs" -> Icons.AutoMirrored.Outlined.MenuBook
    "notifications" -> Icons.Outlined.Notifications
    "profile" -> Icons.Outlined.Person
    "devices" -> Icons.Outlined.Watch
    "settings" -> Icons.Outlined.Settings
    else -> Icons.Outlined.GridView
}
