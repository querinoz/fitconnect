package com.fitconnect.android.athlete.ui.profile

import androidx.compose.ui.unit.dp
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.clickable
import androidx.compose.foundation.background
import androidx.compose.ui.draw.clip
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
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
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
    var localDemoProfile by remember { mutableStateOf(true) }
    val avatarPath by container.platform.keyValueStore
        .observe(PreferenceKeys.PROFILE_AVATAR_PATH)
        .collectAsState(initial = null)
    val bannerPath by container.platform.keyValueStore
        .observe(PreferenceKeys.PROFILE_BANNER_PATH)
        .collectAsState(initial = null)
    val chromeDiet = container.platform.config.visualQaChromeDiet
    // Server-side Ascend (ascend_progress via RLS). Local engine only knows on-device sessions, so a
    // fresh install showed 0 XP even when the account has history; show whichever is further along.
    var remoteXp by remember { mutableStateOf<Int?>(null) }
    var remoteLevel by remember { mutableStateOf<Int?>(null) }
    var remoteStreak by remember { mutableStateOf<Int?>(null) }
    var remoteBadges by remember { mutableStateOf<Set<String>>(emptySet()) }
    val ctx = androidx.compose.ui.platform.LocalContext.current

    LaunchedEffect(Unit) {
        container.platform.analytics.screen("athlete_profile")
        athleteId = container.platform.sessionStore.canonicalAthleteId()
        sessionEmail = (container.platform.authRepository.currentUser() as? AppResult.Ok)
            ?.value
            ?.email
            ?: "demo-athlete@fitconnect.local"
        if (!container.platform.sessionStore.snapshot().isLocalDemo) {
            (container.platform.apiClient.get("/api/v1/ascend/progression") as? AppResult.Ok)?.value?.let { body ->
                runCatching {
                    val p = org.json.JSONObject(body).getJSONObject("progression")
                    remoteXp = p.optInt("totalXp")
                    remoteLevel = p.optJSONObject("level")?.optInt("level")
                    remoteStreak = p.optInt("streakDays").takeIf { it > 0 }
                    val arr = p.optJSONArray("badges")
                    remoteBadges = buildSet { for (i in 0 until (arr?.length() ?: 0)) add(arr!!.getString(i)) }
                }
            }
            // Account avatar: bundled portrait id (DEMO seed) -> copy once into the local avatar file.
            if (avatarPath.isNullOrBlank()) {
                (container.platform.apiClient.get("/api/v1/identity/profile") as? AppResult.Ok)?.value?.let { body ->
                    val name = runCatching { org.json.JSONObject(body).optString("avatarUrl") }.getOrNull().orEmpty()
                    val resId = if (name.matches(Regex("[a-z0-9_]+"))) ctx.resources.getIdentifier(name, "drawable", ctx.packageName) else 0
                    if (resId != 0) runCatching {
                        val out = ProfileMediaStore.avatarFile(ctx)
                        ctx.resources.openRawResource(resId).use { input -> out.outputStream().use { input.copyTo(it) } }
                        container.platform.keyValueStore.set(PreferenceKeys.PROFILE_AVATAR_PATH, out.absolutePath)
                    }
                }
            }
        }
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
        // Local demo body metrics / medical fields are seeded: never show them as the user's data.
        localDemoProfile = snap.isLocalDemo
        body = if (snap.isLocalDemo) null else (container.athleteRepository.bodyMetrics() as? AppResult.Ok)?.value
        devices = container.telemetry.deviceCenter.devices(athleteId)
        val sessions = (container.athleteRepository.sessions() as? AppResult.Ok)?.value
        sessionCount = sessions?.size?.takeIf { it > 0 }
    }

    val sessionsLabel = stringResource(R.string.athlete_profile_stat_sessions)
    val streakLabel = stringResource(R.string.athlete_profile_stat_streak)
    val recentBadgesLabel = stringResource(R.string.athlete_profile_recent_badges)
    val bodyMetricsLabel = stringResource(R.string.athlete_profile_body_metrics)
    val goalsLabel = stringResource(R.string.athlete_profile_goals_label)

    if (showCoachUpsell) {
        // No in-app payment screen: explain the paid Coach plan. Coach appears in the switcher
        // above only once the backend reports the coach entitlement as live.
        AlertDialog(
            onDismissRequest = { showCoachUpsell = false },
            title = { Text(stringResource(R.string.athlete_profile_coach_upsell_title)) },
            text = {
                Text(
                    stringResource(R.string.athlete_profile_coach_upsell_body),
                    style = MaterialTheme.typography.bodyMedium,
                )
            },
            confirmButton = {
                TextButton(
                    onClick = { showCoachUpsell = false },
                    modifier = Modifier.testTag("coach_upsell_close"),
                ) {
                    Text(stringResource(R.string.athlete_profile_got_it))
                }
            },
            modifier = Modifier.testTag("coach_upsell_dialog"),
        )
    }

    if (showGoalsDialog) {
        AlertDialog(
            onDismissRequest = { showGoalsDialog = false },
            title = { Text(stringResource(R.string.athlete_profile_goals)) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    if (goals.isEmpty()) {
                        Text(
                            stringResource(R.string.athlete_profile_goals_empty),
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
                    Text(stringResource(R.string.athlete_profile_close))
                }
            },
        )
    }

    AthleteScreenScaffold(
        title = profile?.displayName ?: stringResource(R.string.athlete_profile_title),
        subtitle = stringResource(R.string.athlete_profile_subtitle),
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
        // Zenith 18: calm header (name + meta) and a full-menu pill; no hex chrome.
        item {
            androidx.compose.foundation.layout.Row(
                Modifier.fillMaxWidth().testTag("profile_zenith_header"),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                androidx.compose.foundation.layout.Column(Modifier.weight(1f)) {
                    Text(stringResource(R.string.athlete_profile_zenith_title), style = com.fitconnect.android.designui.zenith.ZenithType.CardTitle.copy(fontSize = androidx.compose.ui.unit.TextUnit(26f, androidx.compose.ui.unit.TextUnitType.Sp)), color = com.fitconnect.android.designui.zenith.ZenithOnSurface)
                    Text(
                        listOfNotNull(
                            profile?.displayName,
                            sessionCount?.takeIf { it > 0 }?.let { stringResource(R.string.athlete_profile_sessions_count, it) },
                            goals.takeIf { it.isNotEmpty() }?.let { stringResource(R.string.athlete_profile_goals_count, it.size) },
                        ).joinToString(" · "),
                        style = com.fitconnect.android.designui.zenith.ZenithType.Body,
                        color = com.fitconnect.android.designui.zenith.ZenithSpec.Muted,
                    )
                }
                androidx.compose.foundation.layout.Box(
                    Modifier.clip(androidx.compose.foundation.shape.RoundedCornerShape(50))
                        .background(com.fitconnect.android.designui.zenith.ZenithVolt)
                        .clickable { com.fitconnect.android.athlete.ui.AthleteFullMenu.open.value = true }
                        .padding(horizontal = 16.dp, vertical = 10.dp)
                        .testTag("profile_full_menu"),
                ) {
                    Text(stringResource(R.string.athlete_profile_full_menu), style = com.fitconnect.android.designui.zenith.ZenithType.Meta.copy(fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold), color = androidx.compose.ui.graphics.Color(0xFF090F19))
                }
            }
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
                    ZenithProfileIdentity(
                        name = p.displayName,
                        roleLine = listOfNotNull(
                            stringResource(R.string.athlete_profile_role_athlete),
                            patent.rank?.patent?.name?.lowercase()?.replaceFirstChar { it.uppercase() },
                        ).joinToString(" · "),
                        levelLine = run {
                            val useRemote = (remoteXp ?: 0) > ascend.totalXp
                            stringResource(
                                R.string.athlete_zp_level,
                                if (useRemote) remoteLevel ?: ascend.level.level else ascend.level.level,
                                if (useRemote) remoteXp!! else ascend.totalXp,
                            )
                        },
                        progress = patent.progressToNext,
                        avatarPath = avatarPath,
                        onAvatarPathChanged = { path ->
                            scope.launch { container.platform.keyValueStore.set(PreferenceKeys.PROFILE_AVATAR_PATH, path) }
                        },
                    )
                    ZenithDevicesCard(onWearable = onOpenTelemetry, onHealth = onOpenTelemetry, onApps = onOpenSettings)
                    val tiles = buildList {
                        sessionCount?.let { add(sessionsLabel to it.toString() to false) }
                        (streak?.days?.takeIf { it > 0 } ?: remoteStreak)?.let { add(streakLabel to it.toString() to true) }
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
                    var showConnections by remember { mutableStateOf(false) }
                    ZenithMenuRow(
                        title = stringResource(R.string.athlete_zp_connections),
                        subtitle = stringResource(R.string.athlete_zp_connections_sub),
                        icon = Icons.Outlined.MonitorHeart,
                        tag = "profile_row_connections",
                        onClick = { showConnections = !showConnections },
                    )
                    if (showConnections) {
                        ConnectionCenterCard(onOpenSettings = onOpenSettings, onOpenTelemetry = onOpenTelemetry)
                    }
                    ZenithMenuRow(
                        title = stringResource(R.string.athlete_profile_goals),
                        subtitle = goals.takeIf { it.isNotEmpty() }?.let { stringResource(R.string.athlete_profile_goals_count, it.size) } ?: stringResource(R.string.athlete_profile_none),
                        icon = Icons.Outlined.Flag,
                        tag = "profile_row_goals",
                        onClick = {
                            showGoalsDialog = true
                            container.platform.analytics.track(AnalyticsEvent("profile_goals_open", emptyMap()))
                        },
                    )
                    ZenithMenuRow(
                        title = stringResource(R.string.athlete_zp_settings),
                        subtitle = stringResource(R.string.athlete_zp_settings_sub),
                        icon = Icons.Outlined.Palette,
                        tag = "profile_row_settings",
                        onClick = onOpenSettings,
                    )
                    ZenithMenuRow(
                        title = stringResource(R.string.athlete_profile_privacy_data),
                        subtitle = stringResource(R.string.athlete_profile_on_device),
                        icon = Icons.Outlined.Shield,
                        tag = "profile_row_privacy",
                        onClick = onOpenSettings,
                    )
                    if (titles.isNotEmpty()) {
                        EosPremiumCard(modifier = Modifier.fillMaxWidth()) {
                            EliteStack(spacing = EliteSpace.Sm) {
                                EliteSysLabel(stringResource(R.string.athlete_profile_featured_titles))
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
                                    if (chromeDiet || profileSurface?.isAnyDemo != true) recentBadgesLabel else "$recentBadgesLabel · ${AthleteDemoCatalog.MODE_LABEL}",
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
                                                unlocked = item.unlocked || serverBadgeUnlocks(item.definition.id, remoteBadges),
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
                        ProfileField(label = stringResource(R.string.athlete_profile_medical), value = p.medicalNotes?.takeUnless { localDemoProfile } ?: stringResource(R.string.athlete_profile_medical_none))
                        ProfileField(label = stringResource(R.string.athlete_profile_emergency), value = p.emergencyContact?.takeUnless { localDemoProfile } ?: stringResource(R.string.athlete_profile_not_set))
                        ProfileField(label = stringResource(R.string.athlete_profile_privacy), value = stringResource(R.string.athlete_profile_privacy_value))
                    }
                }
            }
        }
        body?.let { metrics ->
            item {
                EliteStack {
                    EliteSysLabel(if (chromeDiet || profileSurface?.bodyMetricsDemo != true) bodyMetricsLabel else "$bodyMetricsLabel · ${AthleteDemoCatalog.MODE_LABEL}")
                    EliteMetricCard(label = stringResource(R.string.athlete_profile_weight), value = "${metrics.weightKg} kg")
                    EliteMetricCard(label = stringResource(R.string.athlete_profile_hydration), value = "${metrics.hydrationLiters} L")
                    EliteMetricCard(label = stringResource(R.string.athlete_profile_nutrition), value = "${metrics.nutritionKcal} kcal")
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
        item { EliteSysLabel(if (chromeDiet || profileSurface?.goalsDemo != true) goalsLabel else "$goalsLabel · ${AthleteDemoCatalog.MODE_LABEL}") }
        items(goals, key = { it.id }) { goal ->
            EliteCard {
                EliteStack(spacing = EliteSpace.Sm) {
                    Text(goal.title, style = MaterialTheme.typography.titleMedium)
                    EliteProgress(progress = goal.progressPercent / 100f)
                }
            }
        }
        item { EliteSysLabel(stringResource(R.string.athlete_profile_vault_label)) }
        item {
            EliteButton(
                label = stringResource(R.string.athlete_profile_open_vault),
                onClick = onOpenVault,
                modifier = Modifier.testTag("profile_open_vault"),
            )
        }
        item { EliteSysLabel(stringResource(R.string.athlete_profile_connected_label)) }
        item {
            EliteStack {
                EliteButton(
                    label = stringResource(R.string.athlete_profile_settings_language),
                    variant = EliteButtonVariant.Secondary,
                    onClick = onOpenSettings,
                    modifier = Modifier.testTag("athlete_open_settings"),
                )
                EliteButton(
                    label = stringResource(R.string.athlete_profile_open_telemetry),
                    variant = EliteButtonVariant.Secondary,
                    onClick = onOpenTelemetry,
                )
                EliteButton(
                    label = stringResource(R.string.athlete_profile_open_ai),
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
                        stringResource(R.string.athlete_profile_device_state, providerStateLabel(device.state), device.readableMetricCount),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    val connected = device.state == ProviderConnectionState.CONNECTED
                    EliteButton(
                        label = if (connected) stringResource(R.string.athlete_profile_sync_now) else stringResource(R.string.athlete_profile_connect),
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
                label = stringResource(R.string.athlete_profile_sign_out),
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

/** Localized provider connection state (never the raw enum). */
@Composable
internal fun providerStateLabel(state: ProviderConnectionState): String = stringResource(
    when (state) {
        ProviderConnectionState.AVAILABLE -> R.string.athlete_device_state_available
        ProviderConnectionState.UNAVAILABLE -> R.string.athlete_device_state_unavailable
        ProviderConnectionState.CONNECTED -> R.string.athlete_device_state_connected
        ProviderConnectionState.DISCONNECTED -> R.string.athlete_device_state_disconnected
        ProviderConnectionState.PERMISSION_REQUIRED -> R.string.athlete_device_state_permission_required
        ProviderConnectionState.PERMISSION_DENIED -> R.string.athlete_device_state_permission_denied
        ProviderConnectionState.AUTH_EXPIRED -> R.string.athlete_device_state_auth_expired
        ProviderConnectionState.ERROR -> R.string.athlete_device_state_error
    },
)


/** Server badge ids (badge_definitions, kebab-case) -> local achievement ids. Only explicit equivalents. */
private fun serverBadgeUnlocks(localId: String, server: Set<String>): Boolean {
    if (server.isEmpty()) return false
    val norm = server.map { it.replace('-', '_') }.toSet()
    if (localId in norm) return true
    return when (localId) {
        "first_session" -> "first_workout" in norm
        else -> false
    }
}