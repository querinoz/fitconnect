package com.fitconnect.android.athlete.ui.activity

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import android.Manifest
import android.content.Intent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.fitconnect.android.athlete.ascend.ActivityAscendBridge
import com.fitconnect.android.athlete.data.LocalAthleteRepository
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.athlete.demo.AthleteContentResolver
import com.fitconnect.android.athlete.demo.AthleteDemoBanner
import com.fitconnect.android.athlete.demo.AthleteDemoCatalog
import com.fitconnect.android.athlete.domain.AthleteDataProvenance
import com.fitconnect.android.athlete.domain.Provenanced
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.components.AthleteScreenScaffold
import com.fitconnect.android.athlete.ui.home.honestReadiness
import com.fitconnect.android.athlete.ui.train.TrainIntelligenceHub
import com.fitconnect.android.athlete.ui.train.ZenithTrainScreen
import com.fitconnect.android.sports.intelligence.SportWireIds
import androidx.compose.foundation.layout.fillMaxSize
import com.fitconnect.android.capture.GpsFeedStatus
import com.fitconnect.android.capture.LiveActivityEngine
import com.fitconnect.android.capture.LiveActivityPhase
import com.fitconnect.android.capture.glance.GlancePrefs
import com.fitconnect.android.capture.service.TrainSessionService
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.design.EliteSurfaceInstrument
import com.fitconnect.android.designui.charts.EliteChartPalette
import com.fitconnect.android.designui.charts.EliteChartZoneStrip
import androidx.compose.foundation.layout.Row
import com.fitconnect.android.designui.components.AscendEnergyCard
import com.fitconnect.android.designui.components.HoldToConfirmButton
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteChip
import com.fitconnect.android.designui.components.EliteFlowRow
import com.fitconnect.android.designui.components.EliteInstrumentRing
import com.fitconnect.android.designui.components.EliteRingHero
import com.fitconnect.android.designui.components.EliteShareCard
import com.fitconnect.android.designui.components.EliteStack
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.designui.components.PerformanceCompleteOverlay
import com.fitconnect.android.designui.maps.EliteMapMode
import com.fitconnect.android.designui.maps.EliteMapPhase
import com.fitconnect.android.designui.maps.EliteMapPhaseLogic
import com.fitconnect.android.designui.maps.FitConnectRouteMap
import com.fitconnect.android.capture.route.GpsQualityResolver
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.neumorphic.EosPremiumWell
import com.fitconnect.android.designui.theme.EliteMetricHeroTextStyle
import com.fitconnect.android.designui.theme.EliteMetricTextStyle
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.i18n.AppLocale
import com.fitconnect.ascend.copy.AscendCopy
import com.fitconnect.ascend.domain.ProcessResult
import com.fitconnect.shared.telemetry.MetricAvailability
import com.fitconnect.shared.telemetry.TelemetryEnvelope
import com.fitconnect.shared.source.DataSourceKind
import com.fitconnect.shared.glance.GlanceSnapshot
import com.fitconnect.shared.workout.WorkoutSport
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.launch
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
import androidx.compose.ui.platform.LocalResources
import com.fitconnect.android.capture.route.GpsQualityUi

