package com.fitconnect.android.designui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.designui.R
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.theme.AccentPreset
import com.fitconnect.android.foundation.theme.ThemeMode

@Composable
fun EliteAppearancePicker(
    mode: ThemeMode,
    onModeChange: (ThemeMode) -> Unit,
    modifier: Modifier = Modifier,
    accent: AccentPreset? = null,
    onAccentChange: ((AccentPreset) -> Unit)? = null,
) {
    Column(
        modifier = modifier
            .fillMaxWidth()
            .testTag("appearance_picker"),
        verticalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
    ) {
        EliteSysLabel(stringResource(R.string.eos_appearance_label).uppercase())
        Text(
            stringResource(R.string.eos_appearance_title),
            style = MaterialTheme.typography.titleMedium,
            color = MaterialTheme.colorScheme.onSurface,
        )
        Text(
            stringResource(R.string.eos_appearance_body),
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        EliteFlowRow(
            modifier = Modifier.selectableGroup(),
            spacing = EliteSpace.Xs,
        ) {
            listOf(
                ThemeMode.DARK to stringResource(R.string.eos_appearance_dark),
                ThemeMode.LIGHT to stringResource(R.string.eos_appearance_light),
                ThemeMode.SYSTEM to stringResource(R.string.eos_appearance_system),
            ).forEach { (value, label) ->
                EliteChip(
                    label = label,
                    selected = mode == value,
                    onClick = { onModeChange(value) },
                    modifier = Modifier.testTag("appearance_${value.name.lowercase()}"),
                )
            }
        }
        if (accent != null && onAccentChange != null) {
            EliteSysLabel(stringResource(R.string.eos_accent_label).uppercase())
            Text(
                stringResource(R.string.eos_accent_body),
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            EliteFlowRow(
                modifier = Modifier.selectableGroup(),
                spacing = EliteSpace.Xs,
            ) {
                listOf(
                    AccentPreset.VOLTLINE to stringResource(R.string.eos_accent_voltline),
                    AccentPreset.VOLT_400 to stringResource(R.string.eos_accent_neon),
                    AccentPreset.VOLT_300 to stringResource(R.string.eos_accent_spring),
                    AccentPreset.VOLT_600 to stringResource(R.string.eos_accent_gold_green),
                ).forEach { (value, label) ->
                    EliteChip(
                        label = label,
                        selected = accent == value,
                        onClick = { onAccentChange(value) },
                        modifier = Modifier.testTag("accent_${value.name.lowercase()}"),
                    )
                }
            }
        }
    }
}
