package com.fitconnect.android.athlete.ui.workout

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.BarChart
import androidx.compose.material.icons.outlined.Bolt
import androidx.compose.material.icons.outlined.Schedule
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableDoubleStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.text.KeyboardOptions
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.components.AthleteScreenScaffold
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.designui.brand.EosFitConnectLockup
import com.fitconnect.android.designui.charts.EliteChartPalette
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteChip
import com.fitconnect.android.designui.components.EliteFlowRow
import com.fitconnect.android.designui.components.EliteLocalImage
import com.fitconnect.android.designui.components.EliteLocalImageExists
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.designui.components.EliteZenithHeader
import com.fitconnect.android.designui.components.EosMultiSportHero
import com.fitconnect.android.designui.components.HexStatus
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.theme.EliteMetricHeroTextStyle
import com.fitconnect.android.designui.theme.EliteRadius
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.designui.theme.toColor
import com.fitconnect.android.foundation.a11y.Accessibility
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.athlete.navigation.GuidedPlanLaunch
import com.fitconnect.android.sports.guided.catalog.GuidedPlanCatalog
import com.fitconnect.android.sports.guided.domain.GuidedSessionSnapshot
import com.fitconnect.android.sports.guided.domain.SetLogInput
import com.fitconnect.android.sports.guided.domain.SetSide
import com.fitconnect.android.sports.guided.domain.SyncUiStatus
import com.fitconnect.android.sports.guided.domain.SystemWorkoutClock
import com.fitconnect.android.sports.guided.domain.WorkoutPhase
import com.fitconnect.android.sports.guided.timer.MonotonicTimer
import com.fitconnect.android.sports.guided.wakelock.WorkoutWakePolicy
import com.fitconnect.android.sports.domain.SportId
import com.fitconnect.android.sports.intelligence.HonestMetric
import com.fitconnect.android.sports.intelligence.SessionHonestyBundle
import com.fitconnect.android.sports.intelligence.SportIntelligenceCatalog
import com.fitconnect.android.athlete.ui.home.TodaySportSessionCard
import com.fitconnect.android.sports.progression.ExerciseMode
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import android.view.WindowManager
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.ui.i18n.GuidedPlanCopy
import androidx.compose.ui.platform.LocalResources

