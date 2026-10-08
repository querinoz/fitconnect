package com.fitconnect.android.athlete.ui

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
import com.fitconnect.android.designui.atmosphere.HoneycombAtmosphere
import com.fitconnect.android.designui.atmosphere.LocalAtmosphereMotionScale
import com.fitconnect.android.designui.atmosphere.LocalHoneycombEmptyBoost
import com.fitconnect.android.designui.components.EliteCinematicBackground
import com.fitconnect.android.designui.components.EliteHexatar
import com.fitconnect.android.designui.components.EliteHexatarHeader
import com.fitconnect.android.designui.components.EliteNavItem
import com.fitconnect.android.designui.components.EliteNavRail
import com.fitconnect.android.designui.components.EliteOfflineBanner
import com.fitconnect.android.designui.components.EliteTierBadge
import com.fitconnect.android.designui.neumorphic.EosPremiumBottomNavigation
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
        patentStatus = resolvePatentStatus(
            container.platform.keyValueStore,
            PatentSignals(sessionCount = sessions.size, streakDays = streak),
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
    val navItems = AthleteDest.bottomTabs.map { dest ->
        val selected = current?.startsWith(dest.route) == true ||
            (dest == AthleteDest.PROFILE && current == AthleteDest.SETTINGS.route) ||
            (dest == AthleteDest.DASHBOARD && current == AthleteDest.HOME.route) ||
            (dest == AthleteDest.MAP && current == AthleteDest.DISCOVER.route) ||
            (dest == AthleteDest.FEED && current == AthleteDest.COMMUNITY.route)
        EliteNavItem(
            label = tabLabels.getValue(dest),
            icon = when (dest) {
                AthleteDest.FEED -> if (selected) Icons.Filled.DynamicFeed else Icons.Outlined.DynamicFeed
                AthleteDest.MAP -> if (selected) Icons.Filled.Map else Icons.Outlined.Map
                AthleteDest.DASHBOARD -> if (selected) Icons.Filled.Dashboard else Icons.Outlined.Dashboard
                AthleteDest.PROFILE -> if (selected) Icons.Filled.Person else Icons.Outlined.Person
                else -> Icons.Outlined.DynamicFeed
            },
            selected = selected,
            onClick = {
                navController.navigate(dest.route) {
                    popUpTo(navController.graph.findStartDestination().id) {
                        saveState = true
                    }
                    launchSingleTop = true
                    restoreState = true
                }
            },
            testTag = "athlete_tab_${dest.name.lowercase()}",
        )
    }

    val overlayState = remember { AthleteOverlayState() }
    CompositionLocalProvider(
        LocalAthleteOverlayState provides overlayState,
        LocalAthleteContainer provides container,
        LocalAthleteSignOut provides onSignedOut,
        LocalAthleteModeSwitch provides onActiveModeChange,
        LocalHoneycombIntensity provides if (hideHoneycomb) HoneycombIntensity.OFF else honeycomb,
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
            if (current == AthleteDest.DASHBOARD.route || current == AthleteDest.HOME.route) {
                EliteCinematicBackground(videoResId = R.raw.demo_motion_clip, alpha = 0.28f)
            }
            if (!hideHoneycomb) {
                HoneycombAtmosphere(strokeColor = MaterialTheme.colorScheme.primary)
            }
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
                    Column(modifier = Modifier.fillMaxWidth()) {
                        if (!online) {
                            EliteOfflineBanner(
                                cacheLabel = cacheStamp?.let { "CACHE $it" } ?: "CACHE UNAVAILABLE",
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
                        EosPremiumBottomNavigation(
                            modifier = Modifier.testTag("athlete_bottom_nav"),
                            items = navItems,
                            trainLabel = trainFabLabel,
                            trainContentDescription = trainA11y,
                            onTrainClick = {
                                navController.navigate(AthleteDest.ACTIVITY.route)
                            },
                            trainSelected = current == AthleteDest.ACTIVITY.route ||
                                current == AthleteDest.WORKOUT.route ||
                                current == AthleteDest.FIGHT.route ||
                                current == AthleteDest.NUTRITION.route,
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
            if (!hideNav && !useRail && !overlayState.sideSheetOpen) {
                // Full athlete menu, same list and groups as the web "Mais" sheet.
                AthleteMaisMenu(
                    currentRoute = current,
                    onNavigate = { route ->
                        navController.navigate(route) { launchSingleTop = true }
                    },
                    modifier = Modifier.align(Alignment.BottomStart),
                )
            }
        }
    }
}
