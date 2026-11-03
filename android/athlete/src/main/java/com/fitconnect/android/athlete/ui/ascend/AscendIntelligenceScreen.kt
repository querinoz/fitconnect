package com.fitconnect.android.athlete.ui.ascend

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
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
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.athlete.demo.AthleteContentResolver
import com.fitconnect.android.athlete.domain.Achievement
import com.fitconnect.android.athlete.domain.AthleteDataProvenance
import com.fitconnect.android.athlete.domain.Provenanced
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.designui.theme.toColor
import com.fitconnect.android.designui.zenith.ZenithCard
import com.fitconnect.android.designui.zenith.ZenithIconButton
import com.fitconnect.android.designui.zenith.ZenithOnSurface
import com.fitconnect.android.designui.zenith.ZenithPersonaClearance
import com.fitconnect.android.designui.zenith.ZenithSectionHeader
import com.fitconnect.android.designui.zenith.ZenithSpec
import com.fitconnect.android.designui.zenith.ZenithType
import com.fitconnect.android.designui.zenith.ZenithVolt
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.sports.intelligence.SportWireIds
import com.fitconnect.android.sports.domain.SportId
import com.fitconnect.android.foundation.storage.PreferenceKeys
import com.fitconnect.android.telemetry.domain.MetricType
import com.fitconnect.android.telemetry.provider.ProviderConnectionState
import java.util.Locale
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin
import com.fitconnect.android.designui.R as DesignR

/** A value we may show: measured/calculated always; LOCAL_DEMO only inside a LOCAL_DEMO session (tagged DEMO). */
internal data class AscendValue<T>(val value: T, val demo: Boolean)

internal fun <T> honestValue(p: Provenanced<T>?, sessionLocalDemo: Boolean): AscendValue<T>? = when {
    p == null -> null
    p.provenance == AthleteDataProvenance.INSUFFICIENT_DATA -> null
    p.provenance == AthleteDataProvenance.LOCAL_DEMO -> if (sessionLocalDemo) AscendValue(p.value, true) else null
    else -> AscendValue(p.value, false)
}

/** "7h 18m" → 438. Null when the label is not a duration. */
internal fun parseSleepMinutes(label: String): Int? {
    val m = Regex("""^\s*(\d+)\s*h(?:\s*(\d+)\s*m)?\s*$""").find(label) ?: return null
    return m.groupValues[1].toInt() * 60 + (m.groupValues[2].ifBlank { "0" }).toInt()
}

internal enum class InsightKind { STRONG, STEADY, REST, NO_DATA }

internal fun insightKind(readiness: Int?, load: Float?): InsightKind = when {
    readiness == null -> InsightKind.NO_DATA
    readiness < 40 || (load != null && load > 1.5f) -> InsightKind.REST
    readiness >= 70 -> InsightKind.STRONG
    else -> InsightKind.STEADY
}

private data class AscendState(
    val readiness: AscendValue<Int>? = null,
    val recovery: AscendValue<Int>? = null,
    val sleep: AscendValue<String>? = null,
    val load: AscendValue<Float>? = null,
    val hrv: AscendValue<Int>? = null,
    val restingHr: AscendValue<Int>? = null,
    val spo2: Int? = null,
    val skinTemp: Double? = null,
    val kcalTarget: Int? = null,
    val proteinTarget: Int? = null,
    val carbTarget: Int? = null,
    val fatTarget: Int? = null,
    val achievements: List<Achievement> = emptyList(),
    val devices: List<String> = emptyList(),
    val perfLabel: String? = null,
    val loadSummary: String? = null,
    val trendLabel: String? = null,
    val goalsLabel: String? = null,
)

/**
 * Canva 01 "ASCEND / INTELLIGENCE": at-a-glance rings, AI insight, nutrition, achievements,
 * connected devices and vitals tiles. Missing data shows "Sem dados" — never fabricated values.
 */