@Composable
fun StrengthWorkoutScreen(planId: String? = null) {
    val container = LocalAthleteContainer.current
    val runtime = container.guidedWorkout
    val snap by runtime.snapshot.collectAsState()
    val scope = rememberCoroutineScope()
    val view = LocalView.current
    var error by remember { mutableStateOf<String?>(null) }
    val resources = LocalResources.current
    val guidedTitle = stringResource(R.string.athlete_workout_guided)
    var pausedElapsed by remember { mutableStateOf(0L) }

    LaunchedEffect(Unit) {
        when (val result = runtime.prepare()) {
            is AppResult.Err -> error = resources.getString(R.string.athlete_workout_sign_in_required)
            is AppResult.Ok -> {
                error = null
                val prepared = result.value
                val known = GuidedPlanCatalog.cards().map { it.plan.workoutId }.toSet()
                if (GuidedPlanLaunch.shouldSelect(planId, prepared.plan.workoutId, prepared.phase, known)) {
                    runtime.selectPlan(planId!!)
                }
            }
        }
    }

    LaunchedEffect(snap.phase) {
        while (
            snap.phase == WorkoutPhase.ACTIVE ||
            snap.phase == WorkoutPhase.WARMUP ||
            snap.phase == WorkoutPhase.REST
        ) {
            delay(250)
            runtime.tick()
        }
    }

    LaunchedEffect(snap.phase) {
        pausedElapsed = 0L
        while (snap.phase == WorkoutPhase.PAUSED || snap.phase == WorkoutPhase.INTERRUPTED) {
            delay(1_000)
            pausedElapsed += 1_000
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            scope.launch { runtime.interrupt() }
        }
    }

    val keepAwake = WorkoutWakePolicy.keepScreenAwake(snap.phase, pausedElapsed)
    DisposableEffect(keepAwake) {
        val window = (view.context as? android.app.Activity)?.window
        if (keepAwake) {
            window?.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            view.keepScreenOn = true
        } else {
            window?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            view.keepScreenOn = false
        }
        onDispose {
            window?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            view.keepScreenOn = false
        }
    }

    AthleteScreenScaffold(
        title = GuidedPlanCopy.name(snap.plan.workoutId, snap.plan.name).ifBlank { guidedTitle },
        testTag = "athlete_guided_workout",
        overline = stringResource(R.string.athlete_workout_overline),
        subtitle = syncLabel(snap.syncStatus),
        showTitle = false,
    ) {
        when (snap.phase) {
            WorkoutPhase.IDLE, WorkoutPhase.PREP, WorkoutPhase.RECOVERING -> {
                // Photo hero + START SESSION only (no duplicate command hero).
            }
            else -> {
                item {
                    WorkoutHeroSection(
                        snap = snap,
                        syncLabel = syncLabel(snap.syncStatus),
                        onPrimaryAction = when (snap.phase) {
                            WorkoutPhase.PAUSED, WorkoutPhase.INTERRUPTED -> ({ scope.launch { runtime.resume() } })
                            else -> null
                        },
                    )
                }
            }
        }
        if (snap.phase != WorkoutPhase.IDLE &&
            snap.phase != WorkoutPhase.PREP &&
            snap.phase != WorkoutPhase.RECOVERING
        ) {
            item {
                SyncChip(snap.syncStatus)
            }
        }
        if (error != null || snap.lastError != null) {
            item {
                val errorA11y = stringResource(R.string.athlete_workout_error_a11y)
                Text(
                    text = error ?: snap.lastError.orEmpty(),
                    color = MaterialTheme.colorScheme.error,
                    modifier = Modifier.semantics { contentDescription = errorA11y },
                )
            }
        }
        when (snap.phase) {
            WorkoutPhase.IDLE, WorkoutPhase.PREP, WorkoutPhase.RECOVERING -> {
                item { PrepPhase(snap, onStart = { scope.launch { runtime.start() } }, onSelectPlan = { id -> scope.launch { runtime.selectPlan(id) } }) }
            }
            WorkoutPhase.ACTIVE, WorkoutPhase.WARMUP, WorkoutPhase.SUBSTITUTING -> {
                item {
                    ActivePhase(
                        snap = snap,
                        onLog = { input -> scope.launch { runtime.logSet(input) } },
                        onPause = { scope.launch { runtime.pause() } },
                        onSkip = { scope.launch { runtime.skipExercise() } },
                        onFinish = { scope.launch { runtime.finish() } },
                    )
                }
            }
            WorkoutPhase.REST -> {
                item {
                    RestPhase(
                        snap = snap,
                        onSkip = { scope.launch { runtime.skipRest() } },
                        onExtend = { extra -> scope.launch { runtime.extendRest(extra) } },
                        onPause = { scope.launch { runtime.pause() } },
                    )
                }
            }
            WorkoutPhase.PAUSED, WorkoutPhase.INTERRUPTED -> {
                item {
                    EosPremiumCard {
                        Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Md)) {
                            EliteSysLabel(text = if (snap.phase == WorkoutPhase.INTERRUPTED) stringResource(R.string.athlete_workout_interrupted) else stringResource(R.string.athlete_workout_paused))
                            EliteButton(
                                label = stringResource(R.string.athlete_workout_resume),
                                onClick = { scope.launch { runtime.resume() } },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .heightIn(min = Accessibility.PREFERRED_TOUCH_TARGET_DP.dp)
                                    .testTag("workout_resume"),
                                contentDescription = stringResource(R.string.athlete_workout_resume_a11y),
                            )
                            EliteButton(
                                label = stringResource(R.string.athlete_workout_finish_workout),
                                onClick = { scope.launch { runtime.finish() } },
                                variant = EliteButtonVariant.Secondary,
                                modifier = Modifier.fillMaxWidth().testTag("workout_finish"),
                            )
                        }
                    }
                }
            }
            WorkoutPhase.COMPLETING,
            WorkoutPhase.COMPLETED,
            WorkoutPhase.SYNC_PENDING,
            WorkoutPhase.SYNCED,
            -> {
                item(key = "complete") {
                    CompletionPhase(
                        snap = snap,
                        onSync = { scope.launch { runtime.trySync() } },
                        onNew = { scope.launch { runtime.startNew() } },
                    )
                }
            }
            WorkoutPhase.FAILED -> {
                item {
                    EliteButton(
                        label = stringResource(R.string.athlete_workout_start_new),
                        onClick = { scope.launch { runtime.startNew() } },
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }
        }
    }
}

