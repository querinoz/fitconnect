package com.fitconnect.android

import android.app.Application
import com.fitconnect.android.ai.adapters.DemoCommunityAiAdapter
import com.fitconnect.android.ai.adapters.DemoProgramAiAdapter
import com.fitconnect.android.ai.adapters.DemoSessionAiAdapter
import com.fitconnect.android.ai.adapters.DemoSportsAiAdapter
import com.fitconnect.android.ai.adapters.TelemetryAiAdapter
import com.fitconnect.android.ai.adapters.UnavailableCommunityAiAdapter
import com.fitconnect.android.ai.adapters.UnavailableProgramAiAdapter
import com.fitconnect.android.ai.adapters.UnavailableSessionAiAdapter
import com.fitconnect.android.ai.adapters.UnavailableSportsAiAdapter
import com.fitconnect.android.ai.di.AiContainer
import com.fitconnect.android.ai.di.DefaultAiContainer
import com.fitconnect.android.athlete.di.AthleteContainer
import com.fitconnect.android.athlete.di.DefaultAthleteContainer
import com.fitconnect.android.athlete.di.DefaultFitnessContainer
import com.fitconnect.android.coach.di.CoachContainer
import com.fitconnect.android.coach.di.DefaultCoachContainer
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.foundation.config.AppConfig
import com.fitconnect.android.foundation.config.AppEnvironment
import com.fitconnect.android.foundation.crash.CrashHandler
import com.fitconnect.android.firebase.FirebaseBootstrap
import com.fitconnect.android.firebase.FirebaseCrashReporter
import com.fitconnect.android.foundation.di.AppContainer
import com.fitconnect.android.foundation.di.DefaultAppContainer
import com.fitconnect.android.foundation.offline.AthleteOfflineHandlers
import com.fitconnect.android.foundation.offline.CoachOfflineHandlers
import com.fitconnect.android.foundation.perf.StartupTracer
import com.fitconnect.android.geo.booking.BookingStoreSyncHooks
import com.fitconnect.android.geo.booking.DurableBookingStore
import com.fitconnect.android.geo.booking.HttpBookingRemote
import com.fitconnect.android.geo.booking.PrefsBookingBlobBackend
import com.fitconnect.android.geo.di.DefaultGeoContainer
import com.fitconnect.android.geo.di.GeoContainer
import com.fitconnect.android.sports.guided.completion.GuidedCompletionSideEffect
import com.fitconnect.android.sports.guided.notifications.GatewayWorkoutNotificationPort
import com.fitconnect.android.sports.guided.runtime.GuidedWorkoutRuntime
import com.fitconnect.android.sports.guided.store.room.createRoomGuidedWorkoutStore
import com.fitconnect.android.fitness.domain.Sport
import com.fitconnect.android.fitness.domain.WorkoutSession
import com.fitconnect.android.fitness.healthconnect.AndroidHealthConnectPermissionGateway
import com.fitconnect.android.fitness.healthconnect.HealthConnectExerciseSessionWriter
import com.fitconnect.android.fitness.healthconnect.HealthConnectWritePrefs
import com.fitconnect.android.capture.store.GpsRouteStore
import com.fitconnect.android.capture.store.RoomGpsRouteStore
import com.fitconnect.android.capture.store.room.CaptureRoomDatabase
import com.fitconnect.android.capture.sync.OutdoorSyncHandlers
import com.fitconnect.android.sports.guided.sync.WorkoutSyncHandlers
import com.fitconnect.android.sports.di.DefaultSportsContainer
import com.fitconnect.android.sports.di.SportsContainer
import com.fitconnect.android.sports.metrics.MetricSample
import com.fitconnect.android.telemetry.di.DefaultTelemetryContainer
import com.fitconnect.android.telemetry.di.TelemetryContainer
import com.fitconnect.android.telemetry.domain.MetricType
import com.fitconnect.android.telemetry.domain.ProviderId
import com.fitconnect.android.telemetry.observability.WatchDiagEvent
import com.fitconnect.ascend.demo.AscendDemo
import com.fitconnect.ascend.engine.AscendEngine
import com.fitconnect.shared.wear.WearPaths
import com.google.android.gms.wearable.Wearable
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