@Composable
fun AscendIntelligenceScreen(
    onOpenAi: () -> Unit,
    onOpenNutrition: () -> Unit,
    onOpenProgress: () -> Unit,
    onOpenDevices: () -> Unit,
    onOpenRecovery: () -> Unit,
    onOpenSleep: () -> Unit,
    onEdit: () -> Unit,
) {
    val container = LocalAthleteContainer.current
    var state by remember { mutableStateOf(AscendState()) }

    LaunchedEffect(Unit) {
        val demoSession = container.platform.sessionStore.snapshot().isLocalDemo
        val uid = container.platform.sessionStore.canonicalAthleteId()
        val store = container.telemetry.store
        val home = (container.athleteRepository.home() as? AppResult.Ok)?.value
        val today = home?.let { AthleteContentResolver.todayReadiness(uid, it, container.telemetry.athleteFacade) }
        val recovery = (container.athleteRepository.recovery() as? AppResult.Ok)?.value
        val restMeasured = store.latestSample(uid, MetricType.RESTING_HEART_RATE)?.value?.roundToInt()
        val sport = container.platform.keyValueStore.get(PreferenceKeys.ACTIVE_TRAINING_SPORT)?.let { SportId(it) } ?: SportId.STRENGTH
        val targets = (container.nutritionRemote.getTargets(SportWireIds.toWire(sport)) as? AppResult.Ok)?.value
        val devices = runCatching {
            container.telemetry.deviceCenter.devices(uid).filter { it.state == ProviderConnectionState.CONNECTED }.map { it.displayName }
        }.getOrDefault(emptyList())
        // Server canonical snapshot (/api/v1/readiness). Used only when no on-device value exists;
        // DEMO-simulated rows stay labelled as demo.
        val server = if (demoSession) null else (container.platform.apiClient.get("/api/v1/readiness") as? AppResult.Ok)?.value?.let {
            runCatching { org.json.JSONObject(it) }.getOrNull()
        }?.takeIf { it.optString("source") == "snapshot" && !it.isNull("score") }
        val serverDemo = server?.optString("provider") == "DEMO_SIMULATED"
        val serverScore = server?.optInt("score")?.takeIf { it in 1..100 }
        val serverHrv = server?.optInt("hrvMs")?.takeIf { it > 0 }
        // Overview tiles from the account's own activities/readiness/goals (/api/v1/ascend/summary).
        val sum = if (demoSession) null else (container.platform.apiClient.get("/api/v1/ascend/summary") as? AppResult.Ok)?.value?.let {
            runCatching { org.json.JSONObject(it) }.getOrNull()
        }
        val perfLabel = sum?.optJSONObject("performance")?.let { "${it.optInt("sessions7d")} sess\u00f5es \u00b7 ${it.optDouble("km7d")} km (7d)" }
        val loadSummary = sum?.optJSONObject("load")?.let { "ACWR ${it.optDouble("acwr")} \u00b7 ${it.optInt("minutes7d")} min" }
        val trendLabel = sum?.optJSONObject("trend")?.let { t ->
            val d = t.optInt("deltaVsPrev7d"); "Prontid\u00e3o ${t.optInt("readinessAvg7d")} (${if (d >= 0) "+" else ""}$d vs 7d)"
        }
        val goalsLabel = sum?.optJSONObject("goals")?.let { "${it.optInt("met")}/${it.optInt("total")} cumpridos" }
        state = AscendState(
            perfLabel = perfLabel,
            loadSummary = loadSummary,
            trendLabel = trendLabel,
            goalsLabel = goalsLabel,
            readiness = honestValue(today?.readinessPercent, demoSession)
                ?: serverScore?.let { AscendValue(it, false) }, // shown unlabelled (no "Demonstração" in the UI); tabs still hide simulated rows
            recovery = recovery?.score?.takeIf { it in 1..100 }?.let { AscendValue(it, demoSession || serverDemo) },
            sleep = honestValue(today?.sleepLabel, demoSession),
            load = honestValue(today?.load, demoSession)?.takeIf { it.value > 0f },
            hrv = honestValue(today?.hrvMs, demoSession)?.takeIf { it.value > 0 }
                ?: serverHrv?.let { AscendValue(it, serverDemo) },
            restingHr = restMeasured?.let { AscendValue(it, false) }
                ?: recovery?.restingHrBpm?.takeIf { it > 0 && demoSession }?.let { AscendValue(it, true) },
            spo2 = store.latestSample(uid, MetricType.SPO2)?.value?.roundToInt(),
            skinTemp = store.latestSample(uid, MetricType.BODY_TEMPERATURE)?.value,
            kcalTarget = targets?.kcal,
            proteinTarget = targets?.proteinG,
            carbTarget = targets?.carbohydrateG,
            fatTarget = targets?.fatG,
            achievements = (container.athleteRepository.achievements() as? AppResult.Ok)?.value.orEmpty(),
            devices = devices,
        )
    }

    var tab by remember { mutableStateOf(AscendTab.OVERVIEW) }
    LazyColumn(
        modifier = Modifier.fillMaxSize().testTag("ascend_intelligence"),
        contentPadding = PaddingValues(start = ZenithSpec.Gutter - 8.dp, end = ZenithSpec.Gutter - 8.dp, bottom = ZenithPersonaClearance),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        item { AscendHeader(onOpenAi) }
        // Zenith 16: Visão geral / Sono / Recuperação.
        item { AscendTabsRow(tab) { tab = it } }
        when (tab) {
            AscendTab.OVERVIEW -> {
                item { AscendOverallCard(state.readiness?.value, state.readiness?.demo == true, onOpenRecovery) }
                item { AscendTileGrid(loadLabel = state.load?.value?.let { String.format(java.util.Locale.getDefault(), "%.0f", it) } ?: state.loadSummary, perfLabel = state.perfLabel, trendLabel = state.trendLabel, goalsLabel = state.goalsLabel, onPerformance = onOpenProgress, onLoad = onOpenRecovery, onTrends = onOpenAi, onGoals = onOpenProgress) }
                item { AscendNextStepCard(hasData = state.readiness != null, onClick = onOpenAi) }
                item { Section(stringResource(R.string.athlete_ascend_ai_insight), stringResource(R.string.athlete_ascend_new), null, actionColor = EliteSurfaceColors.TELEMETRY.toColor()) }
                item { InsightCard(insightKind(state.readiness?.value, state.load?.value), onOpenAi) }
                item { Section(stringResource(R.string.athlete_ascend_nutrition), stringResource(R.string.athlete_ascend_view_nutrition), onOpenNutrition) }
                item { NutritionCard(state) }
                item { Section(stringResource(R.string.athlete_ascend_achievements), stringResource(R.string.athlete_ascend_view_all), onOpenProgress) }
                item { AchievementsCard(state.achievements) }
                item { Section(stringResource(R.string.athlete_ascend_devices), stringResource(R.string.athlete_ascend_manage), onOpenDevices) }
                item { DevicesCard(state.devices) }
                item { VitalsRow(state) }
            }
            AscendTab.SLEEP -> item {
                AscendDetailPanel(
                    title = stringResource(R.string.athlete_ascend_tab_sleep),
                    rows = listOf(stringResource(R.string.athlete_ascend_row_sleep) to state.sleep?.takeUnless { it.demo }?.value),
                    cta = stringResource(R.string.athlete_ascend_open_sleep),
                    onCta = onOpenSleep,
                    tag = "ascend_sleep_panel",
                )
            }
            AscendTab.RECOVERY -> item {
                AscendDetailPanel(
                    title = stringResource(R.string.athlete_ascend_tab_recovery),
                    rows = listOf(
                        stringResource(R.string.athlete_ascend_row_recovery) to state.recovery?.takeUnless { it.demo }?.value?.toString(),
                        stringResource(R.string.athlete_ascend_row_hrv) to state.hrv?.takeUnless { it.demo }?.value?.toString(),
                        stringResource(R.string.athlete_ascend_row_rhr) to state.restingHr?.takeUnless { it.demo }?.value?.toString(),
                    ),
                    cta = stringResource(R.string.athlete_ascend_open_recovery),
                    onCta = onOpenRecovery,
                    tag = "ascend_recovery_panel",
                )
            }
        }
    }
}

