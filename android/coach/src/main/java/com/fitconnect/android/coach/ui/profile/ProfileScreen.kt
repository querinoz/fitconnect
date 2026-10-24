package com.fitconnect.android.coach.ui.profile

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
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
import com.fitconnect.android.coach.domain.CoachFileRef
import com.fitconnect.android.coach.domain.CoachProfile
import com.fitconnect.android.coach.ui.LocalCoachContainer
import com.fitconnect.android.coach.ui.LocalCoachModeSwitch
import com.fitconnect.android.coach.ui.LocalCoachSignOut
import com.fitconnect.android.coach.ui.components.CoachScreenScaffold
import com.fitconnect.android.designui.components.EliteAppearancePicker
import com.fitconnect.android.designui.components.EliteAvatar
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteStack
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.designui.components.EliteZenithHeader
import com.fitconnect.android.designui.components.HexBadge
import com.fitconnect.android.designui.components.HexBadgeTone
import com.fitconnect.android.designui.components.HexStatus
import com.fitconnect.android.designui.identity.ActiveExperienceSwitcher
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.analytics.AnalyticsEvent
import com.fitconnect.android.foundation.authz.UserRole
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.foundation.theme.AccentPreset
import com.fitconnect.android.foundation.theme.ThemeMode
import kotlinx.coroutines.launch
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R

