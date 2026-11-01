package com.fitconnect.android.athlete.ui.train

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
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
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.domain.AthleteDataProvenance
import com.fitconnect.android.athlete.domain.Provenanced
import com.fitconnect.android.athlete.domain.SessionStatus
import com.fitconnect.android.athlete.domain.TrainingSession
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.home.demoReadinessScore
import com.fitconnect.android.athlete.ui.home.honestReadiness
import com.fitconnect.android.athlete.ui.home.sessionReadinessView
import com.fitconnect.android.athlete.ui.i18n.AthleteCopy
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.designui.theme.toColor
import com.fitconnect.android.designui.zenith.ZenithCard
import com.fitconnect.android.designui.zenith.ZenithIconButton
import com.fitconnect.android.designui.zenith.ZenithOnSurface
import com.fitconnect.android.designui.zenith.ZenithPersonaClearance
import com.fitconnect.android.designui.zenith.ZenithPill
import com.fitconnect.android.designui.zenith.ZenithPrimaryButton
import com.fitconnect.android.designui.zenith.ZenithSpec
import com.fitconnect.android.designui.zenith.ZenithType
import com.fitconnect.android.designui.zenith.ZenithVolt
import com.fitconnect.android.designui.zenith.zenithGlass
import com.fitconnect.android.designui.zenith.zenithSportIcon
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.foundation.storage.PreferenceKeys
import com.fitconnect.android.sports.domain.SportId
import com.fitconnect.android.sports.domain.gpsSupported
import com.fitconnect.android.sports.intelligence.SessionHonestyBundle
import com.fitconnect.android.sports.intelligence.SportIntelligenceCatalog
import com.fitconnect.android.sports.intelligence.SportWireIds
import java.time.DayOfWeek
import java.time.Instant
import java.time.ZoneId
import java.time.temporal.TemporalAdjusters
import com.fitconnect.android.designui.R as DesignR

/** Canva 01 TRAIN — weekly progress buckets (Mon..Sun) from real completed sessions only. */
internal data class WeekProgress(val minutesPerDay: List<Int>, val workouts: Int, val todayIndex: Int)

internal fun weekProgress(sessions: List<TrainingSession>, nowMs: Long, zone: ZoneId = ZoneId.systemDefault()): WeekProgress {
    val today = Instant.ofEpochMilli(nowMs).atZone(zone).toLocalDate()
    val monday = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
    val minutes = IntArray(7)
    var count = 0
    sessions.filter { it.status == SessionStatus.COMPLETED }.forEach { s ->
        val d = Instant.ofEpochMilli(s.scheduledAtEpochMs).atZone(zone).toLocalDate()
        val idx = (d.toEpochDay() - monday.toEpochDay()).toInt()
        if (idx in 0..6 && !d.isAfter(today)) {
            minutes[idx] += s.durationMin.coerceAtLeast(1)
            count += 1
        }
    }
    return WeekProgress(minutes.toList(), count, (today.toEpochDay() - monday.toEpochDay()).toInt())
}

internal enum class TrainBand { GOOD, MODERATE, LOW }

internal fun trainBand(score: Int): TrainBand = when {
    score >= 70 -> TrainBand.GOOD
    score >= 40 -> TrainBand.MODERATE
    else -> TrainBand.LOW
}

/**
 * Canva 01 "TRAIN" screen: header, selected sport row, today's workout, readiness gauge + recovery,
 * weekly progress and best spot. Values come from the sports engine / athlete repository; when a
 * value is missing the card says "Sem dados" — nothing is invented.
 */