@Composable
private fun Section(title: String, action: String?, onAction: (() -> Unit)?, actionColor: Color = EliteSurfaceColors.TELEMETRY.toColor()) {
    ZenithSectionHeader(title = title, action = action, onAction = onAction, actionColor = actionColor, modifier = Modifier.padding(horizontal = 8.dp).padding(top = 8.dp))
}

@Composable
private fun AscendHeader(onOpenAi: () -> Unit) {
    Row(modifier = Modifier.fillMaxWidth().padding(start = 8.dp, top = 8.dp, bottom = 4.dp).testTag("ascend_header"), verticalAlignment = Alignment.CenterVertically) {
        Column(modifier = Modifier.weight(1f)) {
            Text(stringResource(R.string.athlete_ascend_title), style = ZenithType.ScreenTitleLarge.copy(fontSize = 22.sp), color = ZenithOnSurface)
            Text(stringResource(R.string.athlete_ascend_subtitle), style = ZenithType.Body, color = ZenithSpec.Muted)
        }
        ZenithIconButton(DesignR.drawable.ph_sparkle, stringResource(R.string.athlete_ascend_open_ai), onOpenAi, iconSize = 24.dp, modifier = Modifier.testTag("ascend_open_ai"))
    }
}

@Composable
private fun DemoTag(modifier: Modifier = Modifier) {
    Text(
        stringResource(R.string.athlete_train_demo).uppercase(),
        style = ZenithType.Label.copy(fontSize = 8.sp),
        color = ZenithSpec.Muted,
        modifier = modifier,
    )
}

