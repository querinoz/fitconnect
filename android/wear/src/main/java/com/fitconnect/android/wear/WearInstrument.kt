package com.fitconnect.android.wear

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.wear.compose.foundation.lazy.TransformingLazyColumn
import androidx.wear.compose.foundation.lazy.TransformingLazyColumnDefaults
import androidx.wear.compose.foundation.lazy.TransformingLazyColumnScope
import androidx.wear.compose.foundation.lazy.rememberTransformingLazyColumnState
import androidx.wear.compose.foundation.pager.PagerState
import androidx.wear.compose.foundation.pager.VerticalPager
import androidx.wear.compose.foundation.pager.rememberPagerState
import androidx.wear.compose.foundation.rotary.RotaryScrollableDefaults
import androidx.wear.compose.material3.AnimatedPage
import androidx.wear.compose.material3.Button
import androidx.wear.compose.material3.ButtonDefaults
import androidx.wear.compose.material3.EdgeButton
import androidx.wear.compose.material3.ListHeader
import androidx.wear.compose.material3.MaterialTheme
import androidx.wear.compose.material3.ScreenScaffold
import androidx.wear.compose.material3.Text
import androidx.wear.compose.material3.VerticalPagerScaffold
import com.fitconnect.android.capture.LiveActivityEngine
import com.fitconnect.android.capture.LiveActivityPhase
import com.fitconnect.ascend.domain.EventPayload
import com.fitconnect.ascend.domain.EventSource
import com.fitconnect.ascend.domain.PerformanceEvent
import com.fitconnect.ascend.domain.PerformanceEventType
import com.fitconnect.ascend.domain.StreakKind
import com.fitconnect.ascend.engine.EventIds
import com.fitconnect.shared.identity.LocalDemoIdentity
import com.fitconnect.shared.intelligence.BodyState
import com.fitconnect.shared.intelligence.PerformanceIntelligence
import com.fitconnect.shared.telemetry.MetricAvailability
import com.fitconnect.shared.workout.WorkoutSport
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private enum class WearIdlePane {
    HOME,
    READINESS,
    HEART_RATE,
    WORKOUT,
    FIGHT,
    ASCEND,
    SLEEP,
    RECOVERY,
    STEPS,
    SETTINGS,
}

@Composable
fun WearInstrument(
    engine: LiveActivityEngine,
    sender: WearTelemetrySender,
    hrCapability: MetricAvailability,
    deviceId: String,
    companionLabel: String,
) {
    val snap by engine.state.collectAsState()
    val phoneSynced by WearReadinessInbox.lastSyncedFlow.collectAsState()
    val combatGlance by WearCombatInbox.glanceFlow.collectAsState()
    val readiness = WearReadinessSelector.select(
        phoneSynced = phoneSynced,
        healthServices = WearRuntime.healthServicesReadiness,
        allowLocalDemo = WearRuntime.allowLocalDemoReadiness,
    )
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val ambient = LocalWearAmbient.current
    val pagerState = rememberPagerState(pageCount = { WearIdlePane.entries.size })
    val sessionActive = snap.phase == LiveActivityPhase.COUNTDOWN ||
        snap.phase == LiveActivityPhase.RUNNING ||
        snap.phase == LiveActivityPhase.PAUSED ||
        snap.phase == LiveActivityPhase.RESUMING ||
        snap.phase == LiveActivityPhase.FINISHING
    val showSummary = snap.phase == LiveActivityPhase.ENDED

    LaunchedEffect(snap.phase, snap.elapsedMs, ambient) {
        WearOngoingController.sync(context, snap.phase, snap.elapsedMs)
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
                WearRuntime.sessionId = engine.state.value.sessionId.ifBlank { WearRuntime.sessionId }
                while (engine.state.value.phase == LiveActivityPhase.RUNNING) {
                    delay(1_000)
                    engine.tick()
                    val current = engine.state.value
                    sender.publish(
                        snapshot = current,
                        heartRateCapability = hrCapability,
                        sessionId = current.sessionId.ifBlank { WearRuntime.sessionId },
                        deviceId = deviceId,
                        userId = LocalDemoIdentity.ATHLETE_ID,
                        sequenceNumber = WearRuntime.nextSequence(),
                        timestampEpochMs = System.currentTimeMillis(),
                    )
                }
            }
            LiveActivityPhase.ENDED -> {
                val current = engine.state.value
                if (current.sessionId.isNotBlank()) {
                    WearRuntime.ascend.process(
                        PerformanceEvent(
                            eventId = EventIds.workoutCompleted(LocalDemoIdentity.ATHLETE_ID, current.sessionId),
                            userId = LocalDemoIdentity.ATHLETE_ID,
                            type = PerformanceEventType.WORKOUT_COMPLETED,
                            timestampEpochMs = System.currentTimeMillis(),
                            source = EventSource.WATCH,
                            payload = EventPayload(
                                sessionId = current.sessionId,
                                sport = current.sport,
                                distanceM = current.distanceM,
                                durationMs = current.elapsedMs,
                                elevationGainM = current.elevationGainM,
                                caloriesKcal = current.caloriesKcal,
                                avgPaceSecPerKm = current.paceSecPerKm,
                                avgHrBpm = current.avgHrBpm,
                                demo = true,
                            ),
                        ),
                    )
                }
            }
            else -> Unit
        }
    }

    val copy = WearCopy.current()
    val hrText = if (hrCapability == MetricAvailability.AVAILABLE) {
        snap.hrBpm?.let { copy.hrWithZone(it, "${snap.zone ?: "—"}") } ?: copy.hrDash
    } else {
        copy.hrUnavailable
    }

    when {
        sessionActive -> WearActivePane(
            engine = engine,
            snapElapsed = snap.elapsedMs,
            snapHr = snap.hrBpm,
            snapZone = snap.zone,
            phase = snap.phase,
            hrCapability = hrCapability,
            countdown = snap.countdownRemainingSec,
        )
        showSummary -> WearSummaryPane(engine)
        else -> WearIdlePager(
            pagerState = pagerState,
            hrText = hrText,
            hrCapability = hrCapability,
            snapHr = snap.hrBpm,
            readiness = readiness,
            companionLabel = companionLabel,
            pendingCount = sender.pendingCount,
            blocked = WearRuntime.lastBlockCode,
            onStart = {
                if (WearRuntime.claimLocalStart(WorkoutSport.RUN.wireKey)) {
                    engine.arm(WorkoutSport.RUN.wireKey)
                    engine.beginCountdown()
                }
            },
            onOpenSettings = {
                scope.launch { pagerState.animateScrollToPage(WearIdlePane.SETTINGS.ordinal) }
            },
            workoutCompanion = WearRuntime.workoutCompanion,
        )
    }
}