@Composable
fun ZenithTrainScreen(
    readinessProvenanced: Provenanced<Int>?,
    startError: String?,
    onStartFreeSession: () -> Unit,
    onStartGuided: () -> Unit,
    onOpenFight: () -> Unit,
    onOpenSportSelector: () -> Unit,
    onOpenTrainPlan: () -> Unit,
    onOpenRoutes: () -> Unit,
    onOpenRecovery: () -> Unit,
    onSportResolved: (SportId) -> Unit = {},
    modifier: Modifier = Modifier,
) {
    val container = LocalAthleteContainer.current
    val lifecycleOwner = LocalLifecycleOwner.current
    var resumeTick by remember { mutableIntStateOf(0) }
    var selectedSport by remember { mutableStateOf(SportId.STRENGTH) }
    var identityResolved by remember { mutableStateOf(false) }
    var recoveryScore by remember { mutableStateOf<Int?>(null) }
    var progress by remember { mutableStateOf<WeekProgress?>(null) }

    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event -> if (event == Lifecycle.Event.ON_RESUME) resumeTick += 1 }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    LaunchedEffect(resumeTick) {
        val localSport = container.platform.keyValueStore.get(PreferenceKeys.ACTIVE_TRAINING_SPORT)?.let { SportId(it) }
        when (val id = container.sportsIdentity.getIdentity()) {
            is AppResult.Ok -> (id.value.primarySport ?: localSport)?.let { selectedSport = saneTrainSport(it); identityResolved = true }
            is AppResult.Err -> localSport?.let { selectedSport = saneTrainSport(it); identityResolved = true }
        }
        when (val today = container.trainingToday.getToday(SportWireIds.toWire(selectedSport))) {
            is AppResult.Ok -> {
                today.value.today?.sportId?.let { selectedSport = saneTrainSport(it); identityResolved = true }
                today.value.identity?.primarySport?.let { selectedSport = saneTrainSport(it); identityResolved = true }
            }
            is AppResult.Err -> Unit
        }
        onSportResolved(selectedSport)
        recoveryScore = (container.athleteRepository.recovery() as? AppResult.Ok)?.value?.score?.takeIf { it in 0..100 }
        progress = (container.athleteRepository.sessions() as? AppResult.Ok)?.value?.let { weekProgress(it, System.currentTimeMillis()) }
    }

    val readinessMetric = honestReadiness(readinessProvenanced)
    val view = sessionReadinessView(readinessMetric, demoReadinessScore(readinessProvenanced))
    val isDemo = readinessProvenanced?.provenance == AthleteDataProvenance.LOCAL_DEMO
    val recommendation = remember(selectedSport, readinessProvenanced) {
        SportIntelligenceCatalog.recommendToday(sportId = selectedSport, honesty = SessionHonestyBundle(readiness = readinessMetric))
    }
    val gpsOk = remember(selectedSport) { container.sportsEngine.registry().get(selectedSport)?.gpsSupported() == true }
    val start: () -> Unit = {
        when (selectedSport) {
            SportId.MARTIAL_ARTS -> onOpenFight()
            SportId.STRENGTH, SportId.CROSSFIT, SportId.GENERAL_FITNESS -> onStartGuided()
            else -> onStartFreeSession()
        }
    }

    var mode by remember { mutableStateOf(TrainMode.PLAN) }
    val pick: (SportId) -> Unit = { sport -> selectedSport = sport; identityResolved = true; onSportResolved(sport); start() }

    LazyColumn(
        modifier = modifier.fillMaxSize().testTag("train_intelligence_hub"),
        contentPadding = PaddingValues(start = ZenithSpec.Gutter - 8.dp, end = ZenithSpec.Gutter - 8.dp, bottom = ZenithPersonaClearance),
        verticalArrangement = Arrangement.spacedBy(ZenithSpec.CardGap),
    ) {
        item { TrainHeader(onFilter = onOpenTrainPlan) }
        // Zenith 13: Plano / Livre / Programas.
        item { TrainModeTabs(mode) { mode = it } }
        when (mode) {
            TrainMode.PLAN -> {
                item {
                    RecommendedHeroCard(
                        sportId = recommendation.sportId.value,
                        title = AthleteCopy.sessionType(recommendation.sessionType).replaceFirstChar { it.titlecase() },
                        minutes = recommendation.estimatedDurationMin,
                        onStart = start,
                    )
                }
                item { TrainOptionsList(stringResource(R.string.athlete_train_other_options), trainOtherOptions(selectedSport), pick) }
            }
            TrainMode.FREE -> {
                item {
                    SportRow(
                        sportId = selectedSport.value,
                        known = identityResolved,
                        onChange = onOpenSportSelector,
                    )
                }
                item { TrainOptionsList(stringResource(R.string.athlete_train_free_title), trainOtherOptions(selectedSport, includeSelected = true), pick) }
            }
            TrainMode.PROGRAMS -> item { TrainProgramsPanel(onOpen = onOpenTrainPlan) }
        }
        if (startError != null) {
            item {
                Text(startError, style = ZenithType.Meta, color = Color(0xFFFF6B6B), modifier = Modifier.padding(horizontal = 8.dp).testTag("activity_start_error"))
            }
        }
        if (mode == TrainMode.PLAN) item {
            Row(modifier = Modifier.fillMaxWidth().height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(ZenithSpec.CardGap)) {
                ReadinessCard(score = view.score, demo = view.isDemo, onOpen = onOpenRecovery, modifier = Modifier.weight(1f).fillMaxHeight())
                RecoveryCard(score = recoveryScore, demo = isDemo, onOpen = onOpenRecovery, modifier = Modifier.weight(1f).fillMaxHeight())
            }
        }
        if (mode == TrainMode.PLAN) {
            item { ProgressCard(progress) }
            item { BestSpotCard(gpsOk = gpsOk, onOpenRoutes = onOpenRoutes) }
        }
    }
}