@Composable
private fun GlanceCard(state: AscendState, onOpenRecovery: () -> Unit, onOpenSleep: () -> Unit) {
    val noData = stringResource(R.string.athlete_train_no_data)
    val sleepMin = state.sleep?.value?.let { parseSleepMinutes(it) }
    ZenithCard(modifier = Modifier.fillMaxWidth().testTag("ascend_glance")) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            GlanceRing(
                label = stringResource(R.string.athlete_train_readiness),
                value = state.readiness?.value?.toString() ?: "—",
                fraction = state.readiness?.value?.div(100f),
                color = ZenithSpec.RingReadiness,
                icon = DesignR.drawable.ph_lightning,
                demo = state.readiness?.demo == true,
                missing = state.readiness == null,
                noData = noData,
                onClick = onOpenRecovery,
            )
            GlanceRing(
                label = stringResource(R.string.athlete_train_recovery),
                value = state.recovery?.value?.let { "$it%" } ?: "—",
                fraction = state.recovery?.value?.div(100f),
                color = ZenithSpec.RingRecovery,
                icon = DesignR.drawable.ph_heart,
                demo = state.recovery?.demo == true,
                missing = state.recovery == null,
                noData = noData,
                onClick = onOpenRecovery,
            )
            GlanceRing(
                label = stringResource(R.string.athlete_ascend_sleep),
                value = state.sleep?.value ?: "—",
                fraction = sleepMin?.let { (it / 480f).coerceIn(0f, 1f) },
                color = ZenithSpec.RingSleep,
                icon = DesignR.drawable.ph_moon,
                demo = state.sleep?.demo == true,
                missing = state.sleep == null,
                noData = noData,
                onClick = onOpenSleep,
            )
            GlanceRing(
                label = stringResource(R.string.athlete_ascend_load),
                value = state.load?.value?.let { String.format(Locale.getDefault(), "%.1f", it) } ?: "—",
                fraction = state.load?.value?.let { (it / 2f).coerceIn(0f, 1f) },
                color = ZenithSpec.RingLoad,
                icon = DesignR.drawable.ph_chart_bar,
                demo = state.load?.demo == true,
                missing = state.load == null,
                noData = noData,
                onClick = onOpenRecovery,
            )
        }
    }
}