@Composable
private fun WearIdlePager(
    pagerState: PagerState,
    hrText: String,
    hrCapability: MetricAvailability,
    snapHr: Int?,
    readiness: ReadinessSource,
    companionLabel: String,
    pendingCount: Int,
    blocked: String?,
    onStart: () -> Unit,
    onOpenSettings: () -> Unit,
    workoutCompanion: WearWorkoutCompanionState,
) {
    val scope = rememberCoroutineScope()
    val copy = WearCopy.current()
    val presentation = readiness.toPresentation(copy)
    val combatGlance by WearCombatInbox.glanceFlow.collectAsState()
    BackHandler(enabled = pagerState.currentPage > 0) {
        scope.launch { pagerState.animateScrollToPage(pagerState.currentPage - 1) }
    }
    VerticalPagerScaffold(pagerState = pagerState) {
        VerticalPager(
            state = pagerState,
            rotaryScrollableBehavior = RotaryScrollableDefaults.snapBehavior(pagerState),
        ) { page ->
            val pane = WearIdlePane.entries[page]
            AnimatedPage(pageIndex = page, pagerState = pagerState) {
                when (pane) {
                    WearIdlePane.HOME -> WearHomePane(
                        readiness = presentation,
                        hrText = hrText,
                        blocked = blocked,
                        onStart = onStart,
                        onOpenSettings = onOpenSettings,
                    )
                    WearIdlePane.READINESS -> WearMetricPane(
                        title = copy.readiness,
                        value = presentation.value,
                        footnote = presentation.footnote,
                    )
                    WearIdlePane.HEART_RATE -> WearMetricPane(
                        title = copy.heartRate,
                        value = if (hrCapability == MetricAvailability.AVAILABLE) {
                            "${snapHr ?: "—"}"
                        } else {
                            copy.unavailable
                        },
                        footnote = if (hrCapability == MetricAvailability.AVAILABLE) hrText else copy.healthServicesRequired,
                    )
                    WearIdlePane.WORKOUT -> WearWorkoutCompanion(
                        state = workoutCompanion.copy(
                            metricAvailability = if (hrCapability == MetricAvailability.AVAILABLE) {
                                workoutCompanion.metricAvailability
                            } else {
                                MetricAvailability.UNAVAILABLE
                            },
                            primaryMetricValue = if (hrCapability == MetricAvailability.AVAILABLE) {
                                workoutCompanion.primaryMetricValue
                            } else {
                                null
                            },
                            deviceStatus = when {
                                combatGlance?.connected == true -> WearCompanionDeviceStatus.CONNECTED
                                workoutCompanion.deviceStatus != WearCompanionDeviceStatus.UNKNOWN ->
                                    workoutCompanion.deviceStatus
                                else -> WearCompanionDeviceStatus.NOT_CONNECTED
                            },
                        ),
                    )
                    WearIdlePane.FIGHT -> WearMetricPane(
                        title = CombatWearClock.headline(combatGlance?.phase ?: "idle", combatGlance?.round ?: 0, copy),
                        value = CombatWearClock.formatClock(combatGlance?.remainingSec ?: 0),
                        footnote = CombatWearClock.footnote(
                            connected = combatGlance?.connected == true,
                            disciplineId = combatGlance?.disciplineId,
                            copy = copy,
                        ),
                    )
                    WearIdlePane.ASCEND -> {
                        val ascend = WearRuntime.ascend.snapshot(LocalDemoIdentity.ATHLETE_ID)
                        val streak = ascend.streaks.firstOrNull { it.kind == StreakKind.PERFORMANCE }?.days ?: 0
                        WearMetricPane(
                            title = copy.ascend,
                            value = "${ascend.level.rank.code} · ${ascend.totalXp} XP",
                            footnote = "${copy.streak(streak)} · ${copy.linkUnverified} · LOCAL_DEMO",
                        )
                    }
                    WearIdlePane.SLEEP -> WearMetricPane(
                        title = copy.sleep,
                        value = copy.dataSourceRequired,
                        footnote = copy.noHealthServicesSleep,
                    )
                    WearIdlePane.RECOVERY -> {
                        val readinessScore = when (readiness) {
                            is ReadinessSource.SyncedFromPhone -> readiness.score
                            is ReadinessSource.HealthServices -> readiness.score
                            is ReadinessSource.LocalDemo -> readiness.score
                            ReadinessSource.Unavailable -> null
                        }
                        val body = PerformanceIntelligence.bodyState(
                            readinessScore,
                            hrvAvailable = false,
                            sleepAvailable = false,
                        )
                        WearMetricPane(
                            title = copy.recovery,
                            value = if (body == BodyState.DATA_SOURCE_REQUIRED) copy.noSource else body.name,
                            footnote = copy.performanceIntelligence,
                        )
                    }
                    WearIdlePane.STEPS -> WearMetricPane(
                        title = copy.steps,
                        value = copy.dataSourceRequired,
                        footnote = copy.notFabricatedCount,
                    )
                    WearIdlePane.SETTINGS -> WearMetricPane(
                        title = copy.settings,
                        value = companionLabel,
                        footnote = copy.queued(pendingCount),
                    )
                }
            }
        }
    }
}