/**
 * Phase 11: cold start only wires foundation + connectivity/lifecycle.
 * Feature engines (sports/geo/telemetry/ai/athlete/coach) lazy-init on first use
 * so the splash shell is not blocked by MasterKey + full DI graph.
 */
class FitConnectApplication : Application() {
    val startupTracer = StartupTracer()

    lateinit var container: AppContainer
        private set

    private val appScope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

    private val sportsLock = Any()
    private val geoLock = Any()
    private val telemetryLock = Any()
    private val aiLock = Any()
    private val athleteLock = Any()
    private val coachLock = Any()
    private val ascendLock = Any()
    private val guidedLock = Any()

    @Volatile private var sportsContainerRef: SportsContainer? = null
    @Volatile private var geoContainerRef: GeoContainer? = null
    @Volatile private var telemetryContainerRef: TelemetryContainer? = null
    @Volatile private var aiContainerRef: AiContainer? = null
    @Volatile private var athleteContainerRef: AthleteContainer? = null
    @Volatile private var coachContainerRef: CoachContainer? = null
    @Volatile private var ascendEngineRef: AscendEngine? = null
    @Volatile private var guidedWorkoutRef: GuidedWorkoutRuntime? = null

    val sportsContainer: SportsContainer
        get() = sportsContainerRef ?: synchronized(sportsLock) {
            sportsContainerRef ?: DefaultSportsContainer().also {
                sportsContainerRef = it
                startupTracer.mark("sports_ready")
            }
        }

    val guidedWorkout: GuidedWorkoutRuntime
        get() = guidedWorkoutRef ?: synchronized(guidedLock) {
            guidedWorkoutRef ?: GuidedWorkoutRuntime(
                store = createRoomGuidedWorkoutStore(this),
                logger = container.logger,
                sessionStore = container.sessionStore,
                offline = container.offline,
                syncQueue = container.syncQueue,
                notifications = GatewayWorkoutNotificationPort(container.notifications),
                completionSideEffect = GuidedCompletionSideEffect { snapshot ->
                    val prefs = HealthConnectWritePrefs(container.keyValueStore)
                    if (!prefs.isOptedIn()) return@GuidedCompletionSideEffect
                    val started = snapshot.startedAtMs ?: return@GuidedCompletionSideEffect
                    val ended = snapshot.completedAtMs ?: started
                    if (ended <= started) return@GuidedCompletionSideEffect
                    val writer = HealthConnectExerciseSessionWriter(
                        context = this@FitConnectApplication,
                        permissionGateway = AndroidHealthConnectPermissionGateway(this@FitConnectApplication),
                    )
                    writer.writeCompleted(
                        session = WorkoutSession(
                            id = snapshot.sessionId,
                            userId = snapshot.userId,
                            providerId = com.fitconnect.shared.fitness.ProviderId.HEALTH_CONNECT,
                            externalId = snapshot.sessionId,
                            sport = Sport.STRENGTH,
                            startedAtEpochMs = started,
                            endedAtEpochMs = ended,
                        ),
                        userOptIn = true,
                    )
                },
            ).also {
                guidedWorkoutRef = it
                startupTracer.mark("guided_workout_ready")
            }
        }