@Composable
private fun WorkoutHeroSection(
    snap: GuidedSessionSnapshot,
    syncLabel: String,
    onPrimaryAction: (() -> Unit)?,
) {
    val guidedTitle = stringResource(R.string.athlete_workout_guided)
    EosPremiumCard(modifier = Modifier.testTag("workout_command_hero")) {
        Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Md)) {
            EliteZenithHeader(
                sysLabel = stringResource(R.string.athlete_workout_hero),
                title = GuidedPlanCopy.name(snap.plan.workoutId, snap.plan.name).ifBlank { guidedTitle },
                subtitle = workoutPhaseSubtitle(snap),
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
            ) {
                HexStatus(stringResource(R.string.athlete_workout_phase, stringResource(workoutPhaseRes(snap.phase))))
                HexStatus(syncLabel)
            }
            Text(
                text = stringResource(R.string.athlete_workout_summary, snap.plan.estimatedDurationMin, snap.plan.exercises.size),
                style = MaterialTheme.typography.bodyLarge,
            )
            snap.currentSlot?.let { slot ->
                Text(
                    text = stringResource(R.string.athlete_workout_current_block, GuidedPlanCopy.step(slot.exercise.name), slot.setNumber),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            if (onPrimaryAction != null) {
                EliteButton(
                    label = if (snap.phase == WorkoutPhase.PAUSED) stringResource(R.string.athlete_workout_resume_a11y) else stringResource(R.string.athlete_workout_start_workout),
                    onClick = onPrimaryAction,
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = Accessibility.PREFERRED_TOUCH_TARGET_DP.dp)
                        .testTag(
                            if (snap.phase == WorkoutPhase.PAUSED) "workout_hero_resume"
                            else "workout_hero_start",
                        ),
                    contentDescription = if (snap.phase == WorkoutPhase.PAUSED) {
                        stringResource(R.string.athlete_workout_resume_hero_a11y)
                    } else {
                        stringResource(R.string.athlete_workout_start_hero_a11y)
                    },
                )
            }
        }
    }
}

@Composable
private fun SyncChip(status: SyncUiStatus) {
    val label = syncLabel(status)
    val zone = when (status) {
        SyncUiStatus.SYNCED -> 2
        SyncUiStatus.SYNCING -> 3
        SyncUiStatus.SYNC_ERROR -> 5
        SyncUiStatus.LOCAL -> 1
    }
    val syncA11y = stringResource(R.string.athlete_workout_sync_a11y, label)
    // Status only (not an action): rendered as a non-clickable tag so TalkBack does not announce a button.
    com.fitconnect.android.designui.components.EliteTag(
        text = label,
        modifier = Modifier
            .testTag("workout_sync_status")
            .semantics { contentDescription = syncA11y },
    )
}

@Composable
private fun syncLabel(status: SyncUiStatus): String = when (status) {
    SyncUiStatus.LOCAL -> stringResource(R.string.athlete_workout_sync_local)
    SyncUiStatus.SYNCING -> stringResource(R.string.athlete_workout_sync_syncing)
    SyncUiStatus.SYNCED -> stringResource(R.string.athlete_workout_sync_synced)
    SyncUiStatus.SYNC_ERROR -> stringResource(R.string.athlete_workout_sync_error)
}