@Composable
private fun WearHomePane(
    readiness: ReadinessPresentation,
    hrText: String,
    blocked: String?,
    onStart: () -> Unit,
    onOpenSettings: () -> Unit,
) {
    val copy = WearCopy.current()
    WearColumn(
        edgeButton = {
            EdgeButton(onClick = onStart) {
                Text(copy.start)
            }
        },
    ) {
        item {
            ListHeader {
                Text(
                    copy.readiness,
                    color = MaterialTheme.colorScheme.secondary,
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.semantics { heading() },
                )
            }
        }
        item {
            Text(
                readiness.value,
                style = MaterialTheme.typography.displaySmall,
                color = MaterialTheme.colorScheme.primary,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth(),
            )
        }
        item {
            Text(
                readiness.footnote,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth(),
            )
        }
        item {
            Text(
                hrText,
                color = MaterialTheme.colorScheme.tertiary,
                style = MaterialTheme.typography.bodyMedium,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth(),
            )
        }
        if (blocked != null) {
            item {
                Text(
                    blocked,
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.labelSmall,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        }
        item {
            // Round-safe: a full-width chip near the bottom chord clips on round faces, so keep it at 75%.
            Button(onClick = onOpenSettings, modifier = Modifier.fillMaxWidth(0.75f)) {
                Text(copy.more)
            }
        }
    }
}

@Composable
private fun WearActivePane(
    engine: LiveActivityEngine,
    snapElapsed: Long,
    snapHr: Int?,
    snapZone: Int?,
    phase: LiveActivityPhase,
    hrCapability: MetricAvailability,
    countdown: Int,
) {
    val ambient = LocalWearAmbient.current
    val copy = WearCopy.current()
    val hrAvailable = hrCapability == MetricAvailability.AVAILABLE && snapHr != null
    val primaryValue = when {
        phase == LiveActivityPhase.COUNTDOWN -> countdown.toString()
        hrAvailable -> "${snapHr ?: "—"}"
        else -> LiveActivityEngine.formatElapsed(snapElapsed)
    }
    val primaryLabel = when {
        phase == LiveActivityPhase.COUNTDOWN -> copy.countdown
        hrAvailable -> copy.hr
        else -> copy.elapsed
    }
    WearColumn(
        edgeButton = {
            when (phase) {
                LiveActivityPhase.PAUSED -> EdgeButton(onClick = engine::resume) { Text(copy.resume) }
                LiveActivityPhase.COUNTDOWN -> EdgeButton(onClick = engine::end) { Text(copy.cancel) }
                else -> EdgeButton(onClick = engine::pause) { Text(copy.pause) }
            }
        },
    ) {
        item {
            ListHeader {
                Text(
                    if (phase == LiveActivityPhase.PAUSED) copy.paused else primaryLabel,
                    color = if (phase == LiveActivityPhase.PAUSED) {
                        MaterialTheme.colorScheme.error
                    } else {
                        MaterialTheme.colorScheme.secondary
                    },
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.semantics { heading() },
                )
            }
        }
        item {
            Text(
                primaryValue,
                style = MaterialTheme.typography.displaySmall,
                color = MaterialTheme.colorScheme.primary,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth(),
            )
        }
        if (!ambient) {
            item {
                val zone = if (hrAvailable) copy.zone("${snapZone ?: "—"}") else copy.hrUnavailable
                Text(
                    zone,
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
            if (phase == LiveActivityPhase.PAUSED || phase == LiveActivityPhase.RUNNING) {
                item {
                    Button(
                        onClick = engine::end,
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = MaterialTheme.colorScheme.errorContainer,
                        ),
                    ) {
                        Text(copy.finish)
                    }
                }
            }
        }
    }
}

@Composable
private fun WearSummaryPane(engine: LiveActivityEngine) {
    val snap by engine.state.collectAsState()
    val copy = WearCopy.current()
    WearColumn(
        edgeButton = {
            EdgeButton(onClick = engine::discard) { Text(copy.done) }
        },
    ) {
        item {
            ListHeader {
                Text(
                    copy.complete,
                    color = MaterialTheme.colorScheme.primary,
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.semantics { heading() },
                )
            }
        }
        item {
            Text(
                LiveActivityEngine.formatElapsed(snap.elapsedMs),
                style = MaterialTheme.typography.displaySmall,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth(),
            )
        }
        item {
            val ascend = WearRuntime.ascend.snapshot(LocalDemoIdentity.ATHLETE_ID)
            Text(
                "${copy.ascend} ${ascend.level.rank.code} · LOCAL_DEMO",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.secondary,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth(),
            )
        }
    }
}

@Composable
private fun WearMetricPane(title: String, value: String, footnote: String) {
    WearColumn {
        item {
            Text(
                title,
                color = MaterialTheme.colorScheme.secondary,
                style = MaterialTheme.typography.titleMedium,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth().semantics { heading() },
            )
        }
        item {
            Text(
                value,
                style = MaterialTheme.typography.displaySmall,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth(),
            )
        }
        item {
            Text(
                footnote,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth(),
            )
        }
    }
}

@Composable
private fun WearColumn(
    edgeButton: (@Composable BoxScope.() -> Unit)? = null,
    content: TransformingLazyColumnScope.() -> Unit,
) {
    val state = rememberTransformingLazyColumnState()
    val body: @Composable BoxScope.(androidx.compose.foundation.layout.PaddingValues) -> Unit =
        { contentPadding ->
            TransformingLazyColumn(
                modifier = Modifier.fillMaxSize(),
                state = state,
                contentPadding = contentPadding,
                flingBehavior = TransformingLazyColumnDefaults.snapFlingBehavior(state),
                rotaryScrollableBehavior = RotaryScrollableDefaults.snapBehavior(state),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(
                    com.fitconnect.android.design.EliteSurfaceSpacing.SM.dp,
                ),
                content = content,
            )
        }
    if (edgeButton != null) {
        ScreenScaffold(scrollState = state, edgeButton = edgeButton, content = body)
    } else {
        ScreenScaffold(scrollState = state, content = body)
    }
}
