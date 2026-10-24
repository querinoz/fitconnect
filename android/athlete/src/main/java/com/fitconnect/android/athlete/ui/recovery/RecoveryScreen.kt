package com.fitconnect.android.athlete.ui.recovery

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.athlete.domain.RecoveryPoint
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.components.AthleteScreenScaffold
import com.fitconnect.android.designui.zenith.ZenithOnSurface
import com.fitconnect.android.designui.zenith.ZenithSpec
import com.fitconnect.android.designui.zenith.ZenithType
import com.fitconnect.android.designui.zenith.ZenithVolt
import com.fitconnect.android.foundation.common.AppResult
import kotlin.math.roundToInt

internal val HealthCardBg = Color(0xFF0F1724)
private val Cyan = Color(0xFF3DD9FF)
private val Iris = Color(0xFF8B7CFF)

/** Real-only recovery view model: every field null unless measured or served by the real API. */
internal data class RecoveryView(
    val score: Int? = null,
    val hrvMs: Int? = null,
    val restingHr: Int? = null,
    val sleepMin: Int? = null,
    val trend: List<RecoveryPoint> = emptyList(),
    val recommendations: List<String> = emptyList(),
    val warnings: List<String> = emptyList(),
)

/** Demo/local sessions never contribute repository values (they are seeded). */
internal fun buildRecoveryView(
    localDemo: Boolean,
    repoScore: Int?, repoHrv: Int?, repoRhr: Int?, repoTrend: List<RecoveryPoint>,
    repoRecs: List<String>, repoWarnings: List<String>,
    measuredHrv: Double?, measuredRhr: Double?, measuredSleepMin: Double?,
): RecoveryView {
    val real = !localDemo
    return RecoveryView(
        score = repoScore?.takeIf { real && it in 1..100 },
        hrvMs = measuredHrv?.roundToInt() ?: repoHrv?.takeIf { real && it > 0 },
        restingHr = measuredRhr?.roundToInt() ?: repoRhr?.takeIf { real && it > 0 },
        sleepMin = measuredSleepMin?.roundToInt()?.takeIf { it > 0 },
        trend = if (real) repoTrend.filter { it.score in 1..100 } else emptyList(),
        recommendations = if (real) repoRecs.filter { it.isNotBlank() } else emptyList(),
        warnings = if (real) repoWarnings.filter { it.isNotBlank() } else emptyList(),
    )
}

internal fun formatMinutes(min: Int): String = "${min / 60}h ${(min % 60).toString().padStart(2, '0')}m"

@Composable
internal fun HealthCard(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Box(
        modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(HealthCardBg)
            .border(1.dp, ZenithOnSurface.copy(alpha = 0.06f), RoundedCornerShape(16.dp)).padding(16.dp),
    ) { content() }
}

@Composable
internal fun HealthRing(value: Int?, label: String, caption: String, tag: String) {
    HealthCard(Modifier.testTag(tag)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(104.dp), contentAlignment = Alignment.Center) {
                Canvas(Modifier.size(104.dp)) {
                    val w = 10.dp.toPx()
                    drawArc(Color(0xFF1A293B), 0f, 360f, false, style = Stroke(w))
                    if (value != null) drawArc(
                        Brush.sweepGradient(listOf(ZenithVolt, Cyan, Iris, ZenithVolt)), -90f,
                        360f * (value.coerceIn(0, 100) / 100f), false, style = Stroke(w, cap = StrokeCap.Round),
                    )
                }
                Text(value?.toString() ?: "—", style = ZenithType.CardTitle.copy(fontSize = 26.sp), color = ZenithOnSurface)
            }
            Spacer(Modifier.width(18.dp))
            Column(Modifier.weight(1f)) {
                Text(label, style = ZenithType.CardTitle.copy(fontSize = 19.sp), color = ZenithOnSurface)
                Spacer(Modifier.height(4.dp))
                Text(caption, style = ZenithType.Meta, color = ZenithSpec.Muted)
            }
        }
    }
}

@Composable
internal fun MetricTiles(tiles: List<Triple<String, String?, String>>) {
    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
        tiles.forEach { (label, value, tag) ->
            Box(
                Modifier.weight(1f).clip(RoundedCornerShape(14.dp)).background(HealthCardBg)
                    .border(1.dp, ZenithOnSurface.copy(alpha = 0.06f), RoundedCornerShape(14.dp)).padding(12.dp).testTag(tag),
            ) {
                Column {
                    Text(label, style = ZenithType.Meta, color = ZenithSpec.Muted)
                    Spacer(Modifier.height(6.dp))
                    Text(
                        value ?: stringResource(R.string.athlete_train_no_data),
                        style = if (value == null) ZenithType.Meta else ZenithType.CardTitle.copy(fontSize = 18.sp),
                        color = if (value == null) ZenithSpec.Muted else ZenithOnSurface,
                    )
                }
            }
        }
    }
}

