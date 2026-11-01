package com.fitconnect.android.athlete.ui.ascend

import androidx.annotation.DrawableRes
import androidx.compose.foundation.Canvas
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.athlete.R
import com.fitconnect.android.designui.R as DesignR
import com.fitconnect.android.designui.zenith.ZenithOnSurface
import com.fitconnect.android.designui.zenith.ZenithPrimaryButton
import com.fitconnect.android.designui.zenith.ZenithSpec
import com.fitconnect.android.designui.zenith.ZenithType
import com.fitconnect.android.designui.zenith.ZenithVolt

/** Zenith 16 segmented tabs. */
enum class AscendTab(val testTag: String) { OVERVIEW("ascend_tab_overview"), SLEEP("ascend_tab_sleep"), RECOVERY("ascend_tab_recovery") }

private val Track = Color(0xFF111A28)
private val CardBg = Color(0xFF0F1724)
private val OnVolt = Color(0xFF090F19)
private val Iris = Color(0xFF8B7CFF)

/** Ring fraction for the overall state; null when nothing verified (ring stays empty). */
internal fun overallFraction(score: Int?): Float? = score?.takeIf { it in 0..100 }?.let { it / 100f }

@Composable
internal fun AscendTabsRow(selected: AscendTab, onSelect: (AscendTab) -> Unit) {
    val labels = mapOf(
        AscendTab.OVERVIEW to stringResource(R.string.athlete_ascend_tab_overview),
        AscendTab.SLEEP to stringResource(R.string.athlete_ascend_tab_sleep),
        AscendTab.RECOVERY to stringResource(R.string.athlete_ascend_tab_recovery),
    )
    Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 6.dp).clip(RoundedCornerShape(24.dp)).background(Track).padding(4.dp).testTag("ascend_tabs")) {
        AscendTab.entries.forEach { t ->
            val on = t == selected
            Box(
                Modifier.weight(1f).heightIn(min = 44.dp).clip(RoundedCornerShape(20.dp)).background(if (on) ZenithVolt else Color.Transparent)
                    .clickable { onSelect(t) }.semantics { role = Role.Tab; this.selected = on }.testTag(t.testTag),
                contentAlignment = Alignment.Center,
            ) { Text(labels.getValue(t), style = ZenithType.Body.copy(fontWeight = FontWeight.SemiBold), color = if (on) OnVolt else ZenithSpec.Muted) }
        }
    }
}

@Composable
private fun CardBox(modifier: Modifier = Modifier, onClick: (() -> Unit)? = null, content: @Composable () -> Unit) {
    Box(
        modifier.clip(RoundedCornerShape(16.dp)).background(CardBg).border(1.dp, ZenithOnSurface.copy(alpha = 0.06f), RoundedCornerShape(16.dp))
            .then(if (onClick != null) Modifier.clickable(role = Role.Button, onClick = onClick) else Modifier).padding(16.dp),
    ) { content() }
}

@Composable
internal fun AscendOverallCard(score: Int?, demo: Boolean, onOpen: () -> Unit) {
    val frac = overallFraction(score)
    CardBox(Modifier.fillMaxWidth().padding(horizontal = 8.dp).testTag("ascend_overall"), onOpen) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(96.dp), contentAlignment = Alignment.Center) {
                Canvas(Modifier.size(96.dp)) {
                    val w = 9.dp.toPx()
                    drawArc(Color(0xFF1A293B), 0f, 360f, false, style = Stroke(w))
                    if (frac != null) drawArc(Brush.sweepGradient(listOf(ZenithVolt, Color(0xFF3DD9FF), Iris, ZenithVolt)), -90f, 360f * frac, false, style = Stroke(w, cap = StrokeCap.Round))
                }
                Text(score?.toString() ?: "—", style = ZenithType.CardTitle.copy(fontSize = 24.sp), color = ZenithOnSurface)
            }
            Spacer(Modifier.width(18.dp))
            Column(Modifier.weight(1f)) {
                Text(stringResource(R.string.athlete_ascend_overall), style = ZenithType.CardTitle.copy(fontSize = 19.sp), color = ZenithOnSurface)
                Spacer(Modifier.height(4.dp))
                Text(
                    when { score == null -> stringResource(R.string.athlete_ascend_no_verified); demo -> stringResource(R.string.athlete_train_demo); else -> stringResource(R.string.athlete_ascend_overall_readiness) },
                    style = ZenithType.Meta, color = ZenithSpec.Muted,
                )
            }
            Icon(painterResource(DesignR.drawable.ph_caret_right), null, tint = ZenithSpec.Muted, modifier = Modifier.size(18.dp))
        }
    }
}

