package com.fitconnect.android.athlete.ui.home

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.health.connect.client.PermissionController
import com.fitconnect.android.athlete.data.LocalAthleteRepository
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.athlete.demo.AthleteContentResolver
import com.fitconnect.android.athlete.demo.AthleteDemoBanner
import com.fitconnect.android.athlete.domain.HomeSnapshot
import com.fitconnect.android.athlete.domain.TodayReadinessUi
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.components.AthleteLoad
import com.fitconnect.android.athlete.ui.components.AthleteScreenScaffold
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteCardVariant
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.designui.components.EliteTelemetryInsight
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.fitness.domain.HealthConnectSdkState
import com.fitconnect.android.fitness.healthconnect.HealthConnectIntents
import com.fitconnect.android.fitness.healthconnect.HealthConnectPermissionState
import com.fitconnect.android.fitness.healthconnect.HealthConnectSdkMapper
import com.fitconnect.android.athlete.domain.AthleteDataProvenance
import com.fitconnect.android.athlete.domain.Provenanced
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.foundation.navigation.identityBadgeLabel
import com.fitconnect.android.sports.domain.SportId
import com.fitconnect.android.sports.intelligence.HonestMetric
import com.fitconnect.android.sports.intelligence.SessionHonestyBundle
import com.fitconnect.android.sports.intelligence.SportIntelligenceCatalog
import kotlinx.coroutines.launch
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.ui.i18n.AthleteCopy