@Composable
private fun TrainHeader(onFilter: () -> Unit) {
    Box(modifier = Modifier.fillMaxWidth().height(48.dp).testTag("train_header")) {
        Text(
            stringResource(R.string.athlete_train_title),
            style = ZenithType.ScreenTitleLarge,
            color = ZenithOnSurface,
            modifier = Modifier.align(Alignment.Center),
        )
        ZenithIconButton(
            DesignR.drawable.ph_sliders_horizontal,
            stringResource(R.string.athlete_train_plan_a11y),
            onFilter,
            modifier = Modifier.align(Alignment.CenterEnd).testTag("train_open_plan"),
        )
    }
}

@Composable
private fun SportRow(sportId: String, known: Boolean, onChange: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 4.dp).testTag("train_sport_identity"),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            modifier = Modifier.size(56.dp).border(1.5.dp, ZenithVolt, CircleShape),
            contentAlignment = Alignment.Center,
        ) {
            Icon(painterResource(zenithSportIcon(sportId)), contentDescription = null, tint = ZenithVolt, modifier = Modifier.size(26.dp))
        }
        Spacer(Modifier.width(14.dp))
        Column(modifier = Modifier.weight(1f).clickable(role = Role.Button, onClick = onChange)) {
            Text(stringResource(R.string.athlete_train_selected_sport).uppercase(), style = ZenithType.Label, color = ZenithSpec.Muted)
            Spacer(Modifier.height(2.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    if (known) AthleteCopy.sport(sportId) else stringResource(R.string.athlete_train_sport_not_set),
                    style = ZenithType.CardTitle.copy(fontSize = if (known) 20.sp else 17.sp),
                    color = ZenithOnSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Spacer(Modifier.width(6.dp))
                Icon(painterResource(DesignR.drawable.ph_caret_down), contentDescription = null, tint = ZenithOnSurface, modifier = Modifier.size(16.dp))
            }
        }
        ZenithPill(
            label = stringResource(R.string.athlete_train_change_sport_pill),
            onClick = onChange,
            modifier = Modifier.testTag("train_change_sport"),
        )
    }
}

