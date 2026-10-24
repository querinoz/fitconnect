package com.fitconnect.android.designui.maps

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteChip
import com.fitconnect.shared.geo.RoutePoint
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.designui.R

/**
 * Route visualization shell: MapLibre primary, Canvas [EliteRouteMap] fallback.
 * Map failure never invents coordinates — capture remains independent.
 */
@Composable
fun FitConnectRouteMap(
    points: List<RoutePoint>,
    mode: EliteMapMode,
    modifier: Modifier = Modifier,
    phase: EliteMapPhase = if (points.size >= 2) EliteMapPhase.Success else EliteMapPhase.Empty,
    failureKind: EliteMapFailureKind = EliteMapFailureKind.None,
    completed: Boolean = false,
    followEnabled: Boolean = true,
    qualityLabel: String = "GPS",
    distanceM: Double? = null,
    durationMs: Long? = null,
    avgSpeedMps: Double? = null,
    onRetry: (() -> Unit)? = null,
    onFollowChange: ((Boolean) -> Unit)? = null,
    forceCanvasFallback: Boolean = false,
) {
    var localMapFailed by remember { mutableStateOf(false) }
    val mapFailed = forceCanvasFallback || MapRenderHooks.forceCanvasFallback || localMapFailed
    var camera by remember(followEnabled) {
        mutableStateOf(RouteCameraPolicy(followEnabled = followEnabled))
    }
    val vertices = points.map {
        EliteRouteVertex(it.latitude, it.longitude, altitudeM = it.altitudeM)
    }
    // Same parts as RouteCameraLogic.summaryText, rendered with localized words.
    val a11y = pluralStringResource(
        R.plurals.eos_map_summary,
        points.size,
        points.size,
        distanceM?.let { "%.2f km".format(it / 1000.0) } ?: stringResource(R.string.eos_map_distance_unavailable),
        durationMs?.let { RouteCameraLogic.formatDuration(it) } ?: stringResource(R.string.eos_map_duration_unavailable),
        avgSpeedMps?.let { "%.1f km/h".format(it * 3.6) } ?: stringResource(R.string.eos_map_speed_unavailable),
        qualityLabel,
    )
    val gpsQualityA11y = stringResource(R.string.eos_map_gps_quality_a11y, qualityLabel)
    val recenterA11y = stringResource(R.string.eos_map_recenter_a11y)

    Column(
        modifier = modifier
            .fillMaxWidth()
            .semantics { contentDescription = a11y }
            .testTag("fitconnect_route_map"),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            // Status only (not an action): non-clickable tag.
            com.fitconnect.android.designui.components.EliteTag(
                text = qualityLabel,
                modifier = Modifier
                    .testTag("route_gps_quality")
                    .semantics { contentDescription = gpsQualityA11y },
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (!completed && points.isNotEmpty()) {
                    Box(modifier = Modifier.testTag("outdoor_recenter")) {
                        EliteButton(
                            label = stringResource(if (camera.shouldFollow) R.string.eos_map_following else R.string.eos_map_recenter),
                            variant = EliteButtonVariant.Ghost,
                            onClick = {
                                camera = camera.recenter()
                                onFollowChange?.invoke(true)
                            },
                            modifier = Modifier
                                .testTag("route_recenter")
                                .semantics { contentDescription = recenterA11y },
                        )
                    }
                }
            }
        }
        Text(
            text = a11y,
            style = MaterialTheme.typography.bodySmall,
            modifier = Modifier
                .testTag("route_a11y_summary")
                .semantics { contentDescription = a11y },
        )
        Box(modifier = Modifier.fillMaxWidth()) {
            if (!mapFailed && phase == EliteMapPhase.Success && points.isNotEmpty()) {
                MapLibreRouteMap(
                    points = points,
                    follow = camera.shouldFollow,
                    completed = completed,
                    contentDescription = a11y,
                    onMapFailed = { localMapFailed = true },
                    onUserGesture = {
                        camera = camera.onUserGesture()
                        onFollowChange?.invoke(false)
                    },
                )
            } else {
                EliteRouteMap(
                    points = vertices,
                    mode = mode,
                    phase = phase,
                    failureKind = failureKind,
                    onRetry = onRetry,
                    contentDescription = a11y,
                    modifier = Modifier.testTag(
                        if (mapFailed) "elite_route_map_fallback" else "elite_route_map",
                    ),
                )
                if (mapFailed && phase == EliteMapPhase.Success) {
                    Text(
                        stringResource(R.string.eos_map_tiles_unavailable),
                        style = MaterialTheme.typography.labelSmall,
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .padding(8.dp)
                            .testTag("route_map_fallback_banner"),
                    )
                }
            }
        }
    }
}
