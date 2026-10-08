package com.fitconnect.android.athlete.ui.profile

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Bolt
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.FitnessCenter
import androidx.compose.material.icons.outlined.MusicNote
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material.icons.outlined.Watch
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.annotation.StringRes
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.connections.ConnectionCategory
import com.fitconnect.android.athlete.connections.ConnectionState
import com.fitconnect.android.athlete.connections.DefaultConnectionsCatalog
import com.fitconnect.android.athlete.connections.IntegrationConnection
import com.fitconnect.android.designui.components.EliteSettingsRow
import com.fitconnect.android.designui.components.EliteStack
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.theme.EliteSpace

/**
 * Profile → Connections hub: devices, fitness, music, social, automation.
 * Tokens never rendered — status only.
 */
@Composable
fun ConnectionCenterCard(
    onOpenSettings: () -> Unit,
    onOpenTelemetry: () -> Unit,
    catalog: DefaultConnectionsCatalog = DefaultConnectionsCatalog(),
) {
    EosPremiumCard(
        modifier = Modifier
            .fillMaxWidth()
            .testTag("profile_connections"),
    ) {
        EliteStack(spacing = EliteSpace.Md) {
            Text(stringResource(R.string.athlete_connections_title), style = MaterialTheme.typography.titleSmall)
            Text(
                stringResource(R.string.athlete_connections_body),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )

            Section(ConnectionCategory.DEVICES, catalog) { row ->
                when (row.id) {
                    "health_connect" -> onOpenTelemetry()
                    else -> onOpenSettings()
                }
            }
            Section(ConnectionCategory.FITNESS, catalog) { onOpenSettings() }
            Section(ConnectionCategory.MUSIC, catalog) { onOpenSettings() }
            Section(ConnectionCategory.SOCIAL, catalog) { onOpenSettings() }
            Section(ConnectionCategory.AUTOMATION, catalog) { onOpenSettings() }
            Section(ConnectionCategory.CALENDAR, catalog) { onOpenSettings() }
        }
    }
}

@Composable
private fun Section(
    category: ConnectionCategory,
    catalog: DefaultConnectionsCatalog,
    onClick: (IntegrationConnection) -> Unit,
) {
    EliteSysLabel(category.name.replace('_', ' '))
    catalog.byCategory(category).forEach { row ->
        EliteSettingsRow(
            title = row.displayName,
            icon = when (category) {
                ConnectionCategory.DEVICES -> Icons.Outlined.Watch
                ConnectionCategory.FITNESS -> Icons.Outlined.FitnessCenter
                ConnectionCategory.MUSIC -> Icons.Outlined.MusicNote
                ConnectionCategory.SOCIAL -> Icons.Outlined.Share
                ConnectionCategory.AUTOMATION -> Icons.Outlined.Bolt
                ConnectionCategory.CALENDAR -> Icons.Outlined.CalendarMonth
            },
            trailing = stringResource(row.state.labelRes()),
            onClick = { onClick(row) },
        )
        row.detail?.let {
            Text(it, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@StringRes
private fun ConnectionState.labelRes(): Int = when (this) {
    ConnectionState.DISCONNECTED -> R.string.athlete_connection_state_disconnected
    ConnectionState.CONNECTED -> R.string.athlete_connection_state_connected
    ConnectionState.SYNCING -> R.string.athlete_connection_state_syncing
    ConnectionState.EXPIRED -> R.string.athlete_connection_state_expired
    ConnectionState.NEEDS_ATTENTION -> R.string.athlete_connection_state_attention
    ConnectionState.PERMISSION_REQUIRED -> R.string.athlete_connection_state_permission
}