@Composable
private fun TodayWorkoutCard(
    title: String,
    intent: String,
    minutes: Int,
    sportLabel: String,
    sportIcon: Int,
    description: String,
    onStart: () -> Unit,
    onMore: () -> Unit,
) {
    ZenithCard(modifier = Modifier.fillMaxWidth().testTag("train_today_card")) {
        Text(stringResource(R.string.athlete_train_today_workout).uppercase(), style = ZenithType.Label, color = ZenithSpec.Muted)
        Spacer(Modifier.height(10.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(title, style = ZenithType.CardTitle.copy(fontSize = 19.sp), color = ZenithOnSurface, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f, fill = false))
            Spacer(Modifier.width(8.dp))
            Text(
                intent,
                style = ZenithType.Meta.copy(fontWeight = FontWeight.Medium),
                color = Color(0xFFB7B2FF),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier
                    .clip(RoundedCornerShape(6.dp))
                    .background(EliteSurfaceColors.IRIS.toColor().copy(alpha = 0.28f))
                    .padding(horizontal = 8.dp, vertical = 3.dp),
            )
        }
        Spacer(Modifier.height(8.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(painterResource(DesignR.drawable.ph_clock), contentDescription = null, tint = ZenithSpec.Muted, modifier = Modifier.size(14.dp))
            Spacer(Modifier.width(4.dp))
            Text(stringResource(R.string.athlete_home_minutes, minutes), style = ZenithType.Meta.copy(fontSize = 12.sp), color = ZenithSpec.Muted)
            Text("  •  ", style = ZenithType.Meta, color = ZenithSpec.Muted)
            Icon(painterResource(sportIcon), contentDescription = null, tint = ZenithSpec.Muted, modifier = Modifier.size(14.dp))
            Spacer(Modifier.width(4.dp))
            Text(sportLabel, style = ZenithType.Meta.copy(fontSize = 12.sp), color = ZenithSpec.Muted, maxLines = 1)
        }
        Spacer(Modifier.height(14.dp))
        Text(description, style = ZenithType.Body, color = ZenithOnSurface.copy(alpha = 0.78f), maxLines = 2, overflow = TextOverflow.Ellipsis)
        Spacer(Modifier.height(16.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(modifier = Modifier.weight(1f).testTag("outdoor_start")) {
                ZenithPrimaryButton(
                    label = stringResource(R.string.athlete_feed_start_workout),
                    onClick = onStart,
                    modifier = Modifier.fillMaxWidth().testTag("activity_start"),
                )
            }
            Spacer(Modifier.width(10.dp))
            val moreLabel = stringResource(R.string.athlete_train_more)
            Box(
                modifier = Modifier
                    .size(46.dp)
                    .zenithGlass(shape = CircleShape, strong = true)
                    .clickable(role = Role.Button, onClick = onMore)
                    .semantics { contentDescription = moreLabel },
                contentAlignment = Alignment.Center,
            ) {
                Icon(painterResource(DesignR.drawable.ph_dots_three), contentDescription = null, tint = ZenithOnSurface, modifier = Modifier.size(20.dp))
            }
        }
    }
}

@Composable
private fun DemoTag() {
    Text(
        stringResource(R.string.athlete_train_demo).uppercase(),
        style = ZenithType.Label.copy(fontSize = 9.sp),
        color = ZenithSpec.Muted,
        modifier = Modifier.border(1.dp, ZenithSpec.CardRim, RoundedCornerShape(4.dp)).padding(horizontal = 4.dp, vertical = 1.dp),
    )
}

@Composable
private fun bandLabel(score: Int, readiness: Boolean): String = stringResource(
    when (trainBand(score)) {
        TrainBand.GOOD -> if (readiness) R.string.athlete_train_ready_good else R.string.athlete_train_recovery_good
        TrainBand.MODERATE -> if (readiness) R.string.athlete_train_ready_moderate else R.string.athlete_train_recovery_partial
        TrainBand.LOW -> if (readiness) R.string.athlete_train_ready_low else R.string.athlete_train_recovery_low
    },
)

@Composable
private fun ReadinessCard(score: Int?, demo: Boolean, onOpen: () -> Unit, modifier: Modifier = Modifier) {
    ZenithCard(modifier = modifier.testTag("train_readiness_card"), onClick = onOpen) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(stringResource(R.string.athlete_train_readiness).uppercase(), style = ZenithType.Label, color = ZenithSpec.Muted, modifier = Modifier.weight(1f))
            if (demo && score != null) DemoTag()
        }
        Spacer(Modifier.height(10.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(modifier = Modifier.size(76.dp), contentAlignment = Alignment.Center) {
                ReadinessGauge(fraction = score?.let { it / 100f }, modifier = Modifier.fillMaxSize())
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(score?.toString() ?: "—", style = ZenithType.StatValue.copy(fontSize = 24.sp, fontWeight = FontWeight.Bold), color = ZenithOnSurface)
                    Text(stringResource(R.string.athlete_train_of_100), style = ZenithType.Meta, color = ZenithSpec.Muted)
                }
            }
            Spacer(Modifier.width(8.dp))
            Text(
                score?.let { bandLabel(it, readiness = true) } ?: stringResource(R.string.athlete_train_no_data),
                style = ZenithType.Meta.copy(fontSize = 12.sp, lineHeight = 15.sp),
                color = ZenithOnSurface.copy(alpha = 0.85f),
                modifier = Modifier.weight(1f),
            )
        }
        Spacer(Modifier.weight(1f, fill = false))
        Icon(painterResource(DesignR.drawable.ph_arrow_right), contentDescription = null, tint = ZenithOnSurface, modifier = Modifier.align(Alignment.End).size(16.dp))
    }
}