@Composable
private fun workoutPhaseSubtitle(snap: GuidedSessionSnapshot): String = when (snap.phase) {
    WorkoutPhase.IDLE,
    WorkoutPhase.PREP,
    WorkoutPhase.RECOVERING,
    -> GuidedPlanCatalog.card(snap.plan.workoutId.ifBlank { GuidedPlanCatalog.featuredId }).let {
        GuidedPlanCopy.purpose(it.plan.workoutId, it.purpose)
    }
    WorkoutPhase.ACTIVE, WorkoutPhase.WARMUP, WorkoutPhase.SUBSTITUTING -> stringResource(R.string.athlete_workout_sub_active)
    WorkoutPhase.REST -> stringResource(R.string.athlete_workout_sub_rest)
    WorkoutPhase.PAUSED -> stringResource(R.string.athlete_workout_sub_paused)
    WorkoutPhase.INTERRUPTED -> stringResource(R.string.athlete_workout_sub_interrupted)
    WorkoutPhase.COMPLETING,
    WorkoutPhase.COMPLETED,
    WorkoutPhase.SYNC_PENDING,
    WorkoutPhase.SYNCED,
    -> stringResource(R.string.athlete_workout_sub_complete)
    WorkoutPhase.FAILED -> stringResource(R.string.athlete_workout_sub_failed)
}

