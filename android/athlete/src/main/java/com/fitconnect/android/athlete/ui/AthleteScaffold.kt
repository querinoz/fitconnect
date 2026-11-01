package com.fitconnect.android.athlete.ui

import androidx.compose.material.icons.outlined.ShowChart

import androidx.compose.material.icons.outlined.FitnessCenter

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.DynamicFeed
import androidx.compose.material.icons.filled.Map
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.outlined.Dashboard
import androidx.compose.material.icons.outlined.DynamicFeed
import androidx.compose.material.icons.outlined.Map
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.FabPosition
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import android.content.Intent
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.LocalActivity
import androidx.core.util.Consumer
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.athlete.di.AthleteContainer
import com.fitconnect.android.athlete.domain.resolvePatentStatus
import com.fitconnect.android.athlete.navigation.AthleteDest
import com.fitconnect.android.athlete.navigation.AthleteNavHost
import com.fitconnect.android.athlete.ui.menu.AthleteMaisMenu
import com.fitconnect.android.capture.LiveActivityPhase
import com.fitconnect.android.design.EliteSurfaceAtmosphere
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.design.EliteSurfaceInstrument
import com.fitconnect.android.designui.atmosphere.LocalAtmosphereMotionScale
import com.fitconnect.android.designui.atmosphere.LocalHoneycombEmptyBoost
import com.fitconnect.android.designui.components.EliteHexatar
import com.fitconnect.android.designui.components.EliteHexatarHeader
import com.fitconnect.android.designui.components.EliteNavItem
import com.fitconnect.android.designui.components.EliteNavRail
import com.fitconnect.android.designui.components.EliteOfflineBanner
import com.fitconnect.android.designui.components.EliteTierBadge
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.navigationBarsPadding
import com.fitconnect.android.athlete.ui.menu.AthleteMaisSheet
import com.fitconnect.android.designui.zenith.ZenithAtmosphere
import com.fitconnect.android.designui.zenith.ZenithBarItem
import com.fitconnect.android.designui.zenith.ZenithBottomBar
import com.fitconnect.android.designui.zenith.ZenithBottomBarReserve
import com.fitconnect.android.designui.zenith.ZenithRadialItem
import com.fitconnect.android.designui.zenith.ZenithRadialMenu
import com.fitconnect.android.designui.zenith.rememberZenithBackdrop
import com.fitconnect.android.designui.zenith.zenithBackdropSource
import com.fitconnect.android.designui.R as DesignR
import com.fitconnect.android.designui.neumorphic.EosPremiumHeader
import com.fitconnect.android.designui.neumorphic.EosTrainActionFab
import com.fitconnect.android.foundation.a11y.Accessibility
import com.fitconnect.android.designui.identity.PatentSignals
import com.fitconnect.android.designui.identity.PatentStatus
import com.fitconnect.android.designui.theme.LocalHoneycombIntensity
import com.fitconnect.android.designui.theme.toColor
import com.fitconnect.android.foundation.authz.UserRole
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.foundation.theme.HoneycombIntensity
import com.fitconnect.ascend.domain.StreakKind
import java.time.LocalTime
import java.time.format.DateTimeFormatter

val LocalAthleteContainer = staticCompositionLocalOf<AthleteContainer> {
    error("AthleteContainer not provided")
}

val LocalAthleteSignOut = staticCompositionLocalOf<() -> Unit> {
    error("Sign-out handler not provided")
}

val LocalAthleteModeSwitch = staticCompositionLocalOf<(UserRole) -> Unit> {
    error("Mode-switch handler not provided")
}

class AthleteHeaderController {
    var onScrollToTop: () -> Unit = {}
    var onGoHome: () -> Unit = {}
}

val LocalAthleteHeaderController = staticCompositionLocalOf { AthleteHeaderController() }

val LocalAthletePatentStatus = staticCompositionLocalOf { PatentStatus.none() }

/**
 * Full-height overlays drawn inside a tab (the Feed "Descobrir" sheet) report here, so the
 * scaffold hides the floating "Mais" pill instead of drawing it on top of them.
 */
class AthleteOverlayState {
    var sideSheetOpen by mutableStateOf(false)
}