@Composable
private fun ReadinessGauge(fraction: Float?, modifier: Modifier = Modifier) {
    val track = ZenithSpec.Track
    val colors = listOf(ZenithSpec.RingReadiness, EliteSurfaceColors.TELEMETRY.toColor(), EliteSurfaceColors.IRIS.toColor())
    Canvas(modifier = modifier) {
        val stroke = 7.dp.toPx()
        val inset = stroke / 2
        val arcSize = Size(size.width - stroke, size.height - stroke)
        drawArc(track, startAngle = 135f, sweepAngle = 270f, useCenter = false, topLeft = Offset(inset, inset), size = arcSize, style = Stroke(stroke, cap = StrokeCap.Round))
        if (fraction != null && fraction > 0f) {
            drawArc(
                brush = Brush.sweepGradient(colors),
                startAngle = 135f,
                sweepAngle = 270f * fraction.coerceIn(0f, 1f),
                useCenter = false,
                topLeft = Offset(inset, inset),
                size = arcSize,
                style = Stroke(stroke, cap = StrokeCap.Round),
            )
        }
    }
}

@Composable
private fun RecoveryCard(score: Int?, demo: Boolean, onOpen: () -> Unit, modifier: Modifier = Modifier) {
    ZenithCard(modifier = modifier.testTag("train_recovery_card"), onClick = onOpen) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(stringResource(R.string.athlete_train_recovery).uppercase(), style = ZenithType.Label, color = ZenithSpec.Muted, modifier = Modifier.weight(1f))
            if (demo && score != null) DemoTag()
        }
        Spacer(Modifier.height(10.dp))
        if (score != null) {
            Text("$score%", style = ZenithType.StatValue.copy(fontSize = 30.sp, fontWeight = FontWeight.Bold), color = ZenithOnSurface)
            Spacer(Modifier.height(4.dp))
            Text(bandLabel(score, readiness = false), style = ZenithType.Name.copy(fontWeight = FontWeight.Medium), color = ZenithOnSurface)
            Spacer(Modifier.height(6.dp))
            Text(
                stringResource(
                    when (trainBand(score)) {
                        TrainBand.GOOD -> R.string.athlete_train_recovery_hint_good
                        TrainBand.MODERATE -> R.string.athlete_train_recovery_hint_partial
                        TrainBand.LOW -> R.string.athlete_train_recovery_hint_low
                    },
                ),
                style = ZenithType.Meta.copy(fontSize = 12.sp),
                color = ZenithSpec.Muted,
            )
        } else {
            Text(stringResource(R.string.athlete_train_no_data), style = ZenithType.CardTitle, color = ZenithSpec.Muted)
        }
        Spacer(Modifier.weight(1f, fill = false))
        Icon(painterResource(DesignR.drawable.ph_arrow_right), contentDescription = null, tint = ZenithOnSurface, modifier = Modifier.align(Alignment.End).size(16.dp))
    }
}

@Composable
private fun ProgressCard(progress: WeekProgress?) {
    val days = stringResource(R.string.athlete_train_weekdays).split(",")
    ZenithCard(modifier = Modifier.fillMaxWidth().testTag("train_progress_card")) {
        Text(stringResource(R.string.athlete_train_progress).uppercase(), style = ZenithType.Label, color = ZenithSpec.Muted)
        Spacer(Modifier.height(8.dp))
        Row(verticalAlignment = Alignment.Bottom) {
            Column(modifier = Modifier.weight(1f)) {
                Text(stringResource(R.string.athlete_train_this_week), style = ZenithType.CardTitle.copy(fontWeight = FontWeight.Normal, fontSize = 18.sp), color = ZenithOnSurface)
                Spacer(Modifier.height(14.dp))
                if (progress != null) {
                    Text(pluralStringResource(R.plurals.athlete_train_workouts, progress.workouts, progress.workouts), style = ZenithType.Body, color = ZenithOnSurface.copy(alpha = 0.8f))
                } else {
                    Text(stringResource(R.string.athlete_train_no_data), style = ZenithType.Body, color = ZenithSpec.Muted)
                }
            }
            Column(modifier = Modifier.width(176.dp)) {
                WeekBars(progress = progress, modifier = Modifier.fillMaxWidth().height(64.dp))
                Spacer(Modifier.height(4.dp))
                Row(modifier = Modifier.fillMaxWidth()) {
                    days.take(7).forEach { d ->
                        Text(d, style = ZenithType.Label, color = ZenithSpec.Muted, textAlign = TextAlign.Center, modifier = Modifier.weight(1f))
                    }
                }
            }
        }
    }
}