@Composable
fun ProfileScreen(
    onOpenPrograms: () -> Unit,
    onOpenAnalytics: () -> Unit,
    onOpenRevenue: () -> Unit,
    onOpenBookings: () -> Unit,
    onOpenSessions: () -> Unit,
    onOpenNotifications: () -> Unit,
    onOpenAi: () -> Unit = {},
    onOpenSettings: () -> Unit = {},
) {
    val container = LocalCoachContainer.current
    val onSignedOut = LocalCoachSignOut.current
    val onModeSwitch = LocalCoachModeSwitch.current
    val scope = rememberCoroutineScope()
    val themeMode by container.platform.themeSettings.observe().collectAsState(initial = ThemeMode.SYSTEM)
    val accent by container.platform.themeSettings.observeAccent()
        .collectAsState(initial = AccentPreset.VOLTLINE)
    var profile by remember { mutableStateOf<CoachProfile?>(null) }
    var docs by remember { mutableStateOf<List<CoachFileRef>>(emptyList()) }
    var confirmDelete by remember { mutableStateOf(false) }
    // A Coach is still an Athlete; COACH is only added from the server/session capabilities.
    var capabilities by remember { mutableStateOf(setOf(UserRole.ATHLETE)) }
    var activeMode by remember { mutableStateOf(UserRole.COACH) }
    var switchingMode by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        container.platform.analytics.screen("coach_profile")
        val snap = container.platform.sessionStore.snapshot()
        capabilities = snap.capabilities + UserRole.ATHLETE
        activeMode = snap.activeMode
        profile = (container.coachRepository.profile() as? AppResult.Ok)?.value
        docs = (container.coachRepository.documents() as? AppResult.Ok)?.value.orEmpty()
    }

    CoachScreenScaffold(
        title = profile?.displayName ?: stringResource(R.string.coach_profile_coach),
        subtitle = stringResource(R.string.coach_identity_appearance_workspace),
        testTag = "coach_profile",
        showTitle = false,
    ) {
        // Zenith 18 (coach): same calm header as the athlete Perfil.
        item {
            androidx.compose.foundation.layout.Column(androidx.compose.ui.Modifier.testTag("coach_profile_zenith_header")) {
                Text(stringResource(R.string.coach_z_profile_title), style = com.fitconnect.android.designui.zenith.ZenithType.CardTitle.copy(fontSize = androidx.compose.ui.unit.TextUnit(26f, androidx.compose.ui.unit.TextUnitType.Sp)), color = com.fitconnect.android.designui.zenith.ZenithOnSurface)
                Text(
                    listOfNotNull(
                        profile?.displayName,
                        if (profile?.verificationBadge == true) stringResource(R.string.coach_profile_verified) else null,
                    ).joinToString(" · "),
                    style = com.fitconnect.android.designui.zenith.ZenithType.Body,
                    color = com.fitconnect.android.designui.zenith.ZenithSpec.Muted,
                )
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
                        // Backend-first (same as athlete Profile): LOCAL_DEMO switches locally;
                        // live sessions apply the mode only after the server accepts it.
                        val switched = if (snap.isLocalDemo) {
                            container.platform.sessionStore.setActiveMode(next) is AppResult.Ok
                        } else {
                            val remote = container.platform.identityRemote.setActiveMode(next)
                            val serverCaps = (remote as? AppResult.Ok)?.value?.capabilities
                                ?.plus(UserRole.ATHLETE)
                            if (serverCaps != null && serverCaps.contains(next)) {
                                capabilities = serverCaps
                                container.platform.sessionStore.save(
                                    snap.copy(activeMode = next, role = next, capabilities = serverCaps),
                                )
                                true
                            } else {
                                false
                            }
                        }
                        if (switched) {
                            activeMode = next
                            container.platform.analytics.track(
                                AnalyticsEvent("mode_switch_success", mapOf("to" to next.name)),
                            )
                            onModeSwitch(next)
                        } else {
                            container.platform.analytics.track(
                                AnalyticsEvent("mode_switch_denied", mapOf("to" to next.name)),
                            )
                            switchingMode = false
                        }
                    }
                },
            )
        }
        profile?.let { p ->
            item {
                EosPremiumCard {
                    EliteStack(spacing = EliteSpace.Md) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(EliteSpace.Md),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            EliteAvatar(initials = initialsOf(p.displayName))
                            EliteStack(spacing = EliteSpace.Xxs) {
                                EliteSysLabel(if (p.verificationBadge) stringResource(R.string.coach_profile_verified) else stringResource(R.string.coach_profile_coach_label))
                                Text(p.displayName, style = MaterialTheme.typography.titleLarge)
                                Text(
                                    p.specialties.joinToString(),
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                )
                            }
                        }
                        if (p.bio.isNotBlank()) Text(p.bio, style = MaterialTheme.typography.bodyLarge)
                        Text(
                            "${p.timezone} · ${p.languages.joinToString()}",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
            }
        }
        item {
            EosPremiumCard {
                EliteAppearancePicker(
                    mode = themeMode,
                    onModeChange = { next ->
                        scope.launch { container.platform.themeSettings.setMode(next) }
                    },
                    accent = accent,
                    onAccentChange = { next ->
                        scope.launch { container.platform.themeSettings.setAccent(next) }
                    },
                )
            }
        }
        item { Text(stringResource(R.string.coach_sports_intelligence), style = MaterialTheme.typography.titleMedium) }
        items(
            container.coachSports.allSurfaces().take(4),
            key = { it.sport.id.value },
        ) { surface ->
            EosPremiumCard {
                EliteStack(spacing = EliteSpace.Xs) {
                    Text(surface.sport.displayName, style = MaterialTheme.typography.titleMedium)
                    Text(surface.performanceSummary, style = MaterialTheme.typography.bodyMedium)
                    Text(
                        stringResource(R.string.coach_profile_templates, surface.programTemplates.joinToString().ifBlank { "—" }),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    if (surface.riskAlerts.isNotEmpty()) {
                        Text(surface.riskAlerts.first(), color = MaterialTheme.colorScheme.error)
                    }
                }
            }
        }
        item { Text(stringResource(R.string.coach_workspace), style = MaterialTheme.typography.titleMedium) }
        item {
            EliteStack {
                EliteButton(stringResource(R.string.coach_profile_settings_language), onClick = onOpenSettings, variant = EliteButtonVariant.Secondary)
                EliteButton(stringResource(R.string.coach_profile_programs_builder), onClick = onOpenPrograms, variant = EliteButtonVariant.Primary)
                EliteButton(stringResource(R.string.coach_dest_sessions), onClick = onOpenSessions, variant = EliteButtonVariant.Ghost)
                EliteButton(stringResource(R.string.coach_dest_bookings), onClick = onOpenBookings, variant = EliteButtonVariant.Ghost)
                EliteButton(stringResource(R.string.coach_dest_analytics), onClick = onOpenAnalytics, variant = EliteButtonVariant.Ghost)
                EliteButton(stringResource(R.string.coach_dest_revenue), onClick = onOpenRevenue, variant = EliteButtonVariant.Ghost)
                EliteButton(stringResource(R.string.coach_coach_ai), onClick = onOpenAi, variant = EliteButtonVariant.Secondary)
                EliteButton(stringResource(R.string.coach_notifications), onClick = onOpenNotifications, variant = EliteButtonVariant.Ghost)
            }
        }
        item { Text(stringResource(R.string.coach_documents_exercise_library), style = MaterialTheme.typography.titleMedium) }
        items(docs, key = { it.id }) { file ->
            EliteCard {
                EliteStack(spacing = EliteSpace.Xxs) {
                    Text(file.name, style = MaterialTheme.typography.titleMedium)
                    Text(
                        "${file.category} · ${file.mime}",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
        item {
            EliteButton(
                label = if (confirmDelete) stringResource(R.string.coach_profile_confirm_delete) else stringResource(R.string.coach_profile_request_delete),
                variant = EliteButtonVariant.Destructive,
                modifier = Modifier.testTag("coach_delete_account"),
                onClick = {
                    scope.launch {
                        if (!confirmDelete) {
                            confirmDelete = true
                            return@launch
                        }
                        when (container.platform.authRepository.deleteAccount()) {
                            is AppResult.Ok -> {
                                container.platform.analytics.reset()
                                onSignedOut()
                            }
                            is AppResult.Err -> confirmDelete = false
                        }
                    }
                },
            )
        }
        item {
            EliteButton(
                label = stringResource(R.string.coach_sign_out),
                variant = EliteButtonVariant.Ghost,
                modifier = Modifier.testTag("coach_sign_out"),
                onClick = {
                    scope.launch {
                        container.platform.authRepository.logout()
                        container.platform.analytics.reset()
                        onSignedOut()
                    }
                },
            )
        }
    }
}

private fun initialsOf(name: String): String =
    name.split(" ")
        .filter { it.isNotBlank() }
        .take(2)
        .joinToString("") { it.first().uppercase() }
        .ifBlank { "FC" }