    val geoContainer: GeoContainer
        get() = geoContainerRef ?: synchronized(geoLock) {
            geoContainerRef ?: DefaultGeoContainer(
                allowMockLocation = BuildConfig.DEBUG,
                bookingStore = DurableBookingStore(PrefsBookingBlobBackend(this@FitConnectApplication)),
                bookingRemote = HttpBookingRemote({ container.apiClient }),
                syncQueue = container.syncQueue,
                connectivity = container.connectivity,
                // Demo seeds only for local-auth debug builds; never invent remote bookings.
                seedDemoBookings = BuildConfig.DEBUG && BuildConfig.ALLOW_LOCAL_AUTH,
                // Named demo coaches/places only for the same debug LOCAL_DEMO builds.
                seedDemoPlaces = BuildConfig.DEBUG && BuildConfig.ALLOW_LOCAL_AUTH,
            ).also {
                geoContainerRef = it
                startupTracer.mark("geo_ready")
            }
        }

    val telemetryContainer: TelemetryContainer
        get() = telemetryContainerRef ?: synchronized(telemetryLock) {
            telemetryContainerRef ?: DefaultTelemetryContainer(
                container.connectivity,
                appContext = this@FitConnectApplication,
            ).also {
                telemetryContainerRef = it
                startupTracer.mark("telemetry_ready")
            }
        }

    val aiContainer: AiContainer
        get() = aiContainerRef ?: synchronized(aiLock) {
            val demoAi = BuildConfig.DEBUG && BuildConfig.ALLOW_LOCAL_AUTH
            // EXTERNAL: no /api/v1/ai/insights HTTP API — keep Unavailable* (never invent model responses).
            aiContainerRef ?: DefaultAiContainer(
                connectivity = container.connectivity,
                telemetryPort = TelemetryAiAdapter(telemetryContainer.athleteFacade),
                programPort = if (demoAi) DemoProgramAiAdapter() else UnavailableProgramAiAdapter(),
                sportsPort = if (demoAi) DemoSportsAiAdapter() else UnavailableSportsAiAdapter(),
                sessionPort = if (demoAi) DemoSessionAiAdapter() else UnavailableSessionAiAdapter(),
                communityPort = if (demoAi) DemoCommunityAiAdapter() else UnavailableCommunityAiAdapter(),
            ).also {
                aiContainerRef = it
                startupTracer.mark("ai_ready")
            }
        }

    val ascendEngine: AscendEngine
        get() = ascendEngineRef ?: synchronized(ascendLock) {
            ascendEngineRef ?: AscendEngine(
                demoLabeledUsers = setOf(
                    "ath-1",
                    AscendDemo.INES,
                    AscendDemo.MARINA,
                    AscendDemo.TOMAS,
                ),
            ).also { engine ->
                ascendEngineRef = engine
                startupTracer.mark("ascend_ready")
            }
        }

    @Volatile private var gpsRouteStoreRef: GpsRouteStore? = null

    val gpsRouteStore: GpsRouteStore
        get() = gpsRouteStoreRef ?: synchronized(this) {
            gpsRouteStoreRef ?: RoomGpsRouteStore(CaptureRoomDatabase.create(this)).also {
                gpsRouteStoreRef = it
            }
        }

    val athleteContainer: AthleteContainer
        get() = athleteContainerRef ?: synchronized(athleteLock) {
            athleteContainerRef ?: DefaultAthleteContainer(
                container,
                sportsContainer,
                geoContainer,
                telemetryContainer,
                aiContainer,
                fitness = DefaultFitnessContainer(
                    this,
                    userId = {
                        com.fitconnect.android.athlete.data.LocalAthleteRepository.ATHLETE_ID
                    },
                    keyValueStore = container.keyValueStore,
                ),
                ascend = ascendEngine,
                guidedWorkout = guidedWorkout,
                gpsRouteStore = gpsRouteStore,
                appContext = this,
            ).also {
                athleteContainerRef = it
                startupTracer.mark("athlete_ready")
            }
        }

    val coachContainer: CoachContainer
        get() = coachContainerRef ?: synchronized(coachLock) {
            coachContainerRef ?: DefaultCoachContainer(
                container, sportsContainer, geoContainer, telemetryContainer, aiContainer,
                ascend = ascendEngine,
            ).also {
                coachContainerRef = it
                startupTracer.mark("coach_ready")
            }
        }