@Composable
private fun WeekBars(progress: WeekProgress?, modifier: Modifier = Modifier) {
    val iris = EliteSurfaceColors.IRIS.toColor()
    val tele = EliteSurfaceColors.TELEMETRY.toColor()
    val dashed = ZenithSpec.CardRim
    Canvas(modifier = modifier.testTag("train_week_bars")) {
        val slot = size.width / 7f
        val bw = slot * 0.42f
        val max = progress?.minutesPerDay?.maxOrNull()?.takeIf { it > 0 } ?: 1
        for (i in 0 until 7) {
            val x = i * slot + (slot - bw) / 2f
            val m = progress?.minutesPerDay?.getOrNull(i) ?: 0
            val future = progress != null && i > progress.todayIndex
            if (future || progress == null) {
                drawRoundRect(
                    color = dashed,
                    topLeft = Offset(x, size.height * 0.3f),
                    size = Size(bw, size.height * 0.7f),
                    cornerRadius = CornerRadius(bw / 2, bw / 2),
                    style = Stroke(1.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(4f, 4f))),
                )
            } else if (m > 0) {
                val h = (m.toFloat() / max).coerceIn(0.12f, 1f) * size.height
                drawRoundRect(
                    brush = Brush.verticalGradient(listOf(tele, iris), startY = size.height - h, endY = size.height),
                    topLeft = Offset(x, size.height - h),
                    size = Size(bw, h),
                    cornerRadius = CornerRadius(bw / 2, bw / 2),
                )
            } else {
                drawRoundRect(color = ZenithSpec.Track, topLeft = Offset(x, size.height - 4.dp.toPx()), size = Size(bw, 4.dp.toPx()), cornerRadius = CornerRadius(bw / 2, bw / 2))
            }
        }
    }
}

@Composable
private fun BestSpotCard(gpsOk: Boolean, onOpenRoutes: () -> Unit) {
    ZenithCard(modifier = Modifier.fillMaxWidth().testTag("train_best_spot")) {
        Text(stringResource(R.string.athlete_train_best_spot).uppercase(), style = ZenithType.Label, color = ZenithSpec.Muted)
        Spacer(Modifier.height(10.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier.size(56.dp).clip(RoundedCornerShape(10.dp)).background(Color.White.copy(alpha = 0.05f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(painterResource(DesignR.drawable.ph_map_pin), contentDescription = null, tint = ZenithSpec.Muted, modifier = Modifier.size(24.dp))
            }
            Spacer(Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(stringResource(R.string.athlete_train_no_spot), style = ZenithType.Name, color = ZenithOnSurface, maxLines = 2)
                Spacer(Modifier.height(2.dp))
                Text(stringResource(R.string.athlete_train_no_spot_hint), style = ZenithType.Meta.copy(fontSize = 12.sp), color = ZenithSpec.Muted, maxLines = 2)
            }
            if (gpsOk) {
                Spacer(Modifier.width(8.dp))
                val label = stringResource(R.string.athlete_train_open_routes_a11y)
                Box(
                    modifier = Modifier
                        .size(44.dp)
                        .zenithGlass(shape = CircleShape, strong = true)
                        .clickable(role = Role.Button, onClick = onOpenRoutes)
                        .semantics { contentDescription = label }
                        .testTag("train_open_routes"),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(painterResource(DesignR.drawable.ph_navigation_arrow), contentDescription = null, tint = EliteSurfaceColors.IRIS.toColor(), modifier = Modifier.size(20.dp))
                }
            }
        }
    }
}


/** API/JSON can deliver a SportId whose wire value is null or unknown (crashed TRAIN in DEMO); fall back to STRENGTH. */
private fun saneTrainSport(id: SportId?): SportId {
    val ok = id != null && runCatching {
        @Suppress("SENSELESS_COMPARISON") (id.value != null) && com.fitconnect.android.sports.intelligence.SportIntelligenceCatalog.contains(id)
    }.getOrDefault(false)
    return if (ok) id!! else SportId.STRENGTH
}