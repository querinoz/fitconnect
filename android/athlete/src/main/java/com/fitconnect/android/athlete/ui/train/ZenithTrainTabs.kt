package com.fitconnect.android.athlete.ui.train

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.ui.i18n.AthleteCopy
import com.fitconnect.android.designui.R as DesignR
import com.fitconnect.android.designui.components.EliteLocalImage
import com.fitconnect.android.designui.zenith.ZenithOnSurface
import com.fitconnect.android.designui.zenith.ZenithPrimaryButton
import com.fitconnect.android.designui.zenith.ZenithSpec
import com.fitconnect.android.designui.zenith.ZenithType
import com.fitconnect.android.designui.zenith.ZenithVolt
import com.fitconnect.android.designui.zenith.zenithSportIcon
import com.fitconnect.android.sports.domain.SportId

/** Zenith 13 tabs: Plano (recommended), Livre (pick a sport, free session), Programas (plan screen). */
enum class TrainMode(val testTag: String) { PLAN("train_mode_plan"), FREE("train_mode_free"), PROGRAMS("train_mode_programs") }

/** Bundled illustration per sport family (decorative only, never data). */
internal fun trainHeroImage(sportId: String): String = when (sportId) {
    "running", "trail_running", "walking", "hiking" -> "demo_run_waterfront"
    "cycling", "mountain_biking" -> "demo_ride_ridge"
    "swimming" -> "demo_swim_lanes"
    "strength", "crossfit", "general_fitness" -> "demo_gym_iron"
    else -> "fc_train_hero"
}

/** Other quick options: the four core sports, minus the one already recommended. */
internal fun trainOtherOptions(selected: SportId, includeSelected: Boolean = false): List<SportId> =
    listOf(SportId.RUNNING, SportId.CYCLING, SportId.STRENGTH, SportId.SWIMMING).filter { includeSelected || it != selected }

private val Track = Color(0xFF111A28)
private val RowBg = Color(0xFF0F1724)
private val OnVolt = Color(0xFF090F19)

@Composable
internal fun TrainModeTabs(selected: TrainMode, onSelect: (TrainMode) -> Unit) {
    val labels = mapOf(
        TrainMode.PLAN to stringResource(R.string.athlete_train_mode_plan),
        TrainMode.FREE to stringResource(R.string.athlete_train_mode_free),
        TrainMode.PROGRAMS to stringResource(R.string.athlete_train_mode_programs),
    )
    Row(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp).clip(RoundedCornerShape(24.dp)).background(Track).padding(4.dp).testTag("train_mode_tabs"),
    ) {
        TrainMode.entries.forEach { mode ->
            val on = mode == selected
            Box(
                modifier = Modifier
                    .weight(1f)
                    .heightIn(min = 44.dp)
                    .clip(RoundedCornerShape(20.dp))
                    .background(if (on) ZenithVolt else Color.Transparent)
                    .clickable { onSelect(mode) }
                    .semantics { role = Role.Tab; this.selected = on }
                    .testTag(mode.testTag),
                contentAlignment = Alignment.Center,
            ) {
                Text(labels.getValue(mode), style = ZenithType.Body.copy(fontWeight = FontWeight.SemiBold), color = if (on) OnVolt else ZenithSpec.Muted)
            }
        }
    }
}

@Composable
internal fun RecommendedHeroCard(sportId: String, title: String, minutes: Int, onStart: () -> Unit) {
    Column(modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp).testTag("train_recommended")) {
        Box(Modifier.fillMaxWidth().height(184.dp).clip(RoundedCornerShape(16.dp)).background(Track)) {
            EliteLocalImage(name = trainHeroImage(sportId), contentDescription = null, modifier = Modifier.fillMaxWidth().height(184.dp))
        }
        Spacer(Modifier.height(14.dp))
        Text(stringResource(R.string.athlete_train_recommended).uppercase(), style = ZenithType.Label, color = ZenithVolt)
        Spacer(Modifier.height(6.dp))
        Text(title, style = ZenithType.CardTitle.copy(fontSize = 22.sp), color = ZenithOnSurface, maxLines = 1, overflow = TextOverflow.Ellipsis)
        Spacer(Modifier.height(8.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(painterResource(DesignR.drawable.ph_clock), contentDescription = null, tint = ZenithSpec.Muted, modifier = Modifier.size(15.dp))
            Spacer(Modifier.width(4.dp))
            Text("$minutes min", style = ZenithType.Meta, color = ZenithSpec.Muted)
            Text("  •  ", style = ZenithType.Meta, color = ZenithSpec.Muted)
            Icon(painterResource(zenithSportIcon(sportId)), contentDescription = null, tint = ZenithSpec.Muted, modifier = Modifier.size(15.dp))
            Spacer(Modifier.width(4.dp))
            Text(AthleteCopy.sport(sportId), style = ZenithType.Meta, color = ZenithSpec.Muted)
        }
        Spacer(Modifier.height(16.dp))
        ZenithPrimaryButton(
            label = stringResource(R.string.athlete_train_start).uppercase(),
            onClick = onStart,
            modifier = Modifier.fillMaxWidth().testTag("activity_start_recommended"),
            height = 54.dp,
        )
    }
}

@Composable
internal fun TrainOptionsList(title: String, options: List<SportId>, onPick: (SportId) -> Unit) {
    Column(modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp).testTag("train_other_options"), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(title, style = ZenithType.CardTitle.copy(fontSize = 18.sp), color = ZenithOnSurface, modifier = Modifier.padding(top = 6.dp, bottom = 2.dp))
        options.forEach { sport ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(RowBg)
                    .border(1.dp, ZenithOnSurface.copy(alpha = 0.06f), RoundedCornerShape(16.dp))
                    .clickable(role = Role.Button) { onPick(sport) }
                    .padding(horizontal = 14.dp, vertical = 12.dp)
                    .testTag("train_option_${sport.value}"),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(Modifier.size(44.dp).clip(CircleShape).background(ZenithVolt.copy(alpha = 0.12f)), contentAlignment = Alignment.Center) {
                    Icon(painterResource(zenithSportIcon(sport.value)), contentDescription = null, tint = ZenithVolt, modifier = Modifier.size(22.dp))
                }
                Spacer(Modifier.width(14.dp))
                Column(Modifier.weight(1f)) {
                    Text(AthleteCopy.sport(sport.value), style = ZenithType.Body.copy(fontWeight = FontWeight.SemiBold), color = ZenithOnSurface)
                    Text(stringResource(R.string.athlete_train_option_free), style = ZenithType.Meta, color = ZenithSpec.Muted)
                }
                Icon(painterResource(DesignR.drawable.ph_caret_right), contentDescription = null, tint = ZenithSpec.Muted, modifier = Modifier.size(18.dp))
            }
        }
    }
}

@Composable
internal fun TrainProgramsPanel(onOpen: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp).clip(RoundedCornerShape(16.dp)).background(RowBg).padding(16.dp).testTag("train_programs_panel"),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(stringResource(R.string.athlete_train_mode_programs), style = ZenithType.CardTitle, color = ZenithOnSurface)
        Text(stringResource(R.string.athlete_train_programs_body), style = ZenithType.Body, color = ZenithSpec.Muted)
        ZenithPrimaryButton(label = stringResource(R.string.athlete_train_open_programs), onClick = onOpen, icon = null, modifier = Modifier.fillMaxWidth().testTag("train_open_programs"))
    }
}