    override fun onCreate() {
        super.onCreate()
        if (BuildConfig.DEBUG && BuildConfig.APP_ENV == "demo") {
            com.fitconnect.android.athlete.ui.feed.FeedLiveRefresh.intervalMs = 3_000L
        }
        // LOCAL_DEMO metric fallbacks only in debug + local demo auth (release forces ALLOW_LOCAL_AUTH=false).
        com.fitconnect.android.athlete.demo.AthleteContentResolver.allowLocalDemoContent =
            BuildConfig.DEBUG && BuildConfig.ALLOW_LOCAL_AUTH
        val config = AppConfig(
            environment = if (BuildConfig.DEBUG) AppEnvironment.DEBUG else AppEnvironment.PRODUCTION,
            apiBaseUrl = BuildConfig.API_BASE_URL,
            supabaseUrl = BuildConfig.SUPABASE_URL.takeIf { it.isNotBlank() },
            supabaseAnonKey = BuildConfig.SUPABASE_ANON_KEY.takeIf { it.isNotBlank() },
            isDebuggable = BuildConfig.DEBUG,
            visualQaChromeDiet = true,
            allowLocalAuth = BuildConfig.ALLOW_LOCAL_AUTH,
            firebaseAuthConfigured = BuildConfig.FIREBASE_CONFIGURED,
            googleWebClientId = BuildConfig.GOOGLE_WEB_CLIENT_ID.takeIf { it.isNotBlank() },
            fcmConfigured = BuildConfig.FCM_CONFIGURED,
            releaseChannel = BuildConfig.RELEASE_CHANNEL,
            versionName = BuildConfig.VERSION_NAME,
            versionCode = BuildConfig.VERSION_CODE,
        )
        if (BuildConfig.FIREBASE_CONFIGURED) {
            FirebaseBootstrap.start(this)
        }
        container = DefaultAppContainer(
            this,
            config,
            enforceProductionConfig = BuildConfig.ENFORCE_PROD_CONFIG,
            notificationOverride = { log ->
                if (BuildConfig.FCM_CONFIGURED) {
                    com.fitconnect.android.push.FcmNotificationGateway(
                        this@FitConnectApplication,
                        log,
                        api = { container.apiClient },
                    )
                } else {
                    null
                }
            },
            identityAuthOverride = { platform ->
                if (!BuildConfig.FIREBASE_CONFIGURED) {
                    null
                } else {
                    com.fitconnect.android.foundation.auth.FirebaseAuthRepository(
                        gateway = com.fitconnect.android.auth.AndroidFirebaseAuthGateway(),
                        sessionStore = platform.sessionStore,
                        logger = platform.logger,
                        isolation = platform.accountIsolation,
                        keyValueStore = platform.keyValueStore,
                        connectivity = platform.connectivity,
                        identityRemote = platform.identityRemote,
                        credentialClearer = {
                            androidx.credentials.CredentialManager.create(this@FitConnectApplication)
                                .clearCredentialState(androidx.credentials.ClearCredentialStateRequest())
                        },
                    )
                }
            },
        )
        startupTracer.mark("foundation_ready")
        registerOfflineHandlers()
        CrashHandler(
            container.logger,
            reporter = if (BuildConfig.FIREBASE_CONFIGURED) FirebaseCrashReporter() else null,
        ).install()
        container.connectivity.start()
        container.lifecycle.start()
        startupTracer.mark("shell_ready")
        com.fitconnect.android.sync.BackgroundWorkScheduler.register(this)
        runCatching {
            Wearable.getCapabilityClient(this).addLocalCapability(WearPaths.CAPABILITY)
        }
        // Demo telemetry is opt-in via debug flag — never auto-sync on every cold start.
        if (BuildConfig.DEBUG && shouldBootstrapDemoTelemetry()) {
            appScope.launch { bootstrapDemoTelemetry() }
        }
        container.logger.i(
            "FitConnectApplication",
            "shell ready marks=${startupTracer.snapshot().joinToString { "${it.name}:${it.elapsedMs}ms" }}",
        )
    }