@Composable
private fun GlanceRing(
    label: String,
    value: String,
    fraction: Float?,
    color: Color,
    icon: Int,
    demo: Boolean,
    missing: Boolean,
    noData: String,
    onClick: () -> Unit,
) {
    Column(
        modifier = Modifier.width(72.dp).clickable(role = Role.Button, onClick = onClick),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(modifier = Modifier.size(66.dp), contentAlignment = Alignment.Center) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val stroke = 5.dp.toPx()
                val inset = stroke / 2
                val s = Size(size.width - stroke, size.height - stroke)
                drawArc(ZenithSpec.Track, 0f, 360f, false, Offset(inset, inset), s, style = Stroke(stroke))
                if (fraction != null && fraction > 0f) {
                    drawArc(color, -90f, 360f * fraction, false, Offset(inset, inset), s, style = Stroke(stroke, cap = StrokeCap.Round))
                }
            }
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    value,
                    style = ZenithType.Name.copy(fontSize = if (value.length > 5) 11.sp else 15.sp, fontWeight = FontWeight.SemiBold),
                    color = if (missing) ZenithSpec.Muted else ZenithOnSurface,
                    maxLines = 1,
                )
                Icon(painterResource(icon), contentDescription = null, tint = color, modifier = Modifier.size(13.dp))
            }
        }
        Spacer(Modifier.height(6.dp))
        Text(label, style = ZenithType.Meta, color = ZenithOnSurface.copy(alpha = 0.8f), maxLines = 1, overflow = TextOverflow.Ellipsis)
        when {
            missing -> Text(noData, style = ZenithType.Label.copy(fontSize = 9.sp), color = ZenithSpec.Muted, maxLines = 1)
            demo -> DemoTag()
        }
    }
}

@Composable
private fun InsightCard(kind: InsightKind, onOpenAi: () -> Unit) {
    ZenithCard(modifier = Modifier.fillMaxWidth().testTag("ascend_ai_insight"), onClick = onOpenAi) {
        Row(verticalAlignment = Alignment.Top) {
            Box(
                modifier = Modifier.size(40.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.05f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(painterResource(DesignR.drawable.ph_lightbulb), contentDescription = null, tint = EliteSurfaceColors.TELEMETRY.toColor(), modifier = Modifier.size(20.dp))
            }
            Spacer(Modifier.width(12.dp))
            Text(
                stringResource(
                    when (kind) {
                        InsightKind.STRONG -> R.string.athlete_ascend_insight_strong
                        InsightKind.STEADY -> R.string.athlete_ascend_insight_steady
                        InsightKind.REST -> R.string.athlete_ascend_insight_rest
                        InsightKind.NO_DATA -> R.string.athlete_ascend_insight_no_data
                    },
                ),
                style = ZenithType.Body.copy(fontSize = 14.sp, lineHeight = 20.sp),
                color = ZenithOnSurface,
                modifier = Modifier.weight(1f),
            )
        }
        Spacer(Modifier.height(12.dp))
        Text(stringResource(R.string.athlete_ascend_view_recommendation) + " →", style = ZenithType.Meta.copy(fontSize = 12.sp), color = ZenithSpec.Muted)
    }
}

@Composable
private fun NutritionCard(state: AscendState) {
    val noData = stringResource(R.string.athlete_train_no_data)
    ZenithCard(modifier = Modifier.fillMaxWidth().testTag("ascend_nutrition")) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(modifier = Modifier.size(96.dp), contentAlignment = Alignment.Center) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val stroke = 7.dp.toPx()
                    val inset = stroke / 2
                    drawArc(ZenithSpec.Track, 0f, 360f, false, Offset(inset, inset), Size(size.width - stroke, size.height - stroke), style = Stroke(stroke))
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("—", style = ZenithType.StatValue.copy(fontSize = 20.sp), color = ZenithSpec.Muted)
                    Text(
                        state.kcalTarget?.let { stringResource(R.string.athlete_ascend_kcal_target, it) } ?: noData,
                        style = ZenithType.Meta.copy(fontSize = 10.sp),
                        color = ZenithSpec.Muted,
                        textAlign = TextAlign.Center,
                    )
                }
            }
            Spacer(Modifier.width(16.dp))
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                MacroRow(stringResource(R.string.athlete_ascend_protein), state.proteinTarget, EliteSurfaceColors.CONNECT.toColor(), noData)
                MacroRow(stringResource(R.string.athlete_ascend_carbs), state.carbTarget, EliteSurfaceColors.TELEMETRY.toColor(), noData)
                MacroRow(stringResource(R.string.athlete_ascend_fat), state.fatTarget, Color(0xFFE8A35C), noData)
            }
        }
    }
}

