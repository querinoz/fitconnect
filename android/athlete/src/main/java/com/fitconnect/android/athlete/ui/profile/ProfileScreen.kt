package com.fitconnect.android.athlete.ui.profile

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Flag
import androidx.compose.material.icons.outlined.MonitorHeart
import androidx.compose.material.icons.outlined.Palette
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.athlete.demo.AthleteContentResolver
import com.fitconnect.android.athlete.demo.AthleteDemoBanner
import com.fitconnect.android.athlete.demo.AthleteDemoCatalog
import com.fitconnect.android.athlete.domain.AthleteGoal
import com.fitconnect.android.athlete.domain.AthleteProfile
import com.fitconnect.android.athlete.domain.BodyMetrics
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.LocalAthleteModeSwitch
import com.fitconnect.android.athlete.ui.LocalAthletePatentStatus
import com.fitconnect.android.athlete.ui.LocalAthleteSignOut
import com.fitconnect.android.athlete.ui.components.AthleteScreenScaffold
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteMetricCard
import com.fitconnect.android.designui.components.EliteMetricTile
import com.fitconnect.android.designui.components.EliteProgress
import com.fitconnect.android.designui.components.EliteSettingsRow
import com.fitconnect.android.designui.components.EliteStack
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.designui.components.EliteTierProgress
import com.fitconnect.android.designui.components.EliteZenithHeader
import com.fitconnect.android.designui.components.HexBadge
import com.fitconnect.android.designui.components.HexBadgeTone
import com.fitconnect.android.designui.components.HexStatus
import com.fitconnect.android.designui.components.fillColor
import com.fitconnect.android.designui.identity.ActiveExperienceSwitcher
import com.fitconnect.android.designui.identity.Patent
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.designui.theme.toColor
import com.fitconnect.ascend.domain.AchievementCategory
import com.fitconnect.android.foundation.authz.UserRole
import com.fitconnect.android.foundation.analytics.AnalyticsEvent
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.foundation.storage.PreferenceKeys
import com.fitconnect.android.foundation.theme.HoneycombIntensity
import com.fitconnect.android.telemetry.devices.DeviceEntry
import com.fitconnect.android.telemetry.provider.ProviderConnectionState
import kotlinx.coroutines.launch

