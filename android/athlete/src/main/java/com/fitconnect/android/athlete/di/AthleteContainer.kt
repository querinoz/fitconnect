package com.fitconnect.android.athlete.di

import com.fitconnect.android.foundation.auth.DemoPersona
import com.fitconnect.android.foundation.common.AppResult
import android.content.pm.ApplicationInfo
import com.fitconnect.android.ai.di.AiContainer
import com.fitconnect.android.athlete.data.AthleteRepository
import com.fitconnect.android.athlete.data.HttpAthleteRepository
import com.fitconnect.android.athlete.data.LocalAthleteRepository
import com.fitconnect.android.athlete.live.AndroidLiveKitRoomFactory
import com.fitconnect.android.athlete.live.HttpLiveKitTokenClient
import com.fitconnect.android.athlete.live.LiveSessionPort
import com.fitconnect.android.athlete.live.RealLiveKitSession
import com.fitconnect.android.community.di.CommunityContainer
import com.fitconnect.android.community.di.CommunityRuntimeMode
import com.fitconnect.android.community.di.DefaultCommunityContainer
import com.fitconnect.android.capture.LiveActivityEngine
import com.fitconnect.android.capture.LiveSessionCoordinator
import com.fitconnect.android.capture.runtime.OutdoorCaptureRuntime
import com.fitconnect.android.capture.store.GpsRouteStore
import com.fitconnect.android.capture.route.CanonicalRouteRepository
import com.fitconnect.ascend.demo.AscendDemo
import com.fitconnect.ascend.engine.AscendEngine
import com.fitconnect.android.foundation.di.AppContainer
import com.fitconnect.android.foundation.programs.EmptyProgramRemote
import com.fitconnect.android.foundation.programs.HttpProgramRemote
import com.fitconnect.android.geo.di.GeoContainer
import com.fitconnect.android.sports.di.SportsContainer
import com.fitconnect.android.sports.intelligence.HttpSportsIdentityRemote
import com.fitconnect.android.sports.intelligence.HttpTrainingTodayRemote
import com.fitconnect.android.sports.nutrition.HttpNutritionRemote
import com.fitconnect.android.sports.registry.SportsEngine
import com.fitconnect.android.sports.guided.runtime.GuidedWorkoutRuntime
import com.fitconnect.android.telemetry.di.TelemetryContainer

interface AthleteContainer {
    val platform: AppContainer
    val sports: SportsContainer
    val geo: GeoContainer
    val telemetry: TelemetryContainer
    val fitness: FitnessContainer
    val ai: AiContainer
    val community: CommunityContainer
    val sportsEngine: SportsEngine
    val athleteRepository: AthleteRepository
    val liveActivity: LiveActivityEngine
    val liveCoordinator: LiveSessionCoordinator
    /** LiveKit video session — fail-closed without EXTERNAL server keys. */
    val liveSession: LiveSessionPort
    val outdoorCapture: OutdoorCaptureRuntime
    val gpsRouteStore: GpsRouteStore
    val routeRepository: CanonicalRouteRepository
    val ascend: AscendEngine
    val guidedWorkout: GuidedWorkoutRuntime
    val sportsIdentity: HttpSportsIdentityRemote
    val trainingToday: HttpTrainingTodayRemote
    val nutritionRemote: HttpNutritionRemote
}

class DefaultAthleteContainer(
    override val platform: AppContainer,
    override val sports: SportsContainer,
    override val geo: GeoContainer,
    override val telemetry: TelemetryContainer,
    override val ai: AiContainer,
    communityOverride: CommunityContainer? = null,
    override val fitness: FitnessContainer,
    override val ascend: AscendEngine = AscendEngine(
        demoLabeledUsers = setOf(
            LocalAthleteRepository.ATHLETE_ID,
            AscendDemo.INES,
            AscendDemo.MARINA,
            AscendDemo.TOMAS,
        ),
    ),
    override val guidedWorkout: GuidedWorkoutRuntime,
    override val gpsRouteStore: GpsRouteStore,
    appContext: android.content.Context,
) : AthleteContainer {
    override val community: CommunityContainer = communityOverride ?: DefaultCommunityContainer(
        resolveMode = {
            val snap = platform.sessionStore.snapshot()
            when {
                snap.isLocalDemo -> CommunityRuntimeMode.LOCAL_DEMO
                platform.config.apiBaseUrl.isNotBlank() -> CommunityRuntimeMode.REMOTE
                else -> CommunityRuntimeMode.FAIL_CLOSED
            }
        },
        api = { platform.apiClient },
    )
    override val sportsEngine: SportsEngine = sports.sportsEngine
    override val athleteRepository: AthleteRepository = HttpAthleteRepository(
        api = { platform.apiClient },
        sessionStore = platform.sessionStore,
        telemetry = telemetry.athleteFacade,
        connectivity = platform.connectivity,
        offline = platform.offline,
        bookingEngine = geo.booking,
        programRemote = if (platform.config.apiBaseUrl.isNotBlank()) {
            HttpProgramRemote({ platform.apiClient })
        } else {
            EmptyProgramRemote()
        },
        localFallback = LocalAthleteRepository(
            connectivity = platform.connectivity,
            offline = platform.offline,
            sports = sports,
            geo = geo,
            telemetry = telemetry.athleteFacade,
            identityName = {
                (platform.authRepository.currentUser() as? AppResult.Ok)?.value?.email
                    .let(DemoPersona::displayNameFor)
            },
        ),
    )
    private val debuggable =
        (appContext.applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0
    // Debug/emulator: allow simulated GPS fallback. Release: fused-only (never claim physical GPS).
    override val liveActivity: LiveActivityEngine = LiveActivityEngine(allowSimulatedGps = debuggable)
    override val liveCoordinator: LiveSessionCoordinator = LiveSessionCoordinator(liveActivity)
    override val liveSession: LiveSessionPort = RealLiveKitSession(
        tokenClient = HttpLiveKitTokenClient { platform.apiClient },
        roomFactory = AndroidLiveKitRoomFactory(appContext),
        logger = platform.logger,
    )
    override val outdoorCapture: OutdoorCaptureRuntime = OutdoorCaptureRuntime(
        appContext = appContext,
        engine = liveActivity,
        store = gpsRouteStore,
        offline = platform.offline,
        sessionStore = platform.sessionStore,
        logger = platform.logger,
    )
    override val routeRepository: CanonicalRouteRepository = CanonicalRouteRepository(gpsRouteStore)
    override val sportsIdentity: HttpSportsIdentityRemote =
        HttpSportsIdentityRemote { platform.apiClient }
    override val trainingToday: HttpTrainingTodayRemote =
        HttpTrainingTodayRemote { platform.apiClient }
    override val nutritionRemote: HttpNutritionRemote =
        HttpNutritionRemote { platform.apiClient }

    init {
        AscendDemo.seed(ascend, LocalAthleteRepository.ATHLETE_ID)
        AscendDemo.seed(ascend, AscendDemo.INES)
        AscendDemo.seed(ascend, AscendDemo.MARINA)
        AscendDemo.seed(ascend, AscendDemo.TOMAS)
    }
}