@Composable
fun HomeScreen(
    onOpenRecovery: () -> Unit,
    onOpenTraining: () -> Unit,
    onOpenSession: (String) -> Unit,
    onOpenNotifications: () -> Unit,
    onOpenPrograms: () -> Unit,
    onOpenSports: () -> Unit,
    onOpenAi: () -> Unit = {},
    onOpenCommunity: () -> Unit = {},
    onOpenProfile: () -> Unit = {},
    onOpenDiscover: () -> Unit = {},
    onOpenActivity: () -> Unit = {},
    onOpenSleep: () -> Unit = {},
    onOpenDaily: () -> Unit = {},
    onOpenVault: () -> Unit = {},
    onOpenNutrition: () -> Unit = {},
) {
    val container = LocalAthleteContainer.current
    val scope = rememberCoroutineScope()
    var result by remember { mutableStateOf<AppResult<HomeSnapshot>?>(null) }
    var todayUi by remember { mutableStateOf<TodayReadinessUi?>(null) }
    var athleteLabel by remember { mutableStateOf<String?>(null) }
    var sessionLocalDemo by remember { mutableStateOf(false) }
    var athleteId by remember { mutableStateOf(LocalAthleteRepository.ATHLETE_ID) }
    var recentSessions by remember { mutableStateOf<List<TodaySessionCardUi>>(emptyList()) }
    var primarySport by remember { mutableStateOf(SportId.STRENGTH) }

    suspend fun loadSessions(includeDemoFallback: Boolean) {
        val uid = container.platform.sessionStore.canonicalAthleteId()
        athleteId = uid
        val workouts = container.fitness.workoutStore.listOwn(uid)
        recentSessions = TodaySessionResolver.resolve(
            workouts = workouts,
            includeDemoFallback = includeDemoFallback,
        )
    }

    fun reload() {
        scope.launch {
            val homeResult = container.athleteRepository.home()
            result = homeResult
            if (homeResult is AppResult.Ok) {
                val uid = container.platform.sessionStore.canonicalAthleteId()
                athleteId = uid
                todayUi = AthleteContentResolver.todayReadiness(
                    athleteId = uid,
                    home = homeResult.value,
                    telemetry = container.telemetry.athleteFacade,
                )
                loadSessions(sessionLocalDemo || todayUi?.isAnyDemo != false)
            }
        }
    }

    LaunchedEffect(Unit) {
        container.platform.analytics.screen("athlete_home")
        sessionLocalDemo = container.platform.sessionStore.snapshot().isLocalDemo
        athleteId = container.platform.sessionStore.canonicalAthleteId()
        athleteLabel = (container.athleteRepository.profile() as? AppResult.Ok)
            ?.value
            ?.displayName
            ?.uppercase()
        when (val id = container.sportsIdentity.getIdentity()) {
            is AppResult.Ok -> id.value.primarySport?.let { primarySport = it }
            is AppResult.Err -> Unit
        }
        reload()
        container.platform.productRealtime.start()
    }

    AthleteLoad(result = result, onRetry = ::reload) { home ->
        val context = LocalContext.current
        val hcScope = rememberCoroutineScope()
        val hcState = HealthConnectSdkMapper.probe(context)
        var permissionState by remember {
            mutableStateOf(HealthConnectPermissionState.SDK_NOT_READY)
        }
        LaunchedEffect(hcState) {
            permissionState = container.fitness.healthConnectPermissions.permissionState()
            if (hcState == HealthConnectSdkState.AVAILABLE &&
                permissionState == HealthConnectPermissionState.GRANTED
            ) {
                container.fitness.syncHealthConnect()
                val uid = container.platform.sessionStore.canonicalAthleteId()
                athleteId = uid
                container.telemetry.healthData.syncSleepAndSteps(
                    athleteId = uid,
                    nowEpochMs = System.currentTimeMillis(),
                )
                loadSessions(sessionLocalDemo || todayUi?.isAnyDemo != false)
            }
        }
        val permissionLauncher = rememberLauncherForActivityResult(
            PermissionController.createRequestPermissionResultContract(),
        ) {
            hcScope.launch {
                permissionState = container.fitness.healthConnectPermissions.permissionState()
                if (permissionState == HealthConnectPermissionState.GRANTED) {
                    container.fitness.syncHealthConnect()
                    val uid = container.platform.sessionStore.canonicalAthleteId()
                    athleteId = uid
                    container.telemetry.healthData.syncSleepAndSteps(
                        athleteId = uid,
                        nowEpochMs = System.currentTimeMillis(),
                    )
                    loadSessions(sessionLocalDemo || todayUi?.isAnyDemo != false)
                }
            }
        }
        val readinessUi = todayUi
        AthleteScreenScaffold(
            title = AthleteCopy.greeting(home.greeting),
            subtitle = stringResource(R.string.athlete_home_subtitle),
            overline = stringResource(R.string.athlete_home_overline),
            testTag = "athlete_home",
            showTitle = false,
            floating = null,
        ) {
            item {
                TodayEditorialHeader(
                    greeting = AthleteCopy.greeting(home.greeting),
                    identityBadge = if (container.platform.config.visualQaChromeDiet) {
                        null
                    } else {
                        identityBadgeLabel(
                            isDebugBuild = container.platform.config.isDebuggable,
                            isLocalDemoSession = sessionLocalDemo,
                        )
                    },
                    onNotifications = onOpenNotifications,
                )
            }
            readinessUi?.let { ui ->
                if (home.readiness.warnings.isNotEmpty()) {
                    item {
                        EliteCard(variant = EliteCardVariant.Metric) {
                            Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Xs)) {
                                EliteSysLabel(stringResource(R.string.athlete_home_needs_attention))
                                home.readiness.warnings.forEach { warning ->
                                    Text(warning, color = MaterialTheme.colorScheme.error)
                                }
                            }
                        }
                    }
                }
                if (!ui.readinessUnavailable) item {
                    TodayDualRingSection(
                        readinessPercent = ui.readinessPercent.value,
                        loadNormalized = ui.load.value,
                        readinessStatus = stringResource(if (ui.readinessPercent.value >= 70) R.string.athlete_home_status_excellent else R.string.athlete_home_status_build),
                        loadStatus = stringResource(if (ui.load.value <= 0.8f) R.string.athlete_home_load_optimal else R.string.athlete_home_load_high),
                        recoveryCaption = stringResource(R.string.athlete_home_recovery_caption, ui.sleepLabel.value.ifBlank { "—" }),
                        activityCaption = stringResource(if (ui.load.value >= 0.7f) R.string.athlete_home_activity_high else R.string.athlete_home_activity_steady),
                    )
                }
                item {
                    val readiness = ui.readinessPercent.value.coerceIn(0, 100)
                    if (ui.readinessUnavailable) {
                        EliteTelemetryInsight(
                            label = stringResource(R.string.athlete_home_readiness_label),
                            value = stringResource(R.string.athlete_train_no_data),
                            context = stringResource(R.string.athlete_honesty_unavailable),
                            actionLabel = stringResource(R.string.athlete_home_open_recovery),
                            onAction = onOpenRecovery,
                        )
                    } else EliteTelemetryInsight(
                        label = stringResource(R.string.athlete_home_readiness_label),
                        value = "$readiness",
                        unit = "/100",
                        trend = home.readiness.recommendation.takeIf { it.isNotBlank() }?.let { AthleteCopy.engineLine(it) },
                        context = stringResource(R.string.athlete_home_readiness_context, ui.sleepLabel.value.ifBlank { "—" }, (ui.load.value * 100).toInt()),
                        insight = when {
                            readiness >= 70 -> stringResource(R.string.athlete_home_insight_high)
                            readiness >= 45 -> stringResource(R.string.athlete_home_insight_moderate)
                            else -> stringResource(R.string.athlete_home_insight_low)
                        },
                        demo = ui.isAnyDemo,
                        actionLabel = stringResource(R.string.athlete_home_open_recovery),
                        onAction = onOpenRecovery,
                    )
                }
            }
            item {
                val sportRecommendation = remember(readinessUi?.readinessPercent, primarySport) {
                    SportIntelligenceCatalog.recommendToday(
                        sportId = primarySport,
                        honesty = SessionHonestyBundle(
                            readiness = honestReadiness(readinessUi?.readinessPercent),
                        ),
                    )
                }
                TodaySportSessionCard(
                    recommendation = sportRecommendation,
                    onStart = onOpenActivity,
                    demoReadiness = demoReadinessScore(readinessUi?.readinessPercent),
                )
            }
            item {
                EliteCard(onClick = onOpenNutrition) {
                    EliteSysLabel(stringResource(R.string.athlete_home_nutrition_snapshot))
                    Text(stringResource(R.string.athlete_home_open_nutrition), style = MaterialTheme.typography.titleMedium)
                    Text(
                        stringResource(R.string.athlete_home_nutrition_hint),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
            item {
                TodaySessionHeroSection(
                    session = recentSessions.firstOrNull(),
                    recommendation = AthleteCopy.engineLine(home.readiness.recommendation),
                    onStart = onOpenActivity,
                    onOpenSession = { sessionId ->
                        if (sessionId.startsWith("demo:")) {
                            onOpenActivity()
                        } else {
                            onOpenSession(sessionId)
                        }
                    },
                )
            }
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(
                        label = stringResource(R.string.athlete_home_btn_train),
                        onClick = onOpenActivity,
                        variant = EliteButtonVariant.Primary,
                        modifier = Modifier.weight(1f),
                    )
                    EliteButton(
                        label = stringResource(R.string.athlete_home_btn_nutrition),
                        onClick = onOpenNutrition,
                        variant = EliteButtonVariant.Secondary,
                        modifier = Modifier.weight(1f),
                    )
                }
            }
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteButton(
                        label = stringResource(R.string.athlete_home_btn_programs),
                        onClick = onOpenPrograms,
                        variant = EliteButtonVariant.Secondary,
                        modifier = Modifier.weight(1f),
                    )
                }
            }
            if (!container.platform.config.visualQaChromeDiet) {
                if (hcState != HealthConnectSdkState.AVAILABLE) {
                    item {
                        HealthConnectStatusCard(
                            state = hcState,
                            onAction = { HealthConnectIntents.openInstallOrUpdate(context, hcState) },
                        )
                    }
                } else if (permissionState != HealthConnectPermissionState.GRANTED) {
                    item {
                        HealthConnectPermissionCard(
                            permissionState = permissionState,
                            onRequestPermissions = {
                                permissionLauncher.launch(
                                    container.fitness.healthConnectPermissions.onboardingPermissions(),
                                )
                            },
                            onOpenSettings = { HealthConnectIntents.openManageData(context) },
                        )
                    }
                }
                item {
                    AthleteDemoBanner(
                        visible = sessionLocalDemo || readinessUi?.isAnyDemo == true,
                    )
                }
            }
            if (recentSessions.size > 1) {
                item {
                    TodaySessionCarousel(
                        sessions = recentSessions.drop(1),
                        onSessionClick = { sessionId ->
                            if (sessionId.startsWith("demo:")) {
                                onOpenActivity()
                            } else {
                                onOpenSession(sessionId)
                            }
                        },
                        onSeeAll = onOpenActivity,
                    )
                }
            }
        }
    }
}

/** The LOCAL_DEMO readiness value, for surfaces that show it labelled as demo; null for anything else. */
internal fun demoReadinessScore(provenanced: Provenanced<Int>?): Int? =
    provenanced?.takeIf { it.provenance == AthleteDataProvenance.LOCAL_DEMO }?.value

/** LOCAL_DEMO / insufficient readiness must never be shown as measured AVAILABLE. */
internal fun honestReadiness(provenanced: Provenanced<Int>?): HonestMetric<Int> = when {
    provenanced == null -> HonestMetric.missing("Readiness not provided")
    provenanced.provenance == AthleteDataProvenance.LOCAL_DEMO ->
        HonestMetric.unavailable("LOCAL_DEMO is not measured readiness")
    provenanced.provenance == AthleteDataProvenance.INSUFFICIENT_DATA ->
        HonestMetric.missing("Insufficient readiness inputs")
    else -> HonestMetric.available(provenanced.value.coerceIn(0, 100))
}