@Composable
private fun PrepPhase(
    snap: GuidedSessionSnapshot,
    onStart: () -> Unit,
    onSelectPlan: (String) -> Unit,
) {
    val volt = EliteSurfaceColors.VOLTLINE.toColor()
    val minutes = snap.plan.estimatedDurationMin.coerceAtLeast(1)
    val card = GuidedPlanCatalog.card(snap.plan.workoutId.ifBlank { GuidedPlanCatalog.featuredId })
    val sportRec = remember(snap.plan.workoutId) {
        SportIntelligenceCatalog.recommendToday(
            sportId = SportId.STRENGTH,
            honesty = SessionHonestyBundle(
                readiness = HonestMetric.missing("Readiness not provided on TRAIN prep"),
                heartRateBpm = HonestMetric.notConnected("Heart rate source not connected"),
                caloriesKcal = HonestMetric.missing("Calories not provided"),
            ),
            preferredSessionType = "hypertrophy",
        )
    }
    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(EliteSpace.Md),
    ) {
        TodaySportSessionCard(
            recommendation = sportRec,
            onStart = onStart,
        )
        EosFitConnectLockup(markSize = 28.dp, wordmarkSize = 16.sp)
        Text(
            text = stringResource(R.string.athlete_workout_prep_title),
            style = EliteMetricHeroTextStyle.copy(
                fontStyle = FontStyle.Italic,
                fontWeight = FontWeight.Black,
            ),
            color = volt,
        )
        Text(
            text = stringResource(R.string.athlete_workout_prep_headline),
            style = MaterialTheme.typography.labelMedium.copy(letterSpacing = 2.sp),
            color = Color.White.copy(alpha = 0.92f),
        )
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(360.dp)
                .clip(RoundedCornerShape(EliteRadius.Media))
                .border(1.dp, volt.copy(alpha = 0.85f), RoundedCornerShape(EliteRadius.Media))
                .testTag("workout_prep"),
        ) {
            if (EliteLocalImageExists("fc_train_multisport") || EliteLocalImageExists("fc_train_hero")) {
                EosMultiSportHero(
                    imageNames = listOf(
                        "fc_train_multisport",
                        "fc_train_hero",
                        "fc_splash_multisport",
                        "fc_feed_post_1",
                        "fc_feed_post_2",
                    ),
                    contentDescription = stringResource(R.string.athlete_workout_prep_image_a11y),
                    modifier = Modifier.fillMaxSize(),
                    dwellMs = 4800L,
                )
            } else {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(EliteSurfaceColors.FLOOR.toColor()),
                )
            }
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            listOf(
                                Color.Transparent,
                                Color.Black.copy(alpha = 0.25f),
                                Color.Black.copy(alpha = 0.85f),
                            ),
                        ),
                    ),
            )
            Column(
                modifier = Modifier
                    .align(Alignment.TopStart)
                    .padding(EliteSpace.Md),
            ) {
                Row(
                    modifier = Modifier
                        .clip(RoundedCornerShape(999.dp))
                        .background(Color.Black.copy(alpha = 0.55f))
                        .padding(horizontal = 10.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(
                        imageVector = Icons.Outlined.Bolt,
                        contentDescription = null,
                        tint = volt,
                        modifier = Modifier.size(14.dp),
                    )
                    Text(
                        stringResource(R.string.athlete_workout_briefing),
                        style = MaterialTheme.typography.labelSmall,
                        color = volt,
                    )
                }
            }
            Column(
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .padding(EliteSpace.Lg),
                verticalArrangement = Arrangement.spacedBy(EliteSpace.Xs),
            ) {
                Text(
                    text = GuidedPlanCopy.name(snap.plan.workoutId, snap.plan.name).ifBlank { GuidedPlanCopy.name(card.plan.workoutId, card.plan.name) },
                    style = MaterialTheme.typography.displaySmall.copy(fontWeight = FontWeight.Black),
                    color = Color.White,
                )
                Box(
                    modifier = Modifier
                        .padding(vertical = EliteSpace.Xs)
                        .width(36.dp)
                        .height(2.dp)
                        .background(volt),
                )
                Text(
                    text = GuidedPlanCopy.purpose(card.plan.workoutId, card.purpose),
                    style = MaterialTheme.typography.bodyLarge,
                    color = Color.White.copy(alpha = 0.9f),
                )
                Spacer(modifier = Modifier.height(EliteSpace.Sm))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    PrepMetric(
                        icon = Icons.Outlined.Schedule,
                        value = stringResource(R.string.athlete_workout_minutes, minutes),
                        label = stringResource(R.string.athlete_workout_duration),
                    )
                    PrepMetric(
                        icon = Icons.Outlined.BarChart,
                        value = GuidedPlanCopy.level(card.plannedIntensity).uppercase(),
                        label = stringResource(R.string.athlete_workout_planned),
                    )
                    PrepMetric(
                        icon = Icons.Outlined.Bolt,
                        value = "${snap.plan.exercises.size}",
                        label = stringResource(R.string.athlete_workout_moves),
                    )
                }
            }
        }
        Text(
            text = stringResource(R.string.athlete_workout_blank_note),
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        EliteButton(
            label = stringResource(R.string.athlete_workout_start_session),
            onClick = onStart,
            leadingIcon = Icons.Outlined.Bolt,
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = Accessibility.PREFERRED_TOUCH_TARGET_DP.dp)
                .testTag("workout_start"),
            contentDescription = stringResource(R.string.athlete_workout_start_guided_a11y),
        )
        EliteSysLabel(text = stringResource(R.string.athlete_workout_catalog))
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .testTag("workout_catalog"),
            verticalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
        ) {
            GuidedPlanCatalog.cards().forEach { item ->
                val itemName = GuidedPlanCopy.name(item.plan.workoutId, item.plan.name)
                EliteButton(
                    label = "$itemName · ${item.plan.estimatedDurationMin} min",
                    onClick = { onSelectPlan(item.plan.workoutId) },
                    variant = if (item.plan.workoutId == snap.plan.workoutId) {
                        EliteButtonVariant.Primary
                    } else {
                        EliteButtonVariant.Secondary
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("workout_plan_${item.plan.workoutId}"),
                    contentDescription = stringResource(R.string.athlete_workout_select_a11y, itemName),
                )
            }
        }
    }
}

@Composable
private fun PrepMetric(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    value: String,
    label: String,
) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = Color.White,
            modifier = Modifier.size(16.dp),
        )
        Text(value, style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold), color = Color.White)
        Text(label, style = MaterialTheme.typography.labelSmall, color = Color.White.copy(alpha = 0.75f))
    }
}

