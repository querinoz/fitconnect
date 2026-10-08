package com.fitconnect.android.athlete.ui.home

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteStack
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.fitness.domain.HealthConnectSdkState
import com.fitconnect.android.fitness.healthconnect.HealthConnectPermissionState
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R

@Composable
fun HealthConnectStatusCard(
    state: HealthConnectSdkState,
    onAction: () -> Unit,
    modifier: Modifier = Modifier,
) {
    if (state == HealthConnectSdkState.AVAILABLE) return
    val title = if (state == HealthConnectSdkState.NEEDS_UPDATE) {
        stringResource(R.string.athlete_hc_update_title)
    } else {
        stringResource(R.string.athlete_hc_link_title)
    }
    val body = if (state == HealthConnectSdkState.NEEDS_UPDATE) {
        stringResource(R.string.athlete_hc_update_body)
    } else {
        stringResource(R.string.athlete_hc_install_body)
    }
    val cta = stringResource(if (state == HealthConnectSdkState.NEEDS_UPDATE) R.string.athlete_hc_update_cta else R.string.athlete_hc_install_cta)
    EliteCard(modifier = modifier.testTag("health_connect_status")) {
        EliteStack {
            EliteSysLabel("HEALTH CONNECT")
            Text(title)
            Text(body)
            EliteButton(label = cta, onClick = onAction, contentDescription = cta)
        }
    }
}

@Composable
fun HealthConnectPermissionCard(
    permissionState: HealthConnectPermissionState,
    onRequestPermissions: () -> Unit,
    onOpenSettings: () -> Unit,
    modifier: Modifier = Modifier,
) {
    if (permissionState == HealthConnectPermissionState.GRANTED) return
    val title = when (permissionState) {
        HealthConnectPermissionState.PARTIAL -> stringResource(R.string.athlete_hc_partial_title)
        else -> stringResource(R.string.athlete_hc_allow_title)
    }
    val body = when (permissionState) {
        HealthConnectPermissionState.PARTIAL ->
            stringResource(R.string.athlete_hc_partial_body)
        else ->
            stringResource(R.string.athlete_hc_allow_body)
    }
    EliteCard(modifier = modifier.testTag("health_connect_permissions")) {
        EliteStack {
            EliteSysLabel(stringResource(R.string.athlete_hc_permissions_label))
            Text(title)
            Text(body)
            EliteButton(
                label = if (permissionState == HealthConnectPermissionState.PARTIAL) {
                    stringResource(R.string.athlete_hc_open_settings)
                } else {
                    stringResource(R.string.athlete_hc_grant)
                },
                onClick = if (permissionState == HealthConnectPermissionState.PARTIAL) {
                    onOpenSettings
                } else {
                    onRequestPermissions
                },
                contentDescription = if (permissionState == HealthConnectPermissionState.PARTIAL) {
                    stringResource(R.string.athlete_hc_open_settings_a11y)
                } else {
                    stringResource(R.string.athlete_hc_grant_a11y)
                },
            )
        }
    }
}