@Composable
fun ProfileScreen(
    onOpenTelemetry: () -> Unit = {},
    onOpenAi: () -> Unit = {},
    onOpenSettings: () -> Unit = {},
    onOpenVault: () -> Unit = {},
) {
    val container = LocalAthleteContainer.current
    val onSignedOut = LocalAthleteSignOut.current
    val onModeSwitch = LocalAthleteModeSwitch.current
    val scope = rememberCoroutineScope()
    val honeycomb by container.platform.themeSettings.observeHoneycomb()
        .collectAsState(initial = HoneycombIntensity.SUBTLE)
    var profile by remember { mutableStateOf<AthleteProfile?>(null) }
    var goals by remember { mutableStateOf<List<AthleteGoal>>(emptyList()) }
    var body by remember { mutableStateOf<BodyMetrics?>(null) }
    var devices by remember { mutableStateOf<List<DeviceEntry>>(emptyList()) }
    var sessionCount by remember { mutableStateOf<Int?>(null) }
    var athleteId by remember { mutableStateOf("") }
    var sessionEmail by remember { mutableStateOf<String?>(null) }
    var capabilities by remember { mutableStateOf(setOf(UserRole.ATHLETE)) }
    var activeMode by remember { mutableStateOf(UserRole.ATHLETE) }
    var switchingMode by remember { mutableStateOf(false) }
    var showGoalsDialog by remember { mutableStateOf(false) }
    var showCoachUpsell by remember { mutableStateOf(false) }
    val avatarPath by container.platform.keyValueStore
        .observe(PreferenceKeys.PROFILE_AVATAR_PATH)
        .collectAsState(initial = null)
    val bannerPath by container.platform.keyValueStore
        .observe(PreferenceKeys.PROFILE_BANNER_PATH)
        .collectAsState(initial = null)
    val chromeDiet = container.platform.config.visualQaChromeDiet

    LaunchedEffect(Unit) {
        container.platform.analytics.screen("athlete_profile")
        athleteId = container.platform.sessionStore.canonicalAthleteId()
        sessionEmail = (container.platform.authRepository.currentUser() as? AppResult.Ok)
            ?.value
            ?.email
            ?: "demo-athlete@fitconnect.local"
        val snap = container.platform.sessionStore.snapshot()
        // Every account is an Athlete; COACH only when the server capability is present.
        capabilities = snap.capabilities + UserRole.ATHLETE
        activeMode = snap.activeMode
        if (!snap.isLocalDemo) {
            when (val me = container.platform.identityRemote.getMe()) {
                is AppResult.Ok -> {
                    val caps = me.value.capabilities + UserRole.ATHLETE
                    capabilities = caps
                    activeMode = me.value.activeMode?.takeIf { caps.contains(it) } ?: UserRole.ATHLETE
                    container.platform.sessionStore.save(
                        snap.copy(
                            capabilities = caps,
                            activeMode = activeMode,
                            role = activeMode,
                        ),
                    )
                }
                is AppResult.Err -> Unit
            }
        }
        profile = (container.athleteRepository.profile() as? AppResult.Ok)?.value
        goals = (container.athleteRepository.goals() as? AppResult.Ok)?.value.orEmpty()
        body = (container.athleteRepository.bodyMetrics() as? AppResult.Ok)?.value
        devices = container.telemetry.deviceCenter.devices(athleteId)
        val sessions = (container.athleteRepository.sessions() as? AppResult.Ok)?.value
        sessionCount = sessions?.size?.takeIf { it > 0 }
    }

    if (showCoachUpsell) {
        // No in-app payment screen: explain the paid Coach plan. Coach appears in the switcher
        // above only once the backend reports the coach entitlement as live.
        AlertDialog(
            onDismissRequest = { showCoachUpsell = false },
            title = { Text("Become a Coach") },
            text = {
                Text(
                    "Coach is a paid plan on top of your Athlete account — same login, same data. " +
                        "Once your Coach plan is active, switch to Coach right here in Profile.",
                    style = MaterialTheme.typography.bodyMedium,
                )
            },
            confirmButton = {
                TextButton(
                    onClick = { showCoachUpsell = false },
                    modifier = Modifier.testTag("coach_upsell_close"),
                ) {
                    Text("Got it")
                }
            },
            modifier = Modifier.testTag("coach_upsell_dialog"),
        )
    }

    if (showGoalsDialog) {
        AlertDialog(
            onDismissRequest = { showGoalsDialog = false },
            title = { Text("Goals") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    if (goals.isEmpty()) {
                        Text(
                            "EMPTY — no goals on file yet. Goals appear here when the athlete repository has entries.",
                            style = MaterialTheme.typography.bodyMedium,
                        )
                    } else {
                        goals.forEach { goal ->
                            Text(
                                "${goal.title} · ${goal.progressPercent}%",
                                style = MaterialTheme.typography.bodyLarge,
                            )
                            EliteProgress(progress = goal.progressPercent / 100f)
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(
                    onClick = { showGoalsDialog = false },
                    modifier = Modifier.testTag("profile_goals_close"),
                ) {
                    Text("Close")
                }
            },
        )
    }

    AthleteScreenScaffold(
        title = profile?.displayName ?: "Profile",
        subtitle = "Identity · appearance · goals · devices",
        testTag = "athlete_profile",
        showTitle = false,
    ) {
        val profileSurface = profile?.let { AthleteContentResolver.profileSurface(it.displayName) }
        if (!chromeDiet) {
            item {
                AthleteDemoBanner(
                    visible = profileSurface?.isAnyDemo == true,
                    modifier = Modifier.testTag("profile_demo_banner"),
                )
            }
        }
        item {
            EosPremiumCard(modifier = Modifier.fillMaxWidth()) {
                EliteStack(spacing = EliteSpace.Md) {
                    EliteZenithHeader(
                        sysLabel = "PROFILE COMMAND",
                        title = profile?.displayName ?: "Athlete profile",
                        subtitle = "Identity, devices, privacy, and progression from one command surface.",
                        badge = {
                            HexBadge(
                                text = (sessionCount ?: 0).coerceAtMost(99).toString().padStart(2, '0'),
                                tone = HexBadgeTone.Iris,
                            )
                        },
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        HexStatus("ON-DEVICE PRIVACY")
                        if (goals.isNotEmpty()) {
                            HexStatus("${goals.size} goals")
                        }
                    }
                }
            }
        }
        item {
            ActiveExperienceSwitcher(
                capabilities = capabilities,
                activeMode = activeMode,
                switching = switchingMode,
                onSelectMode = { next ->
                    if (next == activeMode || switchingMode) return@ActiveExperienceSwitcher
                    scope.launch {
                        switchingMode = true
                        container.platform.analytics.track(
                            AnalyticsEvent("mode_switch_attempt", mapOf("to" to next.name)),
                        )
                        val snap = container.platform.sessionStore.snapshot()
                        if (snap.isLocalDemo) {
                            when (val local = container.platform.sessionStore.setActiveMode(next)) {
                                is AppResult.Ok -> {
                                    activeMode = next
                                    container.platform.analytics.track(
                                        AnalyticsEvent("mode_switch_success", mapOf("to" to next.name)),
                                    )
                                    onModeSwitch(next)
                                }
                                is AppResult.Err -> {
                                    container.platform.analytics.track(
                                        AnalyticsEvent("mode_switch_denied", mapOf("to" to next.name)),
                                    )
                                    switchingMode = false
                                }
                            }
                        } else {
                            val remote = container.platform.identityRemote.setActiveMode(next)
                            val serverCaps = (remote as? AppResult.Ok)?.value?.capabilities
                                ?.plus(UserRole.ATHLETE)
                            // Backend-first: switch only when the server confirms the capability.
                            when {
                                serverCaps != null && serverCaps.contains(next) -> {
                                    capabilities = serverCaps
                                    container.platform.sessionStore.save(
                                        snap.copy(
                                            activeMode = next,
                                            role = next,
                                            capabilities = serverCaps,
                                        ),
                                    )
                                    activeMode = next
                                    container.platform.analytics.track(
                                        AnalyticsEvent("mode_switch_success", mapOf("to" to next.name)),
                                    )
                                    onModeSwitch(next)
                                }
                                else -> {
                                    container.platform.analytics.track(
                                        AnalyticsEvent("mode_switch_denied", mapOf("to" to next.name)),
                                    )
                                    switchingMode = false
                                }
                            }
                        }
                    }
                },
                onUnlockCoach = if (!capabilities.contains(UserRole.COACH)) {
                    {
                        container.platform.analytics.track(AnalyticsEvent("coach_upgrade_clicked"))
                        showCoachUpsell = true
                    }
                } else {
                    null
                },
            )
        }
        profile?.let { p ->
            item {
                val ascend = container.ascend.snapshot(athleteId)
                val locale by container.platform.localeManager.observe().collectAsState(
                    initial = com.fitconnect.android.foundation.i18n.DEFAULT_APP_LOCALE,
                )
                val t = { key: String -> com.fitconnect.ascend.copy.AscendCopy.t(locale.bcp47, key) }
                val titles = com.fitconnect.ascend.titles.TitleRegistry.unlocked(ascend)
                val streak = ascend.streaks.firstOrNull {
                    it.kind == com.fitconnect.ascend.domain.StreakKind.PERFORMANCE
                }
                val patent = LocalAthletePatentStatus.current
                EliteStack(spacing = EliteSpace.Md) {
                    ProfileHeroSection(
                        userId = athleteId,
                        displayName = p.displayName,
                        level = ascend.level.level,
                        totalXp = ascend.totalXp,
                        rank = patent.rank,
                        email = sessionEmail,
                        roleLabel = "ATHLETE",
                        avatarPath = avatarPath,
                        bannerPath = bannerPath,
                        onAvatarPathChanged = { path ->
                            scope.launch {
                                container.platform.keyValueStore.set(
                                    PreferenceKeys.PROFILE_AVATAR_PATH,
                                    path,
                                )
                            }
                        },
                        onBannerPathChanged = { path ->
                            scope.launch {
                                container.platform.keyValueStore.set(
                                    PreferenceKeys.PROFILE_BANNER_PATH,
                                    path,
                                )
                            }
                        },
                    )
                    EliteTierProgress(
                        title = patent.nextPatent?.name ?: Patent.INICIADO.name,
                        progress = patent.progressToNext,
                        remaining = patent.remainingLabel,
                        fill = (patent.rank?.patent ?: Patent.INICIADO).fillColor(),
                    )
                    val tiles = buildList {
                        sessionCount?.let { add("SESSIONS" to it.toString() to false) }
                        streak?.days?.let { add("STREAK" to it.toString() to true) }
                    }
                    if (tiles.isNotEmpty()) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
                        ) {
                            tiles.forEach { (labelValue, volt) ->
                                val (label, value) = labelValue
                                EliteMetricTile(
                                    label = label,
                                    value = value,
                                    accentVolt = volt,
                                    modifier = Modifier.weight(1f),
                                )
                            }
                        }
                    }
                    EliteSettingsRow(
                        title = "Devices and sensors",
                        icon = Icons.Outlined.MonitorHeart,
                        onClick = onOpenTelemetry,
                    )
                    EliteSettingsRow(
                        title = "Goals",
                        icon = Icons.Outlined.Flag,
                        trailing = goals.size.takeIf { it > 0 }?.toString() ?: "NONE",
                        onClick = {
                            showGoalsDialog = true
                            container.platform.analytics.track(
                                AnalyticsEvent("profile_goals_open", emptyMap()),
                            )
                        },
                    )
                    EliteSettingsRow(
                        title = "Appearance",
                        icon = Icons.Outlined.Palette,
                        trailing = "HONEYCOMB · ${honeycomb.name}",
                        onClick = onOpenSettings,
                    )
                    EliteSettingsRow(
                        title = "Privacy and data",
                        icon = Icons.Outlined.Shield,
                        trailing = "ON-DEVICE",
                        onClick = onOpenSettings,
                    )
                    EliteSysLabel("CONNECTIONS · DEVICES & INTEGRATIONS")
                    ConnectionCenterCard(
                        onOpenSettings = onOpenSettings,
                        onOpenTelemetry = onOpenTelemetry,
                    )
                    if (titles.isNotEmpty()) {
                        EosPremiumCard(modifier = Modifier.fillMaxWidth()) {
                            EliteStack(spacing = EliteSpace.Sm) {
                                EliteSysLabel("FEATURED TITLES · UNLOCKED")
                                titles.take(4).forEach { title ->
                                    Text(t(title.nameKey), style = MaterialTheme.typography.titleMedium)
                                }
                            }
                        }
                    }
                    val achievementTiles = PROFILE_ACHIEVEMENT_IDS.mapNotNull { id ->
                        ascend.achievements.firstOrNull { it.definition.id == id }
                    }
                    if (achievementTiles.isNotEmpty()) {
                        EosPremiumCard(
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("profile_recent_badges"),
                        ) {
                            Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                                EliteSysLabel(
                                    if (chromeDiet) "RECENT BADGES" else "RECENT BADGES · ${AthleteDemoCatalog.MODE_LABEL}",
                                )
                                achievementTiles.chunked(4).forEach { row ->
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
                                    ) {
                                        row.forEach { item ->
                                            ProfileAchievementTile(
                                                emoji = achievementGlyph(item.definition.category),
                                                label = t(item.definition.nameKey),
                                                domain = achievementDomain(item.definition.category),
                                                unlocked = item.unlocked,
                                                modifier = Modifier.weight(1f),
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            item {
                EosPremiumCard(modifier = Modifier.fillMaxWidth()) {
                    EliteStack(spacing = EliteSpace.Md) {
                        ProfileField(label = "Medical", value = p.medicalNotes ?: "None on file")
                        ProfileField(label = "Emergency", value = p.emergencyContact ?: "Not set")
                        ProfileField(label = "Privacy", value = "On-device until sync")
                    }
                }
            }
        }
        body?.let { metrics ->
            item {
                EliteStack {
                    EliteSysLabel(if (chromeDiet) "BODY METRICS" else "BODY METRICS · ${AthleteDemoCatalog.MODE_LABEL}")
                    EliteMetricCard(label = "Weight", value = "${metrics.weightKg} kg")
                    EliteMetricCard(label = "Hydration", value = "${metrics.hydrationLiters} L")
                    EliteMetricCard(label = "Nutrition", value = "${metrics.nutritionKcal} kcal")
                }
            }
        }
        item { EliteSysLabel(if (chromeDiet) "GOALS" else "GOALS · ${AthleteDemoCatalog.MODE_LABEL}") }
        items(goals, key = { it.id }) { goal ->
            EliteCard {
                EliteStack(spacing = EliteSpace.Sm) {
                    Text(goal.title, style = MaterialTheme.typography.titleMedium)
                    EliteProgress(progress = goal.progressPercent / 100f)
                }
            }
        }
        item { EliteSysLabel("PERFORMANCE VAULT") }
        item {
            EliteButton(
                label = "Open Performance Vault",
                onClick = onOpenVault,
                modifier = Modifier.testTag("profile_open_vault"),
            )
        }
        item { EliteSysLabel("CONNECTED DEVICES / APPS") }
        item {
            EliteStack {
                EliteButton(
                    label = "Settings · language",
                    variant = EliteButtonVariant.Secondary,
                    onClick = onOpenSettings,
                    modifier = Modifier.testTag("athlete_open_settings"),
                )
                EliteButton(
                    label = "Open Telemetry Center",
                    variant = EliteButtonVariant.Secondary,
                    onClick = onOpenTelemetry,
                )
                EliteButton(
                    label = "Open Performance AI",
                    variant = EliteButtonVariant.Secondary,
                    onClick = onOpenAi,
                )
            }
        }
        items(devices, key = { it.provider.name }) { device ->
            EliteCard {
                EliteStack(spacing = EliteSpace.Sm) {
                    Text(device.displayName, style = MaterialTheme.typography.titleMedium)
                    Text(
                        "State: ${device.state} · ${device.readableMetricCount} metrics",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    val connected = device.state == ProviderConnectionState.CONNECTED
                    EliteButton(
                        label = if (connected) "Sync now" else "Connect",
                        variant = EliteButtonVariant.Secondary,
                        onClick = {
                            scope.launch {
                                val uid = container.platform.sessionStore.canonicalAthleteId()
                                athleteId = uid
                                if (connected) {
                                    container.telemetry.deviceCenter.syncNow(uid, device.provider)
                                } else {
                                    container.telemetry.deviceCenter.connect(uid, device.provider)
                                }
                                devices = container.telemetry.deviceCenter.devices(uid)
                            }
                        },
                    )
                }
            }
        }
        item {
            ProfileDestructiveAction(
                label = "Sign out",
                onClick = onSignedOut,
                testTag = "athlete_sign_out",
            )
        }
    }
}

@Composable
private fun ProfileField(label: String, value: String) {
    EliteStack(spacing = EliteSpace.Xxs) {
        Text(
            label.uppercase(),
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Text(value, style = MaterialTheme.typography.bodyLarge)
    }
}

private val PROFILE_ACHIEVEMENT_IDS = listOf(
    "first_session",
    "first_km",
    "daily_runner",
    "cardio_initiate",
    "first_pr",
    "recovery_discipline",
    "sleep_architect",
    "multi_sport",
)

private fun achievementGlyph(category: AchievementCategory): String = when (category) {
    AchievementCategory.DISTANCE -> "🏃"
    AchievementCategory.CONSISTENCY -> "🔥"
    AchievementCategory.CARDIO -> "❤️"
    AchievementCategory.SPEED -> "⚡"
    AchievementCategory.ENDURANCE -> "🛣️"
    AchievementCategory.RECOVERY -> "💚"
    AchievementCategory.SLEEP -> "🌙"
    AchievementCategory.PERSONAL_RECORD -> "🏆"
    AchievementCategory.SPORT -> "🏅"
    AchievementCategory.MILESTONE -> "📍"
    AchievementCategory.EXPLORATION -> "🗺️"
    AchievementCategory.PERFORMANCE -> "📈"
    AchievementCategory.LEGACY -> "👑"
    AchievementCategory.COMMUNITY -> "🤝"
    AchievementCategory.COACHING -> "🎯"
}

private fun achievementDomain(category: AchievementCategory) = when (category) {
    AchievementCategory.DISTANCE,
    AchievementCategory.CARDIO,
    AchievementCategory.ENDURANCE,
    -> EliteSurfaceColors.TELEMETRY.toColor()
    AchievementCategory.CONSISTENCY,
    AchievementCategory.RECOVERY,
    -> EliteSurfaceColors.RECOVERY.toColor()
    AchievementCategory.PERSONAL_RECORD,
    AchievementCategory.SPEED,
    AchievementCategory.PERFORMANCE,
    AchievementCategory.MILESTONE,
    -> EliteSurfaceColors.VOLTLINE.toColor()
    AchievementCategory.SLEEP -> EliteSurfaceColors.IRIS.toColor()
    AchievementCategory.SPORT,
    AchievementCategory.EXPLORATION,
    -> EliteSurfaceColors.PATENT_MINT.toColor()
    AchievementCategory.LEGACY -> EliteSurfaceColors.PATENT_LEGEND.toColor()
    AchievementCategory.COMMUNITY,
    AchievementCategory.COACHING,
    -> EliteSurfaceColors.PATENT_STEEL.toColor()
}
