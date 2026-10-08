package com.fitconnect.android.coach.ui

import android.content.Intent
import androidx.activity.ComponentActivity
import androidx.activity.compose.LocalActivity
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.DynamicFeed
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.TripOrigin
import androidx.compose.material.icons.outlined.Dashboard
import androidx.compose.material.icons.outlined.DynamicFeed
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.TripOrigin
import androidx.compose.material3.FabPosition
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.testTag
import androidx.core.util.Consumer
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.fitconnect.android.coach.di.CoachContainer
import com.fitconnect.android.coach.navigation.CoachDest
import com.fitconnect.android.coach.navigation.CoachNavHost
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.designui.components.EliteNavItem
import com.fitconnect.android.designui.components.EliteNavRail
import com.fitconnect.android.designui.components.EliteOfflineBanner
import com.fitconnect.android.designui.neumorphic.EosTrainActionFab
import com.fitconnect.android.designui.theme.toColor
import com.fitconnect.android.designui.zenith.ZenithBarItem
import com.fitconnect.android.designui.zenith.ZenithBottomBar
import com.fitconnect.android.designui.zenith.ZenithBottomBarReserve
import com.fitconnect.android.designui.zenith.ZenithPersonaButton
import com.fitconnect.android.designui.zenith.rememberZenithBackdrop
import com.fitconnect.android.designui.zenith.zenithBackdropSource
import com.fitconnect.android.designui.R as DesignR
import kotlinx.coroutines.delay
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R

val LocalCoachContainer = staticCompositionLocalOf<CoachContainer> {
    error("CoachContainer not provided")
}

val LocalCoachSignOut = staticCompositionLocalOf<() -> Unit> {
    error("Sign-out handler not provided")
}

val LocalCoachModeSwitch = staticCompositionLocalOf<(com.fitconnect.android.foundation.authz.UserRole) -> Unit> {
    error("Mode-switch handler not provided")
}