    fun ingestWearMessage(path: String, data: ByteArray) {
        if (path != WearPaths.TELEMETRY_LIVE && path != WearPaths.TELEMETRY_BATCH) return
        val result = telemetryContainer.wearInbox.ingest(data.toString(Charsets.UTF_8))
        when (result) {
            com.fitconnect.android.telemetry.wear.WearIngestResult.ACCEPTED ->
                telemetryContainer.wearDiagnostics.record(WatchDiagEvent.TELEMETRY_SAMPLE)
            com.fitconnect.android.telemetry.wear.WearIngestResult.DUPLICATE,
            com.fitconnect.android.telemetry.wear.WearIngestResult.REJECTED -> Unit
        }
    }

    private fun shouldBootstrapDemoTelemetry(): Boolean = false

    private fun registerOfflineHandlers() {
        // WAVE 3: HTTP flush on reconnect — never local-ack as if the server saw the mutation.
        // Touch geo early so durable booking store exists for sync ack hooks.
        val geo = geoContainer
        AthleteOfflineHandlers.register(
            registry = container.offlineExecutor,
            api = container.apiClient,
            logger = container.logger,
            onBookingCreateSynced = { work, responseJson ->
                BookingStoreSyncHooks.onAthleteCreateSynced(
                    store = geo.bookingStore,
                    offline = geo.offline,
                    work = work,
                    responseJson = responseJson,
                )
            },
        )
        CoachOfflineHandlers.register(
            registry = container.offlineExecutor,
            api = container.apiClient,
            logger = container.logger,
            onBookingActionSynced = { work, action ->
                BookingStoreSyncHooks.onCoachActionSynced(
                    store = geo.bookingStore,
                    offline = geo.offline,
                    work = work,
                    action = action,
                )
            },
        )
        WorkoutSyncHandlers.register(
            registry = container.offlineExecutor,
            api = container.apiClient,
            ascend = container.ascendRemote,
            logger = container.logger,
        )
        OutdoorSyncHandlers.register(
            registry = container.offlineExecutor,
            api = container.apiClient,
            ascend = container.ascendRemote,
            logger = container.logger,
        )
    }

    private suspend fun bootstrapDemoTelemetry() {
        val athleteId = "ath-1"
        val deviceCenter = telemetryContainer.deviceCenter
        deviceCenter.connect(athleteId, ProviderId.HEALTH_CONNECT)
        deviceCenter.syncNow(athleteId, ProviderId.HEALTH_CONNECT)
        deviceCenter.connect("a1", ProviderId.HEALTH_CONNECT)
        deviceCenter.syncNow("a1", ProviderId.HEALTH_CONNECT)
        telemetryContainer.privacy.shareWithCoach(
            athleteId = "a1",
            coachId = "coach-1",
            metrics = setOf(
                MetricType.HRV,
                MetricType.SLEEP,
                MetricType.RECOVERY,
                MetricType.RESTING_HEART_RATE,
                MetricType.TRAINING_LOAD,
            ),
            actorId = "a1",
        )
        val bridge = telemetryContainer.sportsBridge
        bridge.recentWorkouts(athleteId, days = 14).forEach { workout ->
            val sportId = sportsContainer.registry.discover(workout.sportKey).firstOrNull()?.id ?: return@forEach
            bridge.sessionMetrics(athleteId, workout).forEach { (metric, value) ->
                sportsContainer.metrics.record(
                    MetricSample(
                        sportId = sportId,
                        key = metric.name.lowercase(),
                        value = value,
                        recordedAtEpochMs = workout.start.epochMs,
                        source = "telemetry",
                    ),
                )
            }
        }
    }
}