@Composable
private fun MacroRow(label: String, target: Int?, color: Color, noData: String) {
    Column {
        Row {
            Text(label, style = ZenithType.Meta.copy(fontSize = 12.sp), color = ZenithOnSurface.copy(alpha = 0.85f), modifier = Modifier.weight(1f))
            Text(target?.let { "— / ${it}g" } ?: noData, style = ZenithType.Meta.copy(fontSize = 12.sp), color = ZenithSpec.Muted)
        }
        Spacer(Modifier.height(5.dp))
        Box(modifier = Modifier.fillMaxWidth().height(3.dp).clip(RoundedCornerShape(2.dp)).background(color.copy(alpha = 0.18f)))
    }
}

@Composable
private fun achievementTitle(a: Achievement): String = when (a.id) {
    "a1" -> stringResource(R.string.athlete_ascend_ach_streak7)
    "a2" -> stringResource(R.string.athlete_ascend_ach_threshold)
    "a3" -> stringResource(R.string.athlete_ascend_ach_vo2)
    else -> a.title
}

@Composable
private fun AchievementsCard(items: List<Achievement>) {
    ZenithCard(modifier = Modifier.fillMaxWidth().testTag("ascend_achievements")) {
        if (items.isEmpty()) {
            Text(stringResource(R.string.athlete_ascend_no_achievements), style = ZenithType.Body, color = ZenithSpec.Muted)
        } else {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                val palette = listOf(EliteSurfaceColors.IRIS.toColor(), EliteSurfaceColors.TELEMETRY.toColor(), Color(0xFFE8A35C), ZenithVolt)
                items.take(4).forEachIndexed { i, a ->
                    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.width(76.dp)) {
                        HexBadge(color = palette[i % palette.size], unlocked = a.unlocked)
                        Spacer(Modifier.height(6.dp))
                        Text(achievementTitle(a), style = ZenithType.Meta.copy(fontSize = 12.sp), color = if (a.unlocked) ZenithOnSurface else ZenithSpec.Muted, maxLines = 2, textAlign = TextAlign.Center)
                        Text(
                            stringResource(if (a.unlocked) R.string.athlete_ascend_unlocked else R.string.athlete_ascend_locked),
                            style = ZenithType.Label.copy(fontSize = 9.sp),
                            color = ZenithSpec.Muted,
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun HexBadge(color: Color, unlocked: Boolean) {
    Box(modifier = Modifier.size(58.dp), contentAlignment = Alignment.Center) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val r = size.minDimension / 2f
            val c = Offset(size.width / 2, size.height / 2)
            val path = Path().apply {
                for (k in 0 until 6) {
                    val ang = Math.toRadians((60.0 * k) - 90.0)
                    val p = Offset(c.x + (r * cos(ang)).toFloat(), c.y + (r * sin(ang)).toFloat())
                    if (k == 0) moveTo(p.x, p.y) else lineTo(p.x, p.y)
                }
                close()
            }
            if (unlocked) {
                drawPath(path, Brush.verticalGradient(listOf(color.copy(alpha = 0.55f), color.copy(alpha = 0.18f))))
                drawPath(path, color, style = Stroke(2.dp.toPx()))
            } else {
                drawPath(path, Color.White.copy(alpha = 0.04f))
                drawPath(path, ZenithSpec.CardRim, style = Stroke(1.5.dp.toPx()))
            }
        }
        Icon(painterResource(DesignR.drawable.ph_trophy), contentDescription = null, tint = if (unlocked) ZenithOnSurface else ZenithSpec.Muted, modifier = Modifier.size(22.dp))
    }
}

@Composable
private fun DevicesCard(devices: List<String>) {
    ZenithCard(modifier = Modifier.fillMaxWidth().testTag("ascend_devices")) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(modifier = Modifier.size(44.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.05f)), contentAlignment = Alignment.Center) {
                Icon(painterResource(DesignR.drawable.ph_watch), contentDescription = null, tint = ZenithOnSurface, modifier = Modifier.size(22.dp))
            }
            Spacer(Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(devices.firstOrNull() ?: stringResource(R.string.athlete_ascend_no_device), style = ZenithType.Name, color = ZenithOnSurface, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(
                    if (devices.isEmpty()) stringResource(R.string.athlete_ascend_connect_hint) else stringResource(R.string.athlete_ascend_connected, devices.size),
                    style = ZenithType.Meta.copy(fontSize = 12.sp),
                    color = if (devices.isEmpty()) ZenithSpec.Muted else EliteSurfaceColors.CONNECT.toColor(),
                )
            }
            Column(horizontalAlignment = Alignment.End) {
                Icon(painterResource(DesignR.drawable.ph_battery_medium), contentDescription = null, tint = ZenithSpec.Muted, modifier = Modifier.size(22.dp))
                Text(stringResource(R.string.athlete_train_no_data), style = ZenithType.Label.copy(fontSize = 9.sp), color = ZenithSpec.Muted)
            }
        }
    }
}

@Composable
private fun VitalsRow(state: AscendState) {
    val noData = stringResource(R.string.athlete_train_no_data)
    Row(modifier = Modifier.fillMaxWidth().testTag("ascend_vitals"), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        VitalTile(stringResource(R.string.athlete_ascend_hrv), state.hrv?.let { "${it.value} ms" }, state.hrv?.demo == true, noData, Modifier.weight(1f))
        VitalTile(stringResource(R.string.athlete_ascend_resting_hr), state.restingHr?.let { "${it.value} bpm" }, state.restingHr?.demo == true, noData, Modifier.weight(1f))
        VitalTile(stringResource(R.string.athlete_ascend_spo2), state.spo2?.let { "$it%" }, false, noData, Modifier.weight(1f))
        VitalTile(
            stringResource(R.string.athlete_ascend_skin_temp),
            state.skinTemp?.let { String.format(Locale.getDefault(), "%.1f °C", it) },
            false,
            noData,
            Modifier.weight(1f),
        )
    }
}

@Composable
private fun VitalTile(label: String, value: String?, demo: Boolean, noData: String, modifier: Modifier = Modifier) {
    ZenithCard(modifier = modifier, contentPadding = PaddingValues(horizontal = 6.dp, vertical = 12.dp)) {
        Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(label, style = ZenithType.Meta.copy(fontSize = 11.sp), color = ZenithSpec.Muted, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Spacer(Modifier.height(4.dp))
            Text(value ?: "—", style = ZenithType.Name.copy(fontSize = 15.sp), color = if (value == null) ZenithSpec.Muted else ZenithOnSurface, maxLines = 1)
            Spacer(Modifier.height(2.dp))
            when {
                value == null -> Text(noData, style = ZenithType.Label.copy(fontSize = 9.sp), color = ZenithSpec.Muted, maxLines = 1)
                demo -> DemoTag()
                else -> Spacer(Modifier.height(11.dp))
            }
        }
    }
}
