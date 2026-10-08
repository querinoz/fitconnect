package com.fitconnect.android.coach.ui.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.platform.LocalContext
import com.fitconnect.android.coach.ui.LocalCoachContainer
import com.fitconnect.android.coach.ui.components.CoachScreenScaffold
import com.fitconnect.android.designui.components.EliteAppearancePicker
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteLanguagePicker
import com.fitconnect.android.designui.components.EliteZenithHeader
import com.fitconnect.android.designui.components.HexBadge
import com.fitconnect.android.designui.components.HexBadgeTone
import com.fitconnect.android.designui.components.HexStatus
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.i18n.AppLocale
import com.fitconnect.android.foundation.i18n.LocaleApplier
import com.fitconnect.android.foundation.theme.AccentPreset
import com.fitconnect.android.foundation.theme.ThemeMode
import kotlinx.coroutines.launch
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R

@Composable
fun CoachSettingsScreen() {
    val container = LocalCoachContainer.current
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val themeMode by container.platform.themeSettings.observe().collectAsState(initial = ThemeMode.SYSTEM)
    val accent by container.platform.themeSettings.observeAccent()
        .collectAsState(initial = AccentPreset.VOLTLINE)
    val locale by container.platform.localeManager.observe().collectAsState(initial = com.fitconnect.android.foundation.i18n.DEFAULT_APP_LOCALE)

    CoachScreenScaffold(
        title = stringResource(R.string.coach_settings),
        subtitle = stringResource(R.string.coach_appearance_language),
        overline = stringResource(R.string.coach_coach_os_prefs),
        testTag = "coach_settings",
        showTitle = false,
    ) {
        item {
            EosPremiumCard {
                Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Md)) {
                    EliteZenithHeader(
                        sysLabel = stringResource(R.string.coach_settings_command),
                        title = stringResource(R.string.coach_settings),
                        subtitle = stringResource(R.string.coach_appearance_language_and_connected_account_controls),
                        badge = { HexBadge("SYS", tone = HexBadgeTone.Iris) },
                    )
                    HexStatus(stringResource(R.string.coach_pending_human_for_fcm_prod))
                }
            }
        }
        item {
            EliteCard {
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
                Text(
                    stringResource(R.string.coach_settings_fcm),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
        }
    }
}