@Composable
fun ActivityScreen(
    onOpenRouteDetail: (activityId: String) -> Unit = {},
    onOpenNutrition: () -> Unit = {},
    onOpenGuided: () -> Unit = {},
    onOpenFight: () -> Unit = {},
    onOpenSportSelector: () -> Unit = {},
    onOpenTrainPlan: () -> Unit = {},
    onOpenRoutes: () -> Unit = {},
    onOpenRecovery: () -> Unit = {},
) {
    val container = LocalAthleteContainer.current
    val engine = container.liveActivity
    val snap by engine.state.collectAsState()
    val wearEnvelope by container.telemetry.wearInbox.lastEnvelope.collectAsState()
    val haptics = LocalHapticFeedback.current
    val scope = rememberCoroutineScope()
    var sport by remember { mutableStateOf(WorkoutSport.RUN) }
    var mapMode by remember { mutableStateOf(EliteMapMode.LIVE) }
    var complete by remember { mutableStateOf<ProcessResult?>(null) }
    var completeDismissed by remember { mutableStateOf(false) }
    var processedSession by remember { mutableStateOf<String?>(null) }
    val locale by container.platform.localeManager.observe().collectAsState(initial = com.fitconnect.android.foundation.i18n.DEFAULT_APP_LOCALE)
    val context = LocalContext.current
    val resources = LocalResources.current
    var hubReadiness by remember { mutableStateOf<Provenanced<Int>?>(null) }

    LaunchedEffect(Unit) {
        val uid = container.platform.sessionStore.canonicalAthleteId()
        val home = container.athleteRepository.home()
        if (home is AppResult.Ok) {
            hubReadiness = AthleteContentResolver.todayReadiness(
                athleteId = uid,
                home = home.value,
                telemetry = container.telemetry.athleteFacade,
            )?.readinessPercent
        }
    }

    val outdoor = container.outdoorCapture
    val outdoorState by outdoor.state.collectAsState()
    var pendingOutdoorStart by remember { mutableStateOf(false) }
    var followEnabled by remember { mutableStateOf(true) }
    var startError by remember { mutableStateOf<String?>(null) }
    val roomRoute by remember(outdoorState.activityId) {
        if (outdoorState.activityId.isBlank()) {
            flowOf(emptyList())
        } else {
            container.routeRepository.observeAcceptedRoute(outdoorState.activityId)
        }
    }.collectAsState(initial = emptyList())
    // Map consumes Room (canonical). Engine route is only a live hint before Room emits.
    val mapPoints = if (roomRoute.isNotEmpty()) roomRoute else snap.route
    LaunchedEffect(snap.phase, snap.elapsedMs, snap.sessionId, snap.hrBpm, sport) {
        val live = snap.phase == LiveActivityPhase.RUNNING ||
            snap.phase == LiveActivityPhase.PAUSED ||
            snap.phase == LiveActivityPhase.COUNTDOWN ||
            snap.phase == LiveActivityPhase.RESUMING ||
            snap.phase == LiveActivityPhase.READY
        val hrLabel = if (snap.sourceKind == DataSourceKind.REAL_SENSOR && snap.hrBpm != null) {
            "${snap.hrBpm} bpm"
        } else {
            resources.getString(R.string.athlete_activity_hr_unavailable)
        }
        GlancePrefs.save(
            context,
            GlanceSnapshot(
                sessionId = snap.sessionId,
                kind = "train",
                phase = snap.phase.name,
                title = sport.wireKey,
                remainingSec = (snap.elapsedMs / 1000L).toInt(),
                heartRateLabel = hrLabel,
                sport = sport.wireKey,
                deepLink = "fitconnect://app/train",
            ),
        )
        if (!sport.outdoorGps && live) {
            TrainSessionService.start(
                context,
                snap.phase.name,
                LiveActivityEngine.formatElapsed(snap.elapsedMs),
                sport.wireKey,
            )
        } else if (!sport.outdoorGps) {
            TrainSessionService.stop(context)
        }
    }
    val qualityLabel = gpsQualityLabel(
        GpsQualityResolver.resolve(
            phase = outdoorState.phase,
            acceptedPoints = outdoorState.acceptedPoints.coerceAtLeast(mapPoints.size),
            lastVerdict = outdoorState.lastVerdict,
        ),
    )
    val locationPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission(),
    ) { granted ->
        if (granted && pendingOutdoorStart) {
            pendingOutdoorStart = false
            scope.launch {
                when (outdoor.prepare(sport.wireKey)) {
                    is AppResult.Ok -> {
                        startError = null
                        outdoor.beginCountdownAndTrack()
                        container.telemetry.wearWorkout.startWorkout(sport.wireKey)
                    }
                    is AppResult.Err -> {
                        startError = resources.getString(R.string.athlete_activity_start_failed)
                    }
                }
            }
        } else {
            pendingOutdoorStart = false
            engine.ingestFixUnavailable(GpsFeedStatus.PERMISSION_DENIED)
        }
    }

    LaunchedEffect(Unit) {
        outdoor.recoverIfNeeded()
    }

    LaunchedEffect(wearEnvelope) {
        wearEnvelope?.let { container.liveCoordinator.onRemoteEnvelope(it) }
    }

    LaunchedEffect(snap.phase) {
        when (snap.phase) {
            LiveActivityPhase.COUNTDOWN -> {
                while (engine.state.value.phase == LiveActivityPhase.COUNTDOWN) {
                    delay(1_000)
                    engine.tickCountdown()
                }
            }
            LiveActivityPhase.RUNNING -> {
                while (engine.state.value.phase == LiveActivityPhase.RUNNING) {
                    delay(1_000)
                    engine.tick()
                }
            }
            else -> Unit
        }
    }

    LaunchedEffect(snap.phase, snap.sessionId) {
        if (snap.phase == LiveActivityPhase.ENDED &&
            snap.sessionId.isNotBlank() &&
            processedSession != snap.sessionId
        ) {
            processedSession = snap.sessionId
            completeDismissed = false
            val result = container.ascend.process(ActivityAscendBridge.workoutEvent(snap))
            complete = result
            if (result.snapshot.prefs.hapticsEnabled && result.awardedXp > 0) {
                haptics.performHapticFeedback(HapticFeedbackType.LongPress)
            }
        }
    }

    val vertices = mapPoints
    val sessionWaiting = snap.phase != LiveActivityPhase.IDLE &&
        snap.phase != LiveActivityPhase.ENDED &&
        vertices.size < 2
    var waitMs by remember { mutableLongStateOf(0L) }
    LaunchedEffect(sessionWaiting, snap.sessionId) {
        waitMs = 0L
        if (!sessionWaiting) return@LaunchedEffect
        while (waitMs < EliteSurfaceInstrument.LOAD_TIMEOUT_MS &&
            mapPoints.size < 2
        ) {
            delay(250)
            waitMs += 250
        }
    }
    val mapPhase = EliteMapPhaseLogic.resolve(
        pointCount = vertices.size,
        sessionWaitingForTrace = sessionWaiting,
        permissionDenied = snap.gps == GpsFeedStatus.PERMISSION_DENIED,
        elapsedMs = waitMs,
        gpsUnavailable = snap.gps == GpsFeedStatus.UNAVAILABLE,
    )
    val mapFailureKind = EliteMapPhaseLogic.failureKind(
        pointCount = vertices.size,
        sessionWaitingForTrace = sessionWaiting,
        permissionDenied = snap.gps == GpsFeedStatus.PERMISSION_DENIED,
        elapsedMs = waitMs,
        gpsUnavailable = snap.gps == GpsFeedStatus.UNAVAILABLE,
    )
    val liveSession = snap.phase != LiveActivityPhase.IDLE
    val startFree: () -> Unit = startFree@{
        if (!container.liveCoordinator.claimLocalStart(sport.wireKey)) return@startFree
        haptics.performHapticFeedback(HapticFeedbackType.LongPress)
        if (sport.outdoorGps) {
            if (!outdoor.hasLocationPermission()) {
                pendingOutdoorStart = true
                locationPermissionLauncher.launch(Manifest.permission.ACCESS_FINE_LOCATION)
            } else {
                scope.launch {
                    when (outdoor.prepare(sport.wireKey)) {
                        is AppResult.Ok -> {
                            startError = null
                            outdoor.beginCountdownAndTrack()
                            container.telemetry.wearWorkout.startWorkout(sport.wireKey)
                        }
                        is AppResult.Err -> {
                            startError = resources.getString(R.string.athlete_activity_start_failed)
                        }
                    }
                }
            }
        } else {
            startError = null
            engine.allowSimulatedGps = true
            engine.arm(sport.wireKey)
            engine.beginCountdown()
            scope.launch { container.telemetry.wearWorkout.startWorkout(sport.wireKey) }
        }
    }
    val idleTrain = snap.phase == LiveActivityPhase.IDLE &&
        outdoorState.phase == com.fitconnect.android.capture.runtime.OutdoorTrackingPhase.IDLE
    val trainUi = remember(snap.sourceLabel) { AthleteContentResolver.trainSurface(snap.sourceLabel) }

    if (idleTrain) {
        // Canva 01 TRAIN: the idle Train tab is the Zenith training screen; live tracking keeps the cockpit below.
        Box(modifier = Modifier.fillMaxSize().testTag("athlete_activity")) {
            ZenithTrainScreen(
                readinessProvenanced = hubReadiness,
                startError = startError,
                onStartFreeSession = startFree,
                onStartGuided = onOpenGuided,
                onOpenFight = onOpenFight,
                onOpenSportSelector = onOpenSportSelector,
                onOpenTrainPlan = onOpenTrainPlan,
                onOpenRoutes = onOpenRoutes,
                onOpenRecovery = onOpenRecovery,
                onSportResolved = { id ->
                    val ws = WorkoutSport.fromKey(SportWireIds.toWire(id))
                    if (ws != WorkoutSport.CUSTOM) sport = ws
                },
            )
        }
        return
    }

    AthleteScreenScaffold(
        title = stringResource(R.string.athlete_activity_title),
        subtitle = stringResource(R.string.athlete_activity_subtitle, humanSourceLabel(trainUi.sourceLabel)),
        overline = stringResource(R.string.athlete_activity_overline),
        testTag = "athlete_activity",
        floatingAlignment = Alignment.BottomCenter,
        floating = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("outdoor_controls"),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
            ) {
                if (outdoorState.phase != com.fitconnect.android.capture.runtime.OutdoorTrackingPhase.IDLE) {
                    val statusLine =
                        stringResource(
                            R.string.athlete_activity_outdoor_status,
                            outdoorPhaseLabel(outdoorState.phase),
                            outdoorState.acceptedPoints,
                        )
                    Column(modifier = Modifier.testTag("outdoor_status")) {
                        Text(
                            statusLine,
                            style = MaterialTheme.typography.labelMedium,
                            modifier = Modifier
                                .testTag("activity_outdoor_phase")
                                .semantics { contentDescription = statusLine },
                        )
                        // Test hook only (raw enum for instrumented tests); zero size, never shown.
                        Text(
                            outdoorState.phase.name,
                            style = MaterialTheme.typography.labelSmall,
                            modifier = Modifier
                                .size(0.dp)
                                .testTag("outdoor_phase_value")
                                .semantics { contentDescription = outdoorState.phase.name },
                        )
                        Text(
                            outdoorState.acceptedPoints.toString(),
                            style = MaterialTheme.typography.labelSmall,
                            modifier = Modifier
                                .size(0.dp)
                                .testTag("outdoor_accepted_points")
                                .semantics {
                                    contentDescription = outdoorState.acceptedPoints.toString()
                                },
                        )
                        Text(
                            stringResource(R.string.athlete_activity_dist, "%.0f".format(snap.distanceM)),
                            style = MaterialTheme.typography.labelSmall,
                            modifier = Modifier.testTag("route_distance"),
                        )
                        Text(
                            stringResource(R.string.athlete_activity_sync, outdoorPhaseLabel(outdoorState.phase)),
                            style = MaterialTheme.typography.labelSmall,
                            modifier = Modifier.testTag("route_sync"),
                        )
                    }
                }
                if (outdoorState.error == "permission_denied") {
                    Text(
                        stringResource(R.string.athlete_activity_location_required),
                        style = MaterialTheme.typography.bodyMedium,
                        modifier = Modifier.testTag("activity_gps_permission_rationale"),
                    )
                }
                EliteFlowRow {
                    when (snap.phase) {
                        LiveActivityPhase.IDLE, LiveActivityPhase.ENDED -> {
                            startError?.let { err ->
                                Text(
                                    err,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.error,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .testTag("activity_start_error"),
                                )
                            }
                            Box(modifier = Modifier.testTag("outdoor_start")) {
                                EliteButton(
                                    label = stringResource(R.string.athlete_activity_start),
                                    onClick = startFree,
                                    modifier = Modifier.testTag("activity_start"),
                                )
                            }
                            if (snap.phase == LiveActivityPhase.ENDED) {
                                EliteButton(
                                    label = stringResource(R.string.athlete_activity_discard),
                                    variant = EliteButtonVariant.Ghost,
                                    onClick = engine::discard,
                                    modifier = Modifier.testTag("activity_discard"),
                                )
                            }
                        }
                        LiveActivityPhase.READY, LiveActivityPhase.COUNTDOWN -> {
                            EliteButton(
                                label = stringResource(R.string.athlete_activity_skip_countdown),
                                onClick = {
                                    if (container.liveCoordinator.claimLocalStart(sport.wireKey)) {
                                        engine.start(sport.wireKey)
                                    }
                                },
                            )
                        }
                        LiveActivityPhase.RUNNING, LiveActivityPhase.RESUMING -> {
                            Box(modifier = Modifier.testTag("outdoor_pause")) {
                                EliteButton(
                                    label = stringResource(R.string.athlete_activity_pause),
                                    variant = EliteButtonVariant.Secondary,
                                    onClick = {
                                        if (sport.outdoorGps) outdoor.pause() else engine.pause()
                                        scope.launch { container.telemetry.wearWorkout.pauseWorkout() }
                                    },
                                    modifier = Modifier.testTag("activity_pause"),
                                )
                            }
                            EliteButton(
                                label = stringResource(R.string.athlete_activity_lap),
                                variant = EliteButtonVariant.Ghost,
                                onClick = engine::addLap,
                            )
                            Box(modifier = Modifier.testTag("outdoor_finish")) {
                                HoldToConfirmButton(
                                    label = stringResource(R.string.athlete_activity_finish),
                                    onConfirmed = {
                                        haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                                        scope.launch {
                                            if (sport.outdoorGps) {
                                                outdoor.finish()
                                                val id = outdoor.state.value.activityId
                                                // Skip route-detail under E2E canvas hook — Nav destroy races ActivityScenario.
                                                if (id.isNotBlank() &&
                                                    !com.fitconnect.android.designui.maps.MapRenderHooks.forceCanvasFallback
                                                ) {
                                                    onOpenRouteDetail(id)
                                                }
                                            } else {
                                                engine.end()
                                            }
                                            container.telemetry.wearWorkout.endWorkout()
                                        }
                                    },
                                    modifier = Modifier.testTag("activity_finish"),
                                )
                            }
                        }
                        LiveActivityPhase.PAUSED -> {
                            Box(modifier = Modifier.testTag("outdoor_resume")) {
                                EliteButton(
                                    label = stringResource(R.string.athlete_activity_resume),
                                    onClick = {
                                        if (sport.outdoorGps) outdoor.resume() else engine.resume()
                                        scope.launch { container.telemetry.wearWorkout.resumeWorkout() }
                                    },
                                    modifier = Modifier.testTag("activity_resume"),
                                )
                            }
                            Box(modifier = Modifier.testTag("outdoor_finish")) {
                                HoldToConfirmButton(
                                    label = stringResource(R.string.athlete_activity_finish),
                                    onConfirmed = {
                                        haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                                        scope.launch {
                                            if (sport.outdoorGps) {
                                                outdoor.finish()
                                                val id = outdoor.state.value.activityId
                                                // Skip route-detail under E2E canvas hook — Nav destroy races ActivityScenario.
                                                if (id.isNotBlank() &&
                                                    !com.fitconnect.android.designui.maps.MapRenderHooks.forceCanvasFallback
                                                ) {
                                                    onOpenRouteDetail(id)
                                                }
                                            } else {
                                                engine.end()
                                            }
                                            container.telemetry.wearWorkout.endWorkout()
                                        }
                                    },
                                    modifier = Modifier.testTag("activity_finish"),
                                )
                            }
                        }
                        LiveActivityPhase.FINISHING -> {
                            Text(stringResource(R.string.athlete_activity_finishing), style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                }
            }
        },
    ) {
        item {
            AthleteDemoBanner(
                visible = !container.platform.config.visualQaChromeDiet && trainUi.isDemoCapture,
                modifier = Modifier.testTag("activity_demo_banner"),
            )
        }
        if (snap.phase == LiveActivityPhase.IDLE) {
            item {
                TrainIntelligenceHub(
                    readinessProvenanced = hubReadiness,
                    onStartFreeSession = { /* free-session Start controls remain below */ },
                    onStartGuided = onOpenGuided,
                    onOpenFight = onOpenFight,
                    onOpenNutrition = onOpenNutrition,
                    onOpenSportSelector = onOpenSportSelector,
                    onOpenTrainPlan = onOpenTrainPlan,
                    onOpenRoutes = onOpenRoutes,
                )
            }
        }
        item {
            EosPremiumCard(modifier = Modifier.fillMaxWidth()) {
                EliteStack {
                    EliteSysLabel(
                        when (mapPhase) {
                            EliteMapPhase.Success -> stringResource(R.string.athlete_activity_route_mode, mapModeLabel(mapMode))
                            EliteMapPhase.Loading -> stringResource(R.string.athlete_activity_route_waiting)
                            EliteMapPhase.Error -> stringResource(R.string.athlete_activity_route_error)
                            EliteMapPhase.Empty -> stringResource(R.string.athlete_activity_route_empty)
                        },
                    )
                    if (liveSession) {
                        EliteInstrumentRing(
                            progress = when (snap.phase) {
                                LiveActivityPhase.ENDED -> 1f
                                else -> (snap.elapsedMs / 3_600_000f).coerceIn(0.04f, 1f)
                            },
                            diameter = EliteRingHero,
                            contentDescription = when (snap.phase) {
                                LiveActivityPhase.ENDED -> stringResource(R.string.athlete_activity_session_complete)
                                else -> stringResource(R.string.athlete_activity_elapsed, LiveActivityEngine.formatElapsed(snap.elapsedMs))
                            },
                            trackColor = EliteChartPalette.Hero,
                            modifier = Modifier.testTag("activity_instrument_ring"),
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                if (snap.phase == LiveActivityPhase.ENDED) {
                                    Icon(
                                        imageVector = Icons.Filled.Check,
                                        contentDescription = null,
                                        tint = EliteChartPalette.Success,
                                        modifier = Modifier,
                                    )
                                    EliteSysLabel(stringResource(R.string.athlete_activity_complete))
                                } else {
                                    EliteSysLabel(workoutSportLabel(snap.sport).uppercase())
                                    Text(
                                        if (snap.phase == LiveActivityPhase.COUNTDOWN) {
                                            "${snap.countdownRemainingSec}"
                                        } else {
                                            LiveActivityEngine.formatElapsed(snap.elapsedMs)
                                        },
                                        style = EliteMetricHeroTextStyle,
                                        color = EliteChartPalette.Hero,
                                        modifier = Modifier.testTag("activity_timer"),
                                    )
                                }
                            }
                        }
                    }
                    if (mapPhase != EliteMapPhase.Empty) {
                        EliteFlowRow {
                            EliteMapMode.entries.forEach { mode ->
                                EliteChip(label = mapModeLabel(mode), selected = mapMode == mode, onClick = { mapMode = mode })
                            }
                        }
                    }
                    EosPremiumWell(modifier = Modifier.fillMaxWidth()) {
                        Box(modifier = Modifier.testTag("route_map")) {
                            FitConnectRouteMap(
                                points = mapPoints,
                                mode = mapMode,
                                phase = mapPhase,
                                failureKind = mapFailureKind,
                                completed = snap.phase == LiveActivityPhase.ENDED,
                                followEnabled = followEnabled,
                                qualityLabel = qualityLabel,
                                distanceM = snap.distanceM.takeIf { it > 0.0 },
                                durationMs = snap.elapsedMs.takeIf { it > 0L },
                                avgSpeedMps = snap.speedMps,
                                onFollowChange = { followEnabled = it },
                                onRetry = if (mapPhase == EliteMapPhase.Empty) {
                                    {
                                        if (container.liveCoordinator.claimLocalStart(sport.wireKey)) {
                                            haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                                            engine.arm(sport.wireKey)
                                            engine.beginCountdown()
                                            scope.launch { container.telemetry.wearWorkout.startWorkout(sport.wireKey) }
                                        }
                                    }
                                } else {
                                    { waitMs = 0L }
                                },
                            )
                        }
                    }
                }
            }
        }
        item {
            TrainLiveMonitorCard(
                phase = snap.phase,
                sport = snap.sport,
                sourceLabel = snap.sourceLabel,
                sessionState = snap.sessionState.name,
                sessionId = snap.sessionId,
                liveSession = liveSession,
                phaseCopy = phaseCopy(snap.phase, snap.sessionState.name),
                gpsCopy = gpsCopy(snap.gps),
                hrLine = stringResource(R.string.athlete_activity_hr_line, snap.hrBpm?.toString() ?: stringResource(R.string.athlete_train_no_data), snap.sourceKind.name),
            )
        }
        if (snap.phase == LiveActivityPhase.IDLE || snap.phase == LiveActivityPhase.ENDED) {
            item {
                EliteFlowRow {
                    WorkoutSport.entries.forEach { option ->
                        EliteChip(
                            label = workoutSportLabel(option.wireKey),
                            selected = sport == option,
                            onClick = { sport = option },
                        )
                    }
                }
            }
        }
        if (liveSession) {
            item {
                TrainTelemetryPanel(
                    keys = listOf("DISTANCE", "PACE", "HR", "ZONE", "ENERGY", "ELEV +", "BEST", "LOAD", "GPS"),
                    cells = listOf(
                        stringResource(R.string.athlete_activity_cell_distance) to "%.2f km".format(snap.distanceM / 1000.0),
                        stringResource(R.string.athlete_activity_cell_pace) to LiveActivityEngine.formatPace(snap.paceSecPerKm),
                        stringResource(R.string.athlete_activity_cell_hr) to (snap.hrBpm?.let { "$it" } ?: stringResource(R.string.athlete_train_no_data)),
                        stringResource(R.string.athlete_activity_cell_zone) to (snap.zone?.let { "Z$it" } ?: "—"),
                        stringResource(R.string.athlete_activity_cell_energy) to "${snap.caloriesKcal} kcal",
                        stringResource(R.string.athlete_activity_cell_elev) to "+${snap.elevationGainM.toInt()} m",
                        stringResource(R.string.athlete_activity_cell_best) to LiveActivityEngine.formatPace(snap.bestPaceSecPerKm),
                        stringResource(R.string.athlete_activity_cell_load) to snap.sessionState.name,
                        stringResource(R.string.athlete_activity_cell_gps) to when (snap.gps) {
                            GpsFeedStatus.LIVE -> stringResource(R.string.athlete_activity_gps_live)
                            GpsFeedStatus.EMULATOR_INJECTED -> stringResource(R.string.athlete_activity_gps_emulator)
                            GpsFeedStatus.PERMISSION_DENIED -> stringResource(R.string.athlete_activity_gps_denied)
                            GpsFeedStatus.UNAVAILABLE -> stringResource(R.string.athlete_activity_gps_waiting)
                            GpsFeedStatus.SIMULATED -> stringResource(R.string.athlete_activity_gps_demo)
                        },
                    ),
                )
            }
        }
        if (snap.phase == LiveActivityPhase.ENDED) {
            val result = complete
            if (result != null && !completeDismissed) {
                item {
                    val lang = locale.bcp47
                    val why = result.explanations.firstOrNull()?.let { AscendCopy.t(lang, it.reasonKey) }
                        ?: stringResource(R.string.athlete_activity_profile_evolved)
                    val achievement = result.newAchievementIds.firstOrNull()?.let { id ->
                        result.snapshot.achievements.firstOrNull { it.definition.id == id }
                            ?.let { AscendCopy.t(lang, it.definition.nameKey) }
                    }
                    PerformanceCompleteOverlay(
                        distanceLabel = "%.2f KM".format(snap.distanceM / 1000.0),
                        xpLabel = "+${result.awardedXp} XP",
                        why = stringResource(R.string.athlete_activity_why, why),
                        result = stringResource(
                            R.string.athlete_activity_result,
                            result.snapshot.level.level,
                            AscendCopy.t(lang, result.snapshot.level.rank.nameKey),
                        ),
                        next = result.snapshot.level.nextUnlock?.let { stringResource(R.string.athlete_activity_next, AscendCopy.t(lang, it.nameKey)) }
                            ?: stringResource(R.string.athlete_activity_next_default),
                        energyLabel = result.snapshot.energy?.let {
                            "${it.kcal} kcal · ${AscendCopy.t(lang, it.equivalentKey, mapOf("n" to it.equivalentAmount.toString()))}"
                        },
                        achievement = achievement,
                        record = result.newRecordKinds.firstOrNull()?.name,
                        levelFrom = if (result.leveledUp) result.previousLevel.toString() else null,
                        levelTo = if (result.leveledUp) result.snapshot.level.level.toString() else null,
                        unlock = result.snapshot.level.nextUnlock?.let { AscendCopy.t(lang, it.nameKey) },
                        onContinue = { completeDismissed = true },
                    )
                }
            }
            item {
                EosPremiumCard(modifier = Modifier.fillMaxWidth()) {
                    EliteStack {
                        EliteSysLabel(stringResource(R.string.athlete_activity_trace))
                        Slider(
                            value = snap.replayFraction,
                            onValueChange = engine::setReplayFraction,
                            modifier = Modifier.testTag("activity_replay_scrub"),
                        )
                        val cursorPt = snap.replayCursor
                        val unavailableLabel = stringResource(R.string.athlete_activity_unavailable)
                        val shareSportLabel = workoutSportLabel(snap.sport)
                        Text(
                            stringResource(
                                R.string.athlete_activity_replay_cursor,
                                "%.0f".format(snap.replayFraction * 100),
                                cursorPt?.altitudeM?.toInt()?.toString() ?: "—",
                                (cursorPt?.heartRateBpm ?: snap.hrBpm)?.toString() ?: stringResource(R.string.athlete_train_no_data),
                            ),
                            style = MaterialTheme.typography.bodySmall,
                        )
                        EliteShareCard(
                            sport = snap.sport,
                            distanceKm = "%.2f km".format(snap.distanceM / 1000.0),
                            elapsed = LiveActivityEngine.formatElapsed(snap.elapsedMs),
                            pace = LiveActivityEngine.formatPace(snap.paceSecPerKm),
                            hr = snap.avgHrBpm?.let { "$it bpm" } ?: unavailableLabel,
                            score = snap.performanceScore?.toString() ?: "—",
                            points = vertices.map {
                                com.fitconnect.android.designui.maps.EliteRouteVertex(
                                    it.latitude,
                                    it.longitude,
                                    snap.paceSecPerKm,
                                    it.heartRateBpm,
                                    it.altitudeM,
                                )
                            },
                            onShare = {
                                val summary = resources.getString(
                                    R.string.athlete_activity_share_summary,
                                    shareSportLabel,
                                    "%.2f km".format(snap.distanceM / 1000.0),
                                    LiveActivityEngine.formatElapsed(snap.elapsedMs),
                                    LiveActivityEngine.formatPace(snap.paceSecPerKm),
                                    snap.avgHrBpm?.let { "$it bpm" } ?: unavailableLabel,
                                )
                                val intent = Intent(Intent.ACTION_SEND).apply {
                                    type = "text/plain"
                                    putExtra(Intent.EXTRA_TEXT, summary)
                                }
                                context.startActivity(Intent.createChooser(intent, resources.getString(R.string.athlete_activity_share_title)))
                            },
                        )
                        EliteChartZoneStrip(secondsInZone = snap.timeInZoneSec)
                        Text(
                            stringResource(R.string.athlete_activity_ai_insight),
                            style = MaterialTheme.typography.bodySmall,
                        )
                        complete?.snapshot?.energy?.let { energy ->
                            AscendEnergyCard(
                                kcalLabel = "${energy.kcal} kcal",
                                equivalent = AscendCopy.t(
                                    locale.bcp47,
                                    energy.equivalentKey,
                                    mapOf("n" to energy.equivalentAmount.toString()),
                                ),
                                disclaimer = AscendCopy.t(locale.bcp47, energy.disclaimerKey),
                            )
                        }
                        complete?.snapshot?.conversions?.forEach { conv ->
                            Text(
                                "${AscendCopy.t(locale.bcp47, conv.headlineKey)} · ${if (conv.demoLabeled) stringResource(R.string.athlete_source_demo) else ""}",
                                style = MaterialTheme.typography.bodySmall,
                            )
                        }
                        complete?.snapshot?.segments?.forEach { seg ->
                            Text(
                                "${AscendCopy.t(locale.bcp47, seg.nameKey)} · ${seg.distanceKm} km · ${stringResource(R.string.athlete_source_demo)}",
                                style = MaterialTheme.typography.bodySmall,
                                modifier = Modifier.testTag("ascend_segment_demo"),
                            )
                        }
                    }
                }
            }
        }
        item { WatchFeedCard(wearEnvelope) }
        item {
            EosPremiumCard(modifier = Modifier.fillMaxWidth()) {
                EliteStack(spacing = EliteSpace.Md) {
                    EliteSysLabel(stringResource(R.string.athlete_activity_production))
                    Text(
                        stringResource(R.string.athlete_activity_production_body),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}

@Composable
private fun WatchFeedCard(envelope: TelemetryEnvelope?) {
    EosPremiumCard(modifier = Modifier.fillMaxWidth().testTag("watch_feed")) {
        EliteStack(spacing = EliteSpace.Md) {
            EliteSysLabel(stringResource(R.string.athlete_activity_watch_feed))
            if (envelope == null) {
                Text(
                    stringResource(R.string.athlete_activity_watch_none),
                    style = MaterialTheme.typography.bodyMedium,
                )
            } else {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(EliteSpace.Xs),
                ) {
                    com.fitconnect.android.designui.neumorphic.EosGlassBadge(text = envelope.source.name)
                }
                Text(stringResource(R.string.athlete_activity_watch_seq, envelope.sequenceNumber.toString(), envelope.schemaVersion.toString(), envelope.sessionId.toString()))
                envelope.samples.forEach { sample ->
                    EosPremiumWell(modifier = Modifier.fillMaxWidth()) {
                        Column {
                            EliteSysLabel(sample.metric)
                            Text(
                                if (sample.availability == MetricAvailability.AVAILABLE && sample.value != null) {
                                    "${sample.value} ${sample.unit}"
                                } else {
                                    sample.availability.name
                                },
                                style = EliteMetricTextStyle,
                                color = if (sample.availability == MetricAvailability.AVAILABLE) {
                                    EliteChartPalette.Secondary
                                } else {
                                    MaterialTheme.colorScheme.onSurfaceVariant
                                },
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun gpsCopy(status: GpsFeedStatus): String = when (status) {
    GpsFeedStatus.SIMULATED -> stringResource(R.string.athlete_activity_gps_simulated_copy)
    GpsFeedStatus.EMULATOR_INJECTED -> stringResource(R.string.athlete_activity_gps_emulator_copy)
    GpsFeedStatus.LIVE -> stringResource(R.string.athlete_activity_gps_live_copy)
    GpsFeedStatus.UNAVAILABLE -> stringResource(R.string.athlete_activity_gps_unavailable_copy)
    GpsFeedStatus.PERMISSION_DENIED -> stringResource(R.string.athlete_activity_gps_denied_copy)
}

@Composable
private fun phaseCopy(phase: LiveActivityPhase, session: String): String = when (phase) {
    LiveActivityPhase.IDLE -> stringResource(R.string.athlete_activity_phase_idle, session)
    LiveActivityPhase.READY -> stringResource(R.string.athlete_activity_phase_ready, session)
    LiveActivityPhase.COUNTDOWN -> stringResource(R.string.athlete_activity_phase_countdown, session)
    LiveActivityPhase.RUNNING -> stringResource(R.string.athlete_activity_phase_running, session)
    LiveActivityPhase.PAUSED -> stringResource(R.string.athlete_activity_phase_paused, session)
    LiveActivityPhase.RESUMING -> stringResource(R.string.athlete_activity_phase_resuming, session)
    LiveActivityPhase.FINISHING -> stringResource(R.string.athlete_activity_phase_finishing, session)
    LiveActivityPhase.ENDED -> stringResource(R.string.athlete_activity_phase_ended, session)
}

@Composable
private fun outdoorPhaseLabel(phase: com.fitconnect.android.capture.runtime.OutdoorTrackingPhase): String = when (phase.name) {
    "IDLE" -> stringResource(R.string.athlete_outdoor_phase_idle)
    "PREPARING" -> stringResource(R.string.athlete_outdoor_phase_preparing)
    "TRACKING" -> stringResource(R.string.athlete_outdoor_phase_tracking)
    "PAUSED" -> stringResource(R.string.athlete_outdoor_phase_paused)
    "GPS_DEGRADED" -> stringResource(R.string.athlete_outdoor_phase_gps_degraded)
    "RESUMING" -> stringResource(R.string.athlete_outdoor_phase_resuming)
    "FINISHING" -> stringResource(R.string.athlete_outdoor_phase_finishing)
    "COMPLETED" -> stringResource(R.string.athlete_outdoor_phase_completed)
    "SYNC_PENDING" -> stringResource(R.string.athlete_outdoor_phase_sync_pending)
    "SYNCED" -> stringResource(R.string.athlete_outdoor_phase_synced)
    else -> phase.name
}

/** Display label for a workout sport wire key (Run, IndoorRun, ...); the wire key itself stays the API value. */
@Composable
internal fun workoutSportLabel(wireKey: String): String {
    val res = WorkoutSport.entries.firstOrNull { it.wireKey.equals(wireKey, ignoreCase = true) }?.let { workoutSportRes(it) }
    return res?.let { stringResource(it) } ?: wireKey
}

private fun workoutSportRes(sport: WorkoutSport): Int = when (sport) {
    WorkoutSport.RUN -> R.string.athlete_workout_sport_run
    WorkoutSport.WALK -> R.string.athlete_workout_sport_walk
    WorkoutSport.CYCLING -> R.string.athlete_workout_sport_cycling
    WorkoutSport.HIKE -> R.string.athlete_workout_sport_hike
    WorkoutSport.INDOOR_RUN -> R.string.athlete_workout_sport_indoor_run
    WorkoutSport.INDOOR_CYCLING -> R.string.athlete_workout_sport_indoor_cycling
    WorkoutSport.STRENGTH -> R.string.athlete_workout_sport_strength
    WorkoutSport.MOBILITY -> R.string.athlete_workout_sport_mobility
    WorkoutSport.RECOVERY -> R.string.athlete_workout_sport_recovery
    WorkoutSport.MARTIAL_ARTS -> R.string.athlete_workout_sport_martial_arts
    WorkoutSport.CUSTOM -> R.string.athlete_workout_sport_custom
}

/** Localized GPS quality chip; [GpsQualityResolver.label] keeps the English machine label for tests. */
@Composable
internal fun gpsQualityLabel(quality: GpsQualityUi): String = when (quality) {
    GpsQualityUi.GOOD -> stringResource(R.string.athlete_gps_quality_good)
    GpsQualityUi.DEGRADED -> stringResource(R.string.athlete_gps_quality_degraded)
    GpsQualityUi.LOST -> stringResource(R.string.athlete_gps_quality_lost)
    GpsQualityUi.RECOVERING -> stringResource(R.string.athlete_gps_quality_recovering)
}

@Composable
private fun mapModeLabel(mode: EliteMapMode): String = when (mode) {
    EliteMapMode.LIVE -> stringResource(R.string.athlete_map_mode_live)
    EliteMapMode.ROUTE -> stringResource(R.string.athlete_map_mode_route)
    EliteMapMode.HEATMAP -> stringResource(R.string.athlete_map_mode_heatmap)
    EliteMapMode.PACE -> stringResource(R.string.athlete_map_mode_pace)
    EliteMapMode.HEART_RATE -> stringResource(R.string.athlete_map_mode_heart_rate)
    EliteMapMode.ELEVATION -> stringResource(R.string.athlete_map_mode_elevation)
}

/** Source chips show words, not wire ids (LOCAL_DEMO -> "demonstração"). */
@Composable
internal fun humanSourceLabel(source: String): String = when {
    source.equals("LOCAL_DEMO", ignoreCase = true) -> stringResource(R.string.athlete_source_demo)
    else -> source
}