@Composable
internal fun SectionTitle(text: String) {
    Text(text.uppercase(), style = ZenithType.Meta.copy(fontWeight = FontWeight.SemiBold, letterSpacing = 1.sp), color = ZenithSpec.Muted, modifier = Modifier.padding(top = 6.dp))
}

@Composable
internal fun EmptyNote(text: String, tag: String) {
    HealthCard(Modifier.testTag(tag)) { Text(text, style = ZenithType.Body, color = ZenithSpec.Muted) }
}

/** Styled trend: gradient area + volt line; needs at least 2 real points. */
@Composable
internal fun TrendChart(points: List<RecoveryPoint>) {
    HealthCard(Modifier.testTag("recovery_trend_chart")) {
        Column {
            Canvas(Modifier.fillMaxWidth().height(120.dp)) {
                val n = points.size
                val dx = size.width / (n - 1)
                fun y(v: Int) = size.height - (v.coerceIn(0, 100) / 100f) * size.height
                for (g in 1..3) drawLine(Color(0xFF1A293B), Offset(0f, size.height * g / 4f), Offset(size.width, size.height * g / 4f), 1f)
                val line = Path(); val area = Path()
                points.forEachIndexed { i, p ->
                    val x = i * dx; val yy = y(p.score)
                    if (i == 0) { line.moveTo(x, yy); area.moveTo(x, size.height); area.lineTo(x, yy) } else { line.lineTo(x, yy); area.lineTo(x, yy) }
                }
                area.lineTo(size.width, size.height); area.close()
                drawPath(area, Brush.verticalGradient(listOf(ZenithVolt.copy(alpha = 0.28f), Color.Transparent)))
                drawPath(line, ZenithVolt, style = Stroke(3.dp.toPx(), cap = StrokeCap.Round))
                points.forEachIndexed { i, p -> drawCircle(ZenithVolt, 4.dp.toPx(), Offset(i * dx, y(p.score))) }
            }
            Spacer(Modifier.height(8.dp))
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                points.forEach { Text(it.dayLabel, style = ZenithType.Meta, color = ZenithSpec.Muted) }
            }
        }
    }
}

@Composable
fun RecoveryScreen() {
    val container = LocalAthleteContainer.current
    var view by remember { mutableStateOf(RecoveryView()) }
    LaunchedEffect(Unit) {
        container.platform.analytics.screen("athlete_recovery")
        val localDemo = container.platform.sessionStore.snapshot().isLocalDemo
        val uid = container.platform.sessionStore.canonicalAthleteId()
        val r = (container.athleteRepository.recovery() as? AppResult.Ok)?.value
        val v = runCatching { container.telemetry.athleteFacade.readinessVitals(uid) }.getOrNull()
        view = buildRecoveryView(
            localDemo, r?.score, r?.hrvMs, r?.restingHrBpm, r?.timeline.orEmpty(),
            r?.recommendations.orEmpty(), r?.warnings.orEmpty(),
            v?.hrvMs, v?.restingHr, v?.sleepMinutes,
        )
    }
    AthleteScreenScaffold(
        title = stringResource(R.string.athlete_recovery_title),
        subtitle = stringResource(R.string.athlete_recovery_subtitle),
        testTag = "athlete_recovery",
    ) {
        item {
            HealthRing(
                view.score, stringResource(R.string.athlete_recovery_score),
                stringResource(if (view.score == null) R.string.athlete_health_no_source else R.string.athlete_recovery_score_caption),
                "recovery_ring",
            )
        }
        item {
            MetricTiles(listOf(
                Triple(stringResource(R.string.athlete_ascend_row_hrv), view.hrvMs?.toString(), "recovery_tile_hrv"),
                Triple(stringResource(R.string.athlete_ascend_row_rhr), view.restingHr?.toString(), "recovery_tile_rhr"),
                Triple(stringResource(R.string.athlete_ascend_row_sleep), view.sleepMin?.let(::formatMinutes), "recovery_tile_sleep"),
            ))
        }
        item { SectionTitle(stringResource(R.string.athlete_recovery_trend)) }
        item {
            if (view.trend.size >= 2) TrendChart(view.trend)
            else EmptyNote(stringResource(R.string.athlete_recovery_trend_empty), "recovery_trend_empty")
        }
        if (view.recommendations.isNotEmpty()) {
            item { SectionTitle(stringResource(R.string.athlete_recovery_recs)) }
            items(view.recommendations) { HealthCard { Text(it, style = ZenithType.Body, color = ZenithOnSurface) } }
        }
        if (view.warnings.isNotEmpty()) {
            item { SectionTitle(stringResource(R.string.athlete_recovery_warnings)) }
            items(view.warnings) { HealthCard { Text(it, style = ZenithType.Body, color = Color(0xFFFFB86B)) } }
        }
        if (view.score == null && view.hrvMs == null && view.restingHr == null) {
            item { EmptyNote(stringResource(R.string.athlete_health_connect_hint), "recovery_empty_hint") }
        }
    }
}