@Composable
private fun ActivePhase(
    snap: GuidedSessionSnapshot,
    onLog: (SetLogInput) -> Unit,
    onPause: () -> Unit,
    onSkip: () -> Unit,
    onFinish: () -> Unit,
) {
    val slot = snap.currentSlot ?: return
    val exercise = slot.exercise
    var reps by remember(slot.slotIndex) {
        mutableStateOf(exercise.targetRepsMax.takeIf { it > 0 }?.toString().orEmpty())
    }
    var load by remember(slot.slotIndex) {
        mutableStateOf(exercise.targetWeightKg?.toString().orEmpty())
    }
    var timeSec by remember(slot.slotIndex) {
        mutableStateOf(exercise.targetTimeSec?.toString().orEmpty())
    }
    var rpe by remember(slot.slotIndex) { mutableDoubleStateOf(0.0) }
    var rir by remember(slot.slotIndex) { mutableIntStateOf(-1) }
    val timedLeft = snap.timed?.let {
                    MonotonicTimer.timedRemaining(it, SystemWorkoutClock)
    }

    EosPremiumCard(modifier = Modifier.testTag("workout_active")) {
        Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Md)) {
            EliteSysLabel(text = stringResource(R.string.athlete_workout_active_set, slot.setNumber))
            Text(
                text = stringResource(R.string.athlete_workout_logged, snap.sets.size, GuidedPlanCopy.name(snap.plan.workoutId, snap.plan.name)),
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Text(text = GuidedPlanCopy.step(exercise.name), style = EliteMetricHeroTextStyle)
            Text(
                text = when (slot.side) {
                    SetSide.LEFT -> stringResource(R.string.athlete_workout_side_left)
                    SetSide.RIGHT -> stringResource(R.string.athlete_workout_side_right)
                    else -> stringResource(R.string.athlete_workout_side_both)
                },
            )
            if (timedLeft != null) {
                val timerA11y = stringResource(R.string.athlete_workout_exercise_timer_a11y, formatMs(timedLeft))
                Text(
                    text = formatMs(timedLeft),
                    style = EliteMetricHeroTextStyle,
                    color = EliteChartPalette.zone(4),
                    modifier = Modifier.semantics { contentDescription = timerA11y },
                )
            }
            val needsReps = exercise.mode == ExerciseMode.REPS ||
                exercise.mode == ExerciseMode.BODYWEIGHT ||
                exercise.mode == ExerciseMode.WEIGHTED_BODYWEIGHT
            if (needsReps) {
                OutlinedTextField(
                    value = reps,
                    onValueChange = { reps = it.filter { ch -> ch.isDigit() } },
                    label = { Text(stringResource(R.string.athlete_workout_reps)) },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    modifier = Modifier.fillMaxWidth().testTag("workout_reps_input"),
                )
            }
            if (exercise.weighted) {
                OutlinedTextField(
                    value = load,
                    onValueChange = { load = it.filter { ch -> ch.isDigit() || ch == '.' } },
                    label = { Text(stringResource(R.string.athlete_workout_load)) },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.fillMaxWidth().testTag("workout_load_input"),
                )
            }
            if (exercise.mode == ExerciseMode.TIME || exercise.mode == ExerciseMode.DURATION_SPEED) {
                OutlinedTextField(
                    value = timeSec,
                    onValueChange = { timeSec = it.filter { ch -> ch.isDigit() } },
                    label = { Text(stringResource(R.string.athlete_workout_time_sec)) },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    modifier = Modifier.fillMaxWidth().testTag("workout_time_input"),
                )
            }
            Text(text = stringResource(R.string.athlete_workout_rpe), style = MaterialTheme.typography.labelMedium)
            EliteFlowRow {
                (1..10).forEach { value ->
                    EliteChip(
                        label = value.toString(),
                        selected = rpe.toInt() == value,
                        onClick = { rpe = value.toDouble() },
                        modifier = Modifier.testTag("workout_rpe_$value"),
                    )
                }
            }
            Text(text = stringResource(R.string.athlete_workout_rir), style = MaterialTheme.typography.labelMedium)
            EliteFlowRow {
                (0..5).forEach { value ->
                    EliteChip(
                        label = value.toString(),
                        selected = rir == value,
                        onClick = { rir = value },
                        modifier = Modifier.testTag("workout_rir_$value"),
                    )
                }
            }
            snap.nextSlot?.let {
                Text(text = stringResource(R.string.athlete_workout_next, GuidedPlanCopy.step(it.exercise.name)), color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            EliteButton(
                label = stringResource(R.string.athlete_workout_log_set),
                onClick = {
                    onLog(
                        SetLogInput(
                            actualReps = reps.toIntOrNull(),
                            actualTimeSec = timeSec.toIntOrNull()
                                ?: snap.timed?.let { ((it.durationMs - (timedLeft ?: 0)) / 1000).toInt() },
                            loadKg = load.toDoubleOrNull(),
                            rpe = rpe.takeIf { it >= 1.0 },
                            rir = rir.takeIf { it >= 0 },
                            side = slot.side,
                        ),
                    )
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = Accessibility.PREFERRED_TOUCH_TARGET_DP.dp)
                    .testTag("workout_log_set"),
                contentDescription = stringResource(R.string.athlete_workout_log_set),
            )
            Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm), modifier = Modifier.fillMaxWidth()) {
                EliteButton(
                    label = stringResource(R.string.athlete_workout_pause),
                    onClick = onPause,
                    variant = EliteButtonVariant.Secondary,
                    modifier = Modifier.weight(1f).testTag("workout_pause"),
                )
                EliteButton(
                    label = stringResource(R.string.athlete_workout_skip),
                    onClick = onSkip,
                    variant = EliteButtonVariant.Ghost,
                    modifier = Modifier.weight(1f).testTag("workout_skip"),
                )
            }
            EliteButton(
                label = stringResource(R.string.athlete_workout_finish),
                onClick = onFinish,
                variant = EliteButtonVariant.Destructive,
                modifier = Modifier.fillMaxWidth().testTag("workout_finish"),
            )
            if (snap.sets.isNotEmpty()) {
                EliteSysLabel(text = stringResource(R.string.athlete_workout_completed_sets))
                snap.sets.takeLast(5).forEach {
                    Text(text = "${it.exerciseId} · ${it.actualReps ?: it.actualTimeSec}${it.loadKg?.let { kg -> " @ ${kg}kg" } ?: ""}")
                }
            }
        }
    }
}

