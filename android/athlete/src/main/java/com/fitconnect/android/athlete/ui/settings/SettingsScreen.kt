package com.fitconnect.android.athlete.ui.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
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
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.LocalAthleteSignOut
import com.fitconnect.android.athlete.ui.components.AthleteScreenScaffold
import com.fitconnect.android.designui.components.EliteAppearancePicker
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteLanguagePicker
import com.fitconnect.android.designui.components.EliteSwitch
import com.fitconnect.android.designui.components.EliteStack
import com.fitconnect.android.designui.components.EliteZenithHeader
import com.fitconnect.android.designui.components.HexBadge
import com.fitconnect.android.designui.components.HexBadgeTone
import com.fitconnect.android.designui.components.HexStatus
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.i18n.AppLocale
import com.fitconnect.android.foundation.i18n.LocaleApplier
import com.fitconnect.android.foundation.theme.AccentPreset
import com.fitconnect.android.foundation.theme.HoneycombIntensity
import com.fitconnect.android.foundation.theme.ThemeMode
import com.fitconnect.ascend.domain.AscendPrefs
import kotlinx.coroutines.launch

@Composable
fun SettingsScreen(
    onOpenProfile: () -> Unit,
    onOpenNotifications: () -> Unit,
    onOpenTelemetry: () -> Unit,
) {
    val container = LocalAthleteContainer.current
    val onSignedOut = LocalAthleteSignOut.current
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val resources = LocalResources.current
    val themeMode by container.platform.themeSettings.observe().collectAsState(initial = ThemeMode.SYSTEM)
    val accent by container.platform.themeSettings.observeAccent()
        .collectAsState(initial = AccentPreset.VOLTLINE)
    val honeycomb by container.platform.themeSettings.observeHoneycomb()
        .collectAsState(initial = HoneycombIntensity.SUBTLE)
    val locale by container.platform.localeManager.observe().collectAsState(initial = com.fitconnect.android.foundation.i18n.DEFAULT_APP_LOCALE)
    var athleteId by remember { mutableStateOf("") }
    var prefs by remember { mutableStateOf(AscendPrefs()) }
    var confirmDelete by remember { mutableStateOf(false) }
    var deleteMessage by remember { mutableStateOf<String?>(null) }

    val honeycombLabel = stringResource(R.string.athlete_settings_honeycomb)
    val hcLabel = stringResource(R.string.athlete_settings_hc_a11y)

    LaunchedEffect(Unit) {
        athleteId = container.platform.sessionStore.canonicalAthleteId()
        prefs = container.ascend.snapshot(athleteId).prefs
    }

    AthleteScreenScaffold(
        title = stringResource(R.string.athlete_settings_title),
        subtitle = stringResource(R.string.athlete_settings_subtitle),
        overline = stringResource(R.string.athlete_settings_overline),
        testTag = "athlete_settings",
        showTitle = false,
    ) {
        item {
            EosPremiumCard {
                Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Md)) {
                    EliteZenithHeader(
                        sysLabel = stringResource(R.string.athlete_settings_sys),
                        title = stringResource(R.string.athlete_settings_title),
                        subtitle = stringResource(R.string.athlete_settings_header_body),
                        badge = { HexBadge("SYS", tone = HexBadgeTone.Iris) },
                    )
                    HexStatus(stringResource(R.string.athlete_settings_fcm_status))
                }
            }
        }
        item {
            EliteCard {
                EliteStack {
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
                    Text(stringResource(R.string.athlete_settings_honeycomb), style = MaterialTheme.typography.titleSmall)
                    Text(
                        stringResource(R.string.athlete_settings_honeycomb_body),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    EliteSwitch(
                        checked = honeycomb == HoneycombIntensity.SUBTLE,
                        onCheckedChange = { enabled ->
                            scope.launch {
                                container.platform.themeSettings.setHoneycomb(
                                    if (enabled) HoneycombIntensity.SUBTLE else HoneycombIntensity.OFF,
                                )
                            }
                        },
                        modifier = Modifier
                            .testTag("athlete_honeycomb_toggle")
                            .semantics { contentDescription = honeycombLabel },
                    )
                }
            }
        }
        item {
            EliteCard {
                EliteLanguagePicker(
                    locale = locale,
                    onLocaleChange = { next ->
                        scope.launch {
                            container.platform.localeManager.set(next)
                            LocaleApplier.apply(context, next)
                        }
                    },
                )
            }
        }
        item {
            com.fitconnect.android.designui.components.IdentityConnectedAccounts(
                authRepository = container.platform.authRepository,
            )
        }
        item {
            EliteCard {
                EliteStack {
                    Text("Health Connect", style = MaterialTheme.typography.titleMedium)
                    Text(
                        stringResource(R.string.athlete_settings_hc_body),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    val hcWriteOptIn by container.fitness.healthConnectWritePrefs.observeOptIn()
                        .collectAsState(initial = false)
                    EliteSwitch(
                        checked = hcWriteOptIn,
                        onCheckedChange = { enabled ->
                            scope.launch {
                                container.fitness.healthConnectWritePrefs.setOptIn(enabled)
                            }
                        },
                        modifier = Modifier
                            .testTag("athlete_hc_write_opt_in")
                            .semantics { contentDescription = hcLabel },
                    )
                }
            }
        }
        item {
            EliteCard {
                EliteStack {
                    Text(stringResource(R.string.athlete_settings_notifications), style = MaterialTheme.typography.titleMedium)
                    Text(
                        stringResource(R.string.athlete_settings_notifications_body),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    EliteButton(
                        label = stringResource(R.string.athlete_settings_open_alerts),
                        variant = EliteButtonVariant.Secondary,
                        onClick = onOpenNotifications,
                    )
                    HexStatus(stringResource(R.string.athlete_settings_push_pending))
                    Text(stringResource(R.string.athlete_settings_haptics), style = MaterialTheme.typography.titleSmall)
                    EliteSwitch(
                        checked = prefs.hapticsEnabled,
                        onCheckedChange = { enabled ->
                            val next = AscendPrefs(hapticsEnabled = enabled, progressionNotificationsEnabled = prefs.progressionNotificationsEnabled)
                            container.ascend.setPrefs(athleteId, next)
                            prefs = next
                        },
                    )
                    Text(stringResource(R.string.athlete_settings_progression), style = MaterialTheme.typography.titleSmall)
                    EliteSwitch(
                        checked = prefs.progressionNotificationsEnabled,
                        onCheckedChange = { enabled ->
                            val next = AscendPrefs(hapticsEnabled = prefs.hapticsEnabled, progressionNotificationsEnabled = enabled)
                            container.ascend.setPrefs(athleteId, next)
                            prefs = next
                        },
                    )
                }
            }
        }
        item {
            EliteCard {
                EliteStack {
                    Text(stringResource(R.string.athlete_settings_delete_title), style = MaterialTheme.typography.titleMedium)
                    Text(
                        stringResource(R.string.athlete_settings_delete_body),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    if (deleteMessage != null) {
                        Text(deleteMessage!!, style = MaterialTheme.typography.bodySmall)
                    }
                    EliteButton(
                        label = if (confirmDelete) stringResource(R.string.athlete_settings_delete_confirm) else stringResource(R.string.athlete_settings_delete_request),
                        variant = EliteButtonVariant.Destructive,
                        modifier = Modifier.testTag("athlete_delete_account"),
                        onClick = {
                            scope.launch {
                                if (!confirmDelete) {
                                    confirmDelete = true
                                    return@launch
                                }
                                when (container.platform.authRepository.deleteAccount()) {
                                    is com.fitconnect.android.foundation.common.AppResult.Ok -> {
                                        container.platform.analytics.reset()
                                        onSignedOut()
                                    }
                                    is com.fitconnect.android.foundation.common.AppResult.Err -> {
                                        deleteMessage = resources.getString(R.string.athlete_settings_delete_denied)
                                        confirmDelete = false
                                    }
                                }
                            }
                        },
                    )
                }
            }
        }
        item {
            LocalDebugSettingsSlot.current?.invoke()
        }
        item {
            EliteStack {
                EliteButton(stringResource(R.string.athlete_settings_profile), onClick = onOpenProfile, variant = EliteButtonVariant.Secondary)
                EliteButton(stringResource(R.string.athlete_settings_telemetry), onClick = onOpenTelemetry, variant = EliteButtonVariant.Ghost)
            }
        }
    }
}