@Composable
fun CoachOsApp(
    container: CoachContainer,
    onSignedOut: () -> Unit = {},
    onActiveModeChange: (com.fitconnect.android.foundation.authz.UserRole) -> Unit = {},
) {
    val navController = rememberNavController()
    val activity = checkNotNull(LocalActivity.current) as ComponentActivity
    // Consume pending nested coach deep links (shell lands on HOME first).
    LaunchedEffect(navController) {
        // Coach is a paid capability: without it, never render the Coach shell or its links.
        // Bounce to the Athlete shell; a pending coach link becomes the athlete Profile upsell.
        val capabilities = container.platform.sessionStore.capabilities()
        if (!capabilities.contains(com.fitconnect.android.foundation.authz.UserRole.COACH)) {
            val pending = com.fitconnect.android.foundation.navigation.DeepLinkInbox.peek()
            if (pending != null && pending.path.orEmpty().contains("coach")) {
                com.fitconnect.android.foundation.navigation.DeepLinkInbox.replacePending(
                    android.net.Uri.parse("fitconnect://app/athlete/profile"),
                )
            }
            onActiveModeChange(com.fitconnect.android.foundation.authz.UserRole.ATHLETE)
            return@LaunchedEffect
        }
        fun tryHandle(uri: android.net.Uri?) {
            if (uri == null) return
            val path = uri.path.orEmpty()
            if (!path.contains("coach")) return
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
    var pendingOffline by remember { mutableStateOf(0) }
    LaunchedEffect(online) {
        if (online) {
            pendingOffline = 0
        } else {
            while (true) {
                pendingOffline = container.platform.offline.pendingCount()
                delay(2_000)
            }
        }
    }

    val onBottomTab = CoachDest.bottomTabs.any { it.route == current } ||
        current == CoachDest.OVERVIEW.route ||
        current == CoachDest.INBOX.route ||
        current == CoachDest.ANALYTICS.route

    val widthDp = LocalConfiguration.current.screenWidthDp
    val compact = widthDp < 600
    val expandedRail = widthDp >= 1240
    val useRail = !compact

    val navItems = CoachDest.bottomTabs.map { dest ->
        val selected = current?.startsWith(dest.route) == true ||
            (dest == CoachDest.PROFILE && current == CoachDest.SETTINGS.route) ||
            (dest == CoachDest.DASHBOARD && current == CoachDest.OVERVIEW.route) ||
            (dest == CoachDest.ASCEND && current == CoachDest.ANALYTICS.route) ||
            (dest == CoachDest.FEED && current == CoachDest.INBOX.route)
        EliteNavItem(
            label = CoachCopy.destLabel(dest),
            icon = when (dest) {
                CoachDest.FEED -> if (selected) Icons.Filled.DynamicFeed else Icons.Outlined.DynamicFeed
                CoachDest.ASCEND -> if (selected) Icons.Filled.TripOrigin else Icons.Outlined.TripOrigin
                CoachDest.DASHBOARD -> if (selected) Icons.Filled.Dashboard else Icons.Outlined.Dashboard
                CoachDest.PROFILE -> if (selected) Icons.Filled.Person else Icons.Outlined.Person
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
            testTag = "coach_tab_${dest.name.lowercase()}",
        )
    }

    fun navigateTab(route: String) {
        navController.navigate(route) {
            popUpTo(navController.graph.findStartDestination().id) { saveState = true }
            launchSingleTop = true
            restoreState = true
        }
    }
    fun tabSelected(dest: CoachDest) = navItems.firstOrNull { it.testTag == "coach_tab_${dest.name.lowercase()}" }?.selected == true
    val backdrop = rememberZenithBackdrop()
    val personaA11y = stringResource(R.string.coach_persona_a11y)
    val personaLongPress = stringResource(R.string.coach_persona_long_press)
    // Bar v2 (owner decision 28): no centre TREINAR FAB; Sessions is a regular bar item.
    val barItems = listOf(
        ZenithBarItem(
            label = CoachCopy.destLabel(CoachDest.FEED),
            icon = DesignR.drawable.ph_newspaper,
            iconSelected = DesignR.drawable.ph_newspaper_fill,
            selected = tabSelected(CoachDest.FEED),
            testTag = "coach_tab_feed",
            onClick = { navigateTab(CoachDest.FEED.route) },
        ),
        ZenithBarItem(
            label = CoachCopy.destLabel(CoachDest.DASHBOARD),
            icon = DesignR.drawable.ph_house,
            iconSelected = DesignR.drawable.ph_house_fill,
            selected = tabSelected(CoachDest.DASHBOARD),
            testTag = "coach_tab_dashboard",
            onClick = { navigateTab(CoachDest.DASHBOARD.route) },
        ),
        ZenithBarItem(
            label = CoachCopy.destLabel(CoachDest.SESSIONS),
            icon = DesignR.drawable.ph_barbell,
            iconSelected = DesignR.drawable.ph_barbell_fill,
            selected = current == CoachDest.SESSIONS.route,
            testTag = "coach_train_fab",
            onClick = { navController.navigate(CoachDest.SESSIONS.route) },
        ),
        ZenithBarItem(
            label = CoachCopy.destLabel(CoachDest.ASCEND),
            icon = DesignR.drawable.ph_chart_line_up,
            iconSelected = DesignR.drawable.ph_chart_line_up_fill,
            selected = tabSelected(CoachDest.ASCEND),
            testTag = "coach_tab_ascend",
            onClick = { navigateTab(CoachDest.ASCEND.route) },
        ),
        ZenithBarItem(
            label = CoachCopy.destLabel(CoachDest.PROFILE),
            icon = DesignR.drawable.ph_user,
            iconSelected = DesignR.drawable.ph_user_fill,
            selected = tabSelected(CoachDest.PROFILE),
            testTag = "coach_tab_profile",
            onClick = { navigateTab(CoachDest.PROFILE.route) },
        ),
    )

    CompositionLocalProvider(
        LocalCoachContainer provides container,
        LocalCoachSignOut provides onSignedOut,
        LocalCoachModeSwitch provides onActiveModeChange,
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(EliteSurfaceColors.FLOOR.toColor()),
        ) {
            Scaffold(
                modifier = Modifier
                    .fillMaxSize()
                    .zenithBackdropSource(backdrop)
                    .testTag("coach_os"),
                containerColor = Color.Transparent,
                contentWindowInsets = WindowInsets.safeDrawing.only(
                    WindowInsetsSides.Horizontal + WindowInsetsSides.Top,
                ),
                topBar = {
                    if (!online) {
                        EliteOfflineBanner(
                            cacheLabel = stringResource(R.string.coach_cache_unavailable),
                            pendingCount = pendingOffline,
                            modifier = Modifier.testTag("coach_offline_banner"),
                        )
                    }
                },
                bottomBar = {
                    if (onBottomTab && !useRail) {
                        // Room for the floating bar v2 drawn above the scaffold.
                        Spacer(
                            modifier = Modifier
                                .navigationBarsPadding()
                                .height(ZenithBottomBarReserve)
                                .testTag("coach_bottom_nav"),
                        )
                    }
                },
                floatingActionButton = {
                    if (onBottomTab && useRail) {
                        EosTrainActionFab(
                            onClick = {
                                navController.navigate(CoachDest.SESSIONS.route)
                            },
                            selected = current == CoachDest.SESSIONS.route,
                            contentDescription = stringResource(R.string.coach_open_sessions),
                            modifier = Modifier.testTag("coach_train_fab"),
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
                        if (onBottomTab && useRail) {
                            EliteNavRail(
                                items = navItems,
                                expanded = expandedRail,
                                modifier = Modifier.testTag("coach_nav_rail"),
                            )
                        }
                        Box(
                            modifier = Modifier.weight(1f),
                            content = { CoachNavHost(navController = navController) },
                        )
                    }
                },
            )
            if (onBottomTab && !useRail) {
                ZenithBottomBar(items = barItems, backdrop = backdrop, modifier = Modifier.align(Alignment.BottomCenter))
                ZenithPersonaButton(
                    contentDescription = personaA11y,
                    longPressLabel = personaLongPress,
                    onClick = { navController.navigate(CoachDest.AI.route) { launchSingleTop = true } },
                    onLongPress = { navController.navigate(CoachDest.AI.route) { launchSingleTop = true } },
                    modifier = Modifier.align(Alignment.BottomEnd),
                )
            }
        }
    }
}