@Composable
private fun RestPhase(
    snap: GuidedSessionSnapshot,
    onSkip: () -> Unit,
    onExtend: (Int) -> Unit,
    onPause: () -> Unit,
) {
    val remaining = snap.rest?.let {
        MonotonicTimer.restRemaining(it, SystemWorkoutClock)
    } ?: 0L
    EosPremiumCard(modifier = Modifier.testTag("workout_rest")) {
        Column(
            verticalArrangement = Arrangement.spacedBy(EliteSpace.Md),
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.fillMaxWidth(),
        ) {
            EliteSysLabel(text = stringResource(R.string.athlete_workout_rest))
            val restA11y = stringResource(R.string.athlete_workout_rest_timer_a11y, formatMs(remaining))
            Text(
                text = formatMs(remaining),
                style = EliteMetricHeroTextStyle,
                color = EliteChartPalette.zone(1),
                modifier = Modifier.semantics { contentDescription = restA11y },
            )
            snap.currentSlot?.let {
                Text(text = stringResource(R.string.athlete_workout_next_set, GuidedPlanCopy.step(it.exercise.name), it.setNumber))
            }
            Text(
                text = stringResource(R.string.athlete_workout_breathing),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            EliteButton(
                label = stringResource(R.string.athlete_workout_skip_rest),
                onClick = onSkip,
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = Accessibility.PREFERRED_TOUCH_TARGET_DP.dp)
                    .testTag("workout_skip_rest"),
            )
            EliteButton(
                label = stringResource(R.string.athlete_workout_extend_15),
                onClick = { onExtend(15) },
                variant = EliteButtonVariant.Secondary,
                modifier = Modifier.fillMaxWidth().testTag("workout_extend_rest"),
            )
            EliteButton(
                label = stringResource(R.string.athlete_workout_extend_30),
                onClick = { onExtend(30) },
                variant = EliteButtonVariant.Secondary,
                modifier = Modifier.fillMaxWidth().testTag("workout_extend_rest_30"),
            )
            EliteButton(
                label = stringResource(R.string.athlete_workout_pause),
                onClick = onPause,
                variant = EliteButtonVariant.Ghost,
                modifier = Modifier.fillMaxWidth().testTag("workout_pause"),
            )
        }
    }
}