@Composable
private fun Tile(label: String, value: String?, @DrawableRes icon: Int, tint: Color, tag: String, onClick: () -> Unit, modifier: Modifier) {
    CardBox(modifier.testTag(tag), onClick) {
        Column {
            Box(Modifier.size(40.dp).clip(CircleShape).background(tint.copy(alpha = 0.14f)), contentAlignment = Alignment.Center) {
                Icon(painterResource(icon), null, tint = tint, modifier = Modifier.size(20.dp))
            }
            Spacer(Modifier.height(18.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(label, style = ZenithType.Body.copy(fontWeight = FontWeight.SemiBold), color = ZenithOnSurface, modifier = Modifier.weight(1f))
                Icon(painterResource(DesignR.drawable.ph_caret_right), null, tint = ZenithSpec.Muted, modifier = Modifier.size(16.dp))
            }
            Spacer(Modifier.height(4.dp))
            Text(value ?: stringResource(R.string.athlete_train_no_data), style = ZenithType.Meta, color = ZenithSpec.Muted)
        }
    }
}

@Composable
internal fun AscendTileGrid(loadLabel: String?, perfLabel: String? = null, trendLabel: String? = null, goalsLabel: String? = null, onPerformance: () -> Unit, onLoad: () -> Unit, onTrends: () -> Unit, onGoals: () -> Unit) {
    Column(Modifier.fillMaxWidth().padding(horizontal = 8.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Tile(stringResource(R.string.athlete_ascend_tile_performance), perfLabel, DesignR.drawable.ph_gauge, ZenithVolt, "ascend_tile_performance", onPerformance, Modifier.weight(1f))
            Tile(stringResource(R.string.athlete_ascend_tile_load), loadLabel, DesignR.drawable.ph_barbell, Color(0xFF3DD9FF), "ascend_tile_load", onLoad, Modifier.weight(1f))
        }
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Tile(stringResource(R.string.athlete_ascend_tile_trends), trendLabel, DesignR.drawable.ph_chart_line_up, Iris, "ascend_tile_trends", onTrends, Modifier.weight(1f))
            Tile(stringResource(R.string.athlete_ascend_tile_goals), goalsLabel, DesignR.drawable.ph_target, Color(0xFF3DD9FF), "ascend_tile_goals", onGoals, Modifier.weight(1f))
        }
    }
}

@Composable
internal fun AscendNextStepCard(hasData: Boolean, onClick: () -> Unit) {
    CardBox(Modifier.fillMaxWidth().padding(horizontal = 8.dp).testTag("ascend_next_step"), onClick) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(48.dp).clip(RoundedCornerShape(14.dp)).background(ZenithVolt.copy(alpha = 0.16f)), contentAlignment = Alignment.Center) {
                Icon(painterResource(DesignR.drawable.ph_lightbulb), null, tint = ZenithVolt, modifier = Modifier.size(24.dp))
            }
            Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f)) {
                Text(stringResource(R.string.athlete_ascend_next_step), style = ZenithType.Body.copy(fontWeight = FontWeight.SemiBold), color = ZenithOnSurface)
                Text(stringResource(if (hasData) R.string.athlete_ascend_next_step_data else R.string.athlete_ascend_next_step_empty), style = ZenithType.Meta, color = ZenithSpec.Muted)
            }
            Icon(painterResource(DesignR.drawable.ph_caret_right), null, tint = ZenithSpec.Muted, modifier = Modifier.size(18.dp))
        }
    }
}

/** Sono / Recuperação tabs: honest rows (Sem dados when missing) plus a link to the full screen. */
@Composable
internal fun AscendDetailPanel(title: String, rows: List<Pair<String, String?>>, cta: String, onCta: () -> Unit, tag: String) {
    CardBox(Modifier.fillMaxWidth().padding(horizontal = 8.dp).testTag(tag)) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(title, style = ZenithType.CardTitle, color = ZenithOnSurface)
            rows.forEach { (k, v) ->
                Row {
                    Text(k, style = ZenithType.Body, color = ZenithSpec.Muted, modifier = Modifier.weight(1f))
                    Text(v ?: stringResource(R.string.athlete_train_no_data), style = ZenithType.Body.copy(fontWeight = FontWeight.SemiBold), color = if (v == null) ZenithSpec.Muted else ZenithOnSurface)
                }
            }
            ZenithPrimaryButton(label = cta, onClick = onCta, icon = null, modifier = Modifier.fillMaxWidth())
        }
    }
}