val LocalAthleteOverlayState = staticCompositionLocalOf<AthleteOverlayState?> { null }

@Composable
fun AthleteOsApp(
    container: AthleteContainer,
    onSignedOut: () -> Unit = {},
    onActiveModeChange: (UserRole) -> Unit = {},
) {
    val navController = rememberNavController()
    val activity = checkNotNull(LocalActivity.current) as ComponentActivity
    // Consume pending nested athlete deep links (shell lands on HOME first).
    LaunchedEffect(navController) {
        fun tryHandle(uri: android.net.Uri?) {
            if (uri == null) return
            val path = uri.path.orEmpty()
            if (!path.contains("athlete")) return
            navController.handleDeepLink(Intent(Intent.ACTION_VIEW, uri))
            com.fitconnect.android.foundation.navigation.DeepLinkInbox.clearIf(uri)
        }
        tryHandle(com.fitconnect.android.foundation.navigation.DeepLinkInbox.peek())
        com.fitconnect.android.foundation.navigation.DeepLinkInbox.uris.collect { uri ->
            tryHandle(uri)
        }
    }
    DisposableEffect(navController, activity) {
        val listener = Consumer<Intent> { intent ->
            navController.handleDeepLink(intent)
            intent.data?.let { com.fitconnect.android.foundation.navigation.DeepLinkInbox.clearIf(it) }
        }
        activity.addOnNewIntentListener(listener)
        onDispose { activity.removeOnNewIntentListener(listener) }
    }
    val backStack by navController.currentBackStackEntryAsState()
    val current = backStack?.destination?.route
    val online by container.platform.connectivity.online.collectAsState()
    val wearEnvelope by container.telemetry.wearInbox.lastEnvelope.collectAsState()
    val honeycomb by container.platform.themeSettings.observeHoneycomb()
        .collectAsState(initial = HoneycombIntensity.SUBTLE)
    val live by container.liveActivity.state.collectAsState()
    val emptyBoost = remember { mutableStateOf(false) }
    val motionScale = remember { mutableFloatStateOf(1f) }
    val sessionActive = live.phase != LiveActivityPhase.IDLE &&
        live.phase != LiveActivityPhase.ENDED
    motionScale.floatValue = if (sessionActive) {
        EliteSurfaceAtmosphere.HONEYCOMB_SESSION_SCALE
    } else {
        1f
    }
    val hideNav = current?.startsWith("athlete/training/") == true ||
        current == AthleteDest.FIGHT.route ||
        (current == AthleteDest.ACTIVITY.route && live.phase != LiveActivityPhase.IDLE)
    val onBottomTab = AthleteDest.bottomTabs.any { it.route == current } ||
        current == AthleteDest.HOME.route ||
        current == AthleteDest.VAULT.route ||
        current == AthleteDest.COMMUNITY.route
    val showHeader = onBottomTab && !hideNav &&
        current != AthleteDest.FEED.route &&
        current != AthleteDest.MAP.route &&
        current != AthleteDest.COMMUNITY.route &&
        current != AthleteDest.DASHBOARD.route &&
        current != AthleteDest.HOME.route &&
        current != AthleteDest.ASCEND.route &&
        current != AthleteDest.VAULT.route
    val hideHoneycomb = current == AthleteDest.ASCEND.route ||
        current == AthleteDest.VAULT.route ||
        current == AthleteDest.FEED.route ||
        current == AthleteDest.COMMUNITY.route
    var cacheStamp by remember { mutableStateOf<String?>(null) }
    var pendingOffline by remember { mutableStateOf(0) }
    var patentStatus by remember { mutableStateOf(PatentStatus.none()) }
    var headerName by remember { mutableStateOf("Athlete") }
    var headerAthleteId by remember { mutableStateOf("") }
    var streakDays by remember { mutableStateOf<Int?>(null) }
    val headerController = remember { AthleteHeaderController() }
    val density = LocalDensity.current
    val headerHeight = EliteSurfaceInstrument.HEADER_DP.dp
    val headerLimitPx = with(density) { -headerHeight.toPx() }
    var headerOffsetPx by remember { mutableFloatStateOf(0f) }
    val headerConnection = remember(headerLimitPx) {
        object : NestedScrollConnection {
            override fun onPreScroll(available: Offset, source: NestedScrollSource): Offset {
                val next = (headerOffsetPx + available.y).coerceIn(headerLimitPx, 0f)
                val consumed = next - headerOffsetPx
                headerOffsetPx = next
                return Offset(0f, consumed)
            }
        }
    }
    val headerCollapse = if (headerLimitPx == 0f) {
        0f
    } else {
        (headerOffsetPx / headerLimitPx).coerceIn(0f, 1f)
    }
    LaunchedEffect(current) {
        headerOffsetPx = 0f
    }
    LaunchedEffect(online) {
        if (!online && cacheStamp == null) {
            cacheStamp = LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm"))
        }
        if (online) {
            cacheStamp = null
            pendingOffline = 0
        } else {
            while (true) {
                pendingOffline = container.platform.offline.pendingCount()
                kotlinx.coroutines.delay(2_000)
            }
        }
    }
    LaunchedEffect(wearEnvelope) {
        wearEnvelope?.let { container.liveCoordinator.onRemoteEnvelope(it) }
    }
    LaunchedEffect(current) {
        val sessions = (container.athleteRepository.sessions() as? AppResult.Ok)?.value.orEmpty()
        val athleteId = container.platform.sessionStore.canonicalAthleteId()
        headerAthleteId = athleteId
        val snap = container.ascend.snapshot(athleteId)
        val streak = snap.streaks.firstOrNull { it.kind == StreakKind.PERFORMANCE }?.days ?: 0
        streakDays = streak.takeIf { it > 0 }
        val profile = (container.athleteRepository.profile() as? AppResult.Ok)?.value
        headerName = profile?.displayName ?: "Athlete"
        // Account history (server): a fresh install has no local sessions, so the patent read
        // "ainda sem patente" next to Nivel 9. Use whichever source has more evidence.
        var serverSessions = 0
        var serverStreak = 0
        if (!container.platform.sessionStore.snapshot().isLocalDemo) {
            (container.platform.apiClient.get("/api/v1/ascend/summary") as? AppResult.Ok)?.value?.let { body ->
                serverSessions = runCatching { org.json.JSONObject(body).optJSONObject("performance")?.optInt("sessions28d") ?: 0 }.getOrDefault(0)
            }
            (container.platform.apiClient.get("/api/v1/ascend/progression") as? AppResult.Ok)?.value?.let { body ->
                serverStreak = runCatching { org.json.JSONObject(body).getJSONObject("progression").optInt("streakDays") }.getOrDefault(0)
            }
        }
        if (streakDays == null && serverStreak > 0) streakDays = serverStreak
        patentStatus = resolvePatentStatus(
            container.platform.keyValueStore,
            PatentSignals(sessionCount = maxOf(sessions.size, serverSessions), streakDays = maxOf(streak, serverStreak)),
        )
    }

    fun goHome() {
        navController.navigate(AthleteDest.FEED.route) {
            popUpTo(navController.graph.findStartDestination().id) { saveState = true }
            launchSingleTop = true
            restoreState = true
        }
    }
    headerController.onGoHome = { goHome() }

    val widthDp = LocalConfiguration.current.screenWidthDp
    val compact = widthDp < 600
    val expandedRail = widthDp >= 1240
    val useRail = !compact
    val tabLabels = AthleteDest.bottomTabs.associateWith { stringResource(it.labelRes) }
    val trainFabLabel = stringResource(R.string.athlete_nav_train_fab)
    val trainA11y = stringResource(R.string.athlete_nav_train_a11y)
    val notificationsA11y = stringResource(R.string.athlete_a11y_notifications)
    // Rail (tablet / landscape) mirrors the Zenith bar (t72u): Feed, Mapa, TRAIN, Ascend, Perfil.
    val railTrainLabel = stringResource(R.string.zenith_bar_train)
    val railMapLabel = stringResource(R.string.zenith_bar_map)
    fun railNav(route: String) {
        navController.navigate(route) {
            popUpTo(navController.graph.findStartDestination().id) { saveState = true }
            launchSingleTop = true
            restoreState = true
        }
    }
    val navItems = listOf(
        EliteNavItem(
            label = tabLabels.getValue(AthleteDest.FEED),
            icon = Icons.Outlined.DynamicFeed,
            selected = current == AthleteDest.FEED.route || current == AthleteDest.COMMUNITY.route,
            onClick = { railNav(AthleteDest.FEED.route) },
            testTag = "athlete_tab_feed",
        ),
        EliteNavItem(
            label = railMapLabel,
            icon = Icons.Outlined.Map,
            selected = current == AthleteDest.MAP.route || current == AthleteDest.DISCOVER.route,
            onClick = { railNav(AthleteDest.MAP.route) },
            testTag = "athlete_tab_map",
        ),
        EliteNavItem(
            label = railTrainLabel,
            icon = Icons.Outlined.FitnessCenter,
            selected = current == AthleteDest.ACTIVITY.route,
            onClick = { navController.navigate(AthleteDest.ACTIVITY.route) { launchSingleTop = true } },
            testTag = "athlete_tab_train",
        ),
        EliteNavItem(
            label = tabLabels.getValue(AthleteDest.DASHBOARD),
            icon = Icons.Outlined.ShowChart,
            selected = current == AthleteDest.DASHBOARD.route || current == AthleteDest.ASCEND.route || current == AthleteDest.HOME.route,
            onClick = { railNav(AthleteDest.DASHBOARD.route) },
            testTag = "athlete_tab_ascend",
        ),
        EliteNavItem(
            label = tabLabels.getValue(AthleteDest.PROFILE),
            icon = Icons.Outlined.Person,
            selected = current == AthleteDest.PROFILE.route || current == AthleteDest.SETTINGS.route,
            onClick = { railNav(AthleteDest.PROFILE.route) },
            testTag = "athlete_tab_profile",
        ),
    )

    val backdrop = rememberZenithBackdrop()
    var maisOpen by AthleteFullMenu.open
    var radialOpen by remember { mutableStateOf(false) }
    LaunchedEffect(current) {
        maisOpen = false
        radialOpen = false
    }
    val barTrainLabel = stringResource(R.string.zenith_bar_train)
    val barTrainA11y = stringResource(R.string.zenith_bar_train_a11y)
    val maisLabel = stringResource(R.string.athlete_menu_trigger)
    val barMapLabel = stringResource(R.string.zenith_bar_map)
    val personaA11y = stringResource(R.string.zenith_persona_a11y)
    val personaLongPressLabel = stringResource(R.string.zenith_persona_long_press)
    val radialDismiss = stringResource(R.string.zenith_radial_dismiss)
    val trainSelected = current == AthleteDest.ACTIVITY.route ||
        current == AthleteDest.WORKOUT.route ||
        current == AthleteDest.FIGHT.route ||
        current == AthleteDest.SPORT_SELECTOR.route ||
        current == AthleteDest.TRAIN_PLAN.route
    fun navigateTab(route: String) {
        navController.navigate(route) {
            popUpTo(navController.graph.findStartDestination().id) { saveState = true }
            launchSingleTop = true
            restoreState = true
        }
    }
    val radialSpecs = listOf(
        Triple(R.string.zenith_radial_train, DesignR.drawable.ph_barbell, AthleteDest.ACTIVITY),
        Triple(R.string.zenith_radial_nutrition, DesignR.drawable.ph_fork_knife, AthleteDest.NUTRITION),
        Triple(R.string.zenith_radial_sleep, DesignR.drawable.ph_moon, AthleteDest.SLEEP),
        Triple(R.string.zenith_radial_settings, DesignR.drawable.ph_gear, AthleteDest.SETTINGS),
        Triple(R.string.zenith_radial_insights, DesignR.drawable.ph_chart_bar, AthleteDest.DASHBOARD),
        Triple(R.string.zenith_radial_recovery, DesignR.drawable.ph_heart, AthleteDest.RECOVERY),
    )
    val radialItems = radialSpecs.map { (label, icon, dest) ->
        ZenithRadialItem(
            label = stringResource(label),
            icon = icon,
            testTag = "zenith_radial_${dest.name.lowercase()}",
            onClick = { navController.navigate(dest.route) { launchSingleTop = true } },
        )
    }
    val overlayState = remember { AthleteOverlayState() }
    CompositionLocalProvider(
        LocalAthleteOverlayState provides overlayState,
        LocalAthleteContainer provides container,
        LocalAthleteSignOut provides onSignedOut,
        LocalAthleteModeSwitch provides onActiveModeChange,
        // Canva fidelity: no honeycomb/logo pattern on any athlete screen.
        LocalHoneycombIntensity provides HoneycombIntensity.OFF,
        LocalHoneycombEmptyBoost provides emptyBoost,
        LocalAtmosphereMotionScale provides motionScale,
        LocalAthleteHeaderController provides headerController,
        LocalAthletePatentStatus provides patentStatus,
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(EliteSurfaceColors.FLOOR.toColor()),
        ) {
          // Everything in this box is the backdrop the glass bar blurs (Zenith depth layer 1 + content).
          Box(modifier = Modifier.fillMaxSize().zenithBackdropSource(backdrop)) {
            // Canva: plain Floor. No video, honeycomb or logo pattern behind the screens.
            ZenithAtmosphere()
            Scaffold(
                modifier = Modifier
                    .fillMaxSize()
                    .testTag("athlete_os")
                    .then(
                        if (showHeader) {
                            Modifier.nestedScroll(headerConnection)
                        } else {
                            Modifier
                        },
                    ),
                containerColor = Color.Transparent,
                contentWindowInsets = WindowInsets.safeDrawing.only(
                    WindowInsetsSides.Horizontal + WindowInsetsSides.Top,
                ),
                topBar = {
                    // Only emit a top bar when it has content: an empty Column still counts as a
                    // top bar for Material3 Scaffold, which then drops the status-bar inset and
                    // screens without the premium header drew under the status bar.
                    if (!online || showHeader) Column(modifier = Modifier.fillMaxWidth().statusBarsPadding()) {
                        if (!online) {
                            EliteOfflineBanner(
                                cacheLabel = cacheStamp?.let { stringResource(R.string.athlete_offline_cache, it) } ?: stringResource(R.string.athlete_offline_cache_unavailable),
                                pendingCount = pendingOffline,
                                modifier = Modifier.testTag("athlete_offline_banner"),
                            )
                        }
                        if (showHeader) {
                            EosPremiumHeader(
                                onLogoTap = {
                                    if (current == AthleteDest.FEED.route) {
                                        headerController.onScrollToTop()
                                    } else {
                                        goHome()
                                    }
                                },
                                trailing = {
                                    IconButton(
                                        onClick = {
                                            navController.navigate(AthleteDest.NOTIFICATIONS.route)
                                        },
                                        modifier = Modifier.size(Accessibility.MIN_TOUCH_TARGET_DP.dp),
                                    ) {
                                        Icon(
                                            imageVector = Icons.Outlined.Notifications,
                                            contentDescription = notificationsA11y,
                                            tint = EliteSurfaceColors.INSTRUMENT_MUTED.toColor(),
                                        )
                                    }
                                    Box {
                                        EliteHexatar(
                                            userId = headerAthleteId.ifBlank { headerName },
                                            contentDescription = headerName,
                                            diameter = EliteHexatarHeader,
                                        )
                                        EliteTierBadge(
                                            rank = patentStatus.rank,
                                            modifier = Modifier.align(Alignment.BottomEnd),
                                        )
                                    }
                                },
                            )
                        }
                    }
                },
                bottomBar = {
                    if (!hideNav && !useRail) {
                        // Room for the floating Canva 02 bar drawn above the scaffold.
                        Spacer(
                            modifier = Modifier
                                .navigationBarsPadding()
                                .height(ZenithBottomBarReserve)
                                .testTag("athlete_bottom_nav"),
                        )
                    }
                },
                floatingActionButton = {
                    if (!hideNav && useRail) {
                        EosTrainActionFab(
                            onClick = {
                                navController.navigate(AthleteDest.ACTIVITY.route)
                            },
                            selected = current == AthleteDest.ACTIVITY.route ||
                                current == AthleteDest.WORKOUT.route ||
                                current == AthleteDest.FIGHT.route,
                            modifier = Modifier.testTag("athlete_train_fab"),
                        )
                    }
                },
                floatingActionButtonPosition = FabPosition.Center,
                content = { padding ->
                    Row(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(padding),
                    ) {
                        if (!hideNav && useRail) {
                            EliteNavRail(
                                items = navItems,
                                expanded = expandedRail,
                                modifier = Modifier.testTag("athlete_nav_rail"),
                            )
                        }
                        Box(
                            modifier = Modifier.weight(1f),
                            content = { AthleteNavHost(navController = navController) },
                        )
                    }
                },
            )
          }
            if (!hideNav && !useRail && !overlayState.sideSheetOpen) {
                // Bar v3 (owner decision 30): Feed · Mapa · TRAIN (centre) · Ascend · Perfil. Opaque, no
                // floating Persona: Persona stays reachable from Perfil → Menu completo and contextual entries.
                ZenithBottomBar(
                    items = listOf(
                        ZenithBarItem(
                            label = tabLabels.getValue(AthleteDest.FEED),
                            icon = DesignR.drawable.ph_newspaper,
                            iconSelected = DesignR.drawable.ph_newspaper_fill,
                            selected = current == AthleteDest.FEED.route || current == AthleteDest.COMMUNITY.route,
                            testTag = "athlete_tab_feed",
                            onClick = { navigateTab(AthleteDest.FEED.route) },
                        ),
                        ZenithBarItem(
                            label = barMapLabel,
                            icon = DesignR.drawable.ph_map_trifold,
                            iconSelected = DesignR.drawable.ph_map_trifold_fill,
                            selected = current == AthleteDest.MAP.route,
                            testTag = "athlete_tab_map",
                            onClick = { navigateTab(AthleteDest.MAP.route) },
                        ),
                        ZenithBarItem(
                            label = barTrainLabel,
                            icon = DesignR.drawable.ph_barbell,
                            iconSelected = DesignR.drawable.ph_barbell_fill,
                            selected = trainSelected,
                            testTag = "athlete_tab_train",
                            onClick = { navController.navigate(AthleteDest.ACTIVITY.route) { launchSingleTop = true } },
                            primary = true,
                            contentDescription = barTrainA11y,
                        ),
                        ZenithBarItem(
                            label = tabLabels.getValue(AthleteDest.DASHBOARD),
                            icon = DesignR.drawable.ph_chart_line_up,
                            iconSelected = DesignR.drawable.ph_chart_line_up_fill,
                            selected = current == AthleteDest.DASHBOARD.route || current == AthleteDest.ASCEND.route,
                            testTag = "athlete_tab_ascend",
                            onClick = { navigateTab(AthleteDest.DASHBOARD.route) },
                        ),
                        ZenithBarItem(
                            label = tabLabels.getValue(AthleteDest.PROFILE),
                            icon = DesignR.drawable.ph_user,
                            iconSelected = DesignR.drawable.ph_user_fill,
                            selected = current == AthleteDest.PROFILE.route || current == AthleteDest.SETTINGS.route,
                            testTag = "athlete_tab_profile",
                            onClick = { navigateTab(AthleteDest.PROFILE.route) },
                        ),
                    ),
                    modifier = Modifier.align(Alignment.BottomCenter),
                )
            }
            // System back closes the radial instead of leaving the app.
            BackHandler(enabled = radialOpen) { radialOpen = false }
            if (radialOpen) {
                ZenithRadialMenu(
                    items = radialItems,
                    dismissLabel = radialDismiss,
                    onDismiss = { radialOpen = false },
                    onOrbClick = { navController.navigate(AthleteDest.AI.route) { launchSingleTop = true } },
                )
            }
            if (maisOpen) {
                // Full athlete menu, same list and groups as the web "Mais" sheet.
                AthleteMaisSheet(
                    currentRoute = current,
                    onDismiss = { maisOpen = false },
                    onNavigate = { route ->
                        maisOpen = false
                        navController.navigate(route) { launchSingleTop = true }
                    },
                    aboveBar = if (!hideNav && !useRail) ZenithBottomBarReserve else null,
                )
            }
        }
    }
}