@Composable
private fun CompletionPhase(
    snap: GuidedSessionSnapshot,
    onSync: () -> Unit,
    onNew: () -> Unit,
) {
    val summary = snap.summary()
    EosPremiumCard(modifier = Modifier.testTag("workout_complete")) {
        Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Md)) {
            EliteSysLabel(text = stringResource(R.string.athlete_workout_complete))
            Text(text = formatMs(summary.durationMs), style = EliteMetricHeroTextStyle)
            Text(text = stringResource(R.string.athlete_workout_totals, summary.totalSets, summary.exercisesCompleted))
            Text(text = stringResource(R.string.athlete_workout_volume, "%.1f".format(summary.volumeKg)))
            snap.progressionRationale?.let { raw ->
                val m = parseRationale(raw)
                val text = when (m?.first) {
                    "up" -> stringResource(R.string.athlete_prog_up, m.second[0], m.second[1])
                    "hold" -> stringResource(R.string.athlete_prog_hold)
                    "rep" -> stringResource(R.string.athlete_prog_rep, m.second[0], m.second[1], m.second[2])
                    else -> null
                }
                text?.let { Text(text = it, color = com.fitconnect.android.designui.zenith.ZenithVolt) }
            }
            Text(
                text = snap.xpEarned?.let { xp ->
                    if (snap.xpDuplicatePrevented) {
                        stringResource(R.string.athlete_workout_xp_deduped, xp)
                    } else {
                        stringResource(R.string.athlete_workout_xp, xp)
                    }
                } ?: stringResource(R.string.athlete_workout_xp_offline),
            )
            EliteButton(
                label = stringResource(R.string.athlete_workout_retry_sync),
                onClick = onSync,
                modifier = Modifier.fillMaxWidth().testTag("workout_retry_sync"),
            )
            EliteButton(
                label = stringResource(R.string.athlete_workout_new),
                onClick = onNew,
                variant = EliteButtonVariant.Secondary,
                modifier = Modifier.fillMaxWidth().testTag("workout_new"),
            )
        }
    }
}

private fun formatMs(ms: Long): String {
    val totalSec = (ms / 1000).coerceAtLeast(0)
    val m = totalSec / 60
    val s = totalSec % 60
    return "%d:%02d".format(m, s)
}

/** pt-PT label for the engine phase; never render the raw enum. */
internal fun workoutPhaseRes(p: WorkoutPhase): Int = when (p) {
    WorkoutPhase.IDLE, WorkoutPhase.PREP -> R.string.athlete_wph_prep
    WorkoutPhase.WARMUP -> R.string.athlete_wph_warmup
    WorkoutPhase.ACTIVE, WorkoutPhase.SUBSTITUTING -> R.string.athlete_wph_active
    WorkoutPhase.REST -> R.string.athlete_wph_rest
    WorkoutPhase.PAUSED -> R.string.athlete_wph_paused
    WorkoutPhase.INTERRUPTED -> R.string.athlete_wph_interrupted
    WorkoutPhase.COMPLETING, WorkoutPhase.COMPLETED, WorkoutPhase.SYNC_PENDING, WorkoutPhase.SYNCED -> R.string.athlete_wph_done
    WorkoutPhase.FAILED -> R.string.athlete_wph_failed
    WorkoutPhase.RECOVERING -> R.string.athlete_wph_recovering
}

/** Maps the engine's English rationale to a localized key + args; unknown text is hidden. */
internal fun parseRationale(raw: String): Pair<String, List<String>>? {
    Regex("""hit top of rep range \((\d+)\) — \+([\d.]+)kg""").find(raw)?.let { return "up" to listOf(it.groupValues[1], it.groupValues[2]) }
    if (raw.contains("missed reps")) return "hold" to emptyList()
    Regex("""add rep within range \((\d+)–(\d+)\) at ([\d.]+)kg""").find(raw)?.let { return "rep" to it.groupValues.drop(1) }
    return null
}
