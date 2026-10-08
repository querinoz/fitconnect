package com.fitconnect.android.coach.ui.athletes

import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import com.fitconnect.android.coach.domain.AthleteDetail
import com.fitconnect.android.coach.ui.LocalCoachContainer
import com.fitconnect.android.coach.ui.components.CoachLoad
import com.fitconnect.android.coach.ui.components.CoachScreenScaffold
import com.fitconnect.android.designui.charts.EliteChart
import com.fitconnect.android.designui.charts.EliteChartKind
import com.fitconnect.android.designui.charts.EliteChartModel
import com.fitconnect.android.designui.charts.EliteChartPoint
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteMetricCard
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.telemetry.integration.CoachAthleteTelemetry
import kotlinx.coroutines.launch
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R

@Composable
fun AthleteDetailScreen(athleteId: String) {
    val container = LocalCoachContainer.current
    val scope = rememberCoroutineScope()
    var result by remember { mutableStateOf<AppResult<AthleteDetail>?>(null) }
    var telemetry by remember { mutableStateOf<CoachAthleteTelemetry?>(null) }
    fun reload() {
        scope.launch {
            result = container.coachRepository.athleteDetail(athleteId)
            telemetry = container.coachTelemetry.athleteTelemetry(COACH_ID, athleteId)
        }
    }
    LaunchedEffect(athleteId) {
        container.platform.analytics.screen("coach_athlete_detail")
        reload()
    }

    CoachLoad(result, ::reload) { detail ->
        CoachScreenScaffold(
            title = detail.roster.displayName,
            subtitle = stringResource(R.string.coach_overview_performance_recovery_notes_files),
            testTag = "coach_athlete_detail",
        ) {
            item {
                EliteMetricCard(label = stringResource(R.string.coach_hrv), value = detail.hrvMs?.let { "$it ms" } ?: stringResource(R.string.coach_not_connected))
                EliteMetricCard(label = stringResource(R.string.coach_sleep), value = detail.sleepQuality?.toString() ?: stringResource(R.string.coach_not_connected))
                EliteMetricCard(label = stringResource(R.string.coach_recovery), value = detail.roster.recovery?.toString() ?: stringResource(R.string.coach_not_connected))
                EliteMetricCard(label = stringResource(R.string.coach_load), value = detail.trainingLoad?.toString() ?: stringResource(R.string.coach_not_connected))
                EliteMetricCard(label = stringResource(R.string.coach_weight), value = detail.bodyWeightKg?.let { "$it kg" } ?: stringResource(R.string.coach_not_connected))
            }
            item {
                EliteChart(
                    model = EliteChartModel(
                        kind = EliteChartKind.PERFORMANCE,
                        points = detail.performanceTimeline.mapIndexed { i, p ->
                            EliteChartPoint(i.toFloat(), p.value)
                        },
                        contentDescription = stringResource(R.string.coach_performance_timeline),
                    ),
                )
            }
            item { Text(stringResource(R.string.coach_programs), style = MaterialTheme.typography.titleMedium) }
            items(detail.programs) { Text(it, style = MaterialTheme.typography.bodyLarge) }
            item { Text(stringResource(R.string.coach_goals), style = MaterialTheme.typography.titleMedium) }
            items(detail.goals) { Text(it, style = MaterialTheme.typography.bodyLarge) }
            item { Text(stringResource(R.string.coach_achievements), style = MaterialTheme.typography.titleMedium) }
            items(detail.achievements) { Text(it, style = MaterialTheme.typography.bodyLarge) }
            item { Text(stringResource(R.string.coach_coach_notes), style = MaterialTheme.typography.titleMedium) }
            items(detail.coachNotes) { note ->
                EliteCard { Text(note, style = MaterialTheme.typography.bodyLarge) }
            }
            item {
                Text(stringResource(R.string.coach_medical), style = MaterialTheme.typography.titleMedium)
                Text(detail.roster.medicalNotes ?: stringResource(R.string.coach_none_on_file), style = MaterialTheme.typography.bodyMedium)
            }
            item { Text(stringResource(R.string.coach_files), style = MaterialTheme.typography.titleMedium) }
            items(detail.files, key = { it.id }) { file ->
                EliteCard { Text("${file.name} · ${file.mime}", style = MaterialTheme.typography.bodyMedium) }
            }
            item { Text(stringResource(R.string.coach_telemetry_athlete_authorized), style = MaterialTheme.typography.titleMedium) }
            item {
                val shared = telemetry
                if (shared == null || shared.sharedMetrics.isEmpty()) {
                    Text(
                        stringResource(R.string.coach_no_telemetry),
                        style = MaterialTheme.typography.bodyMedium,
                    )
                } else {
                    shared.vitals.forEach { (metric, value) ->
                        val trend = shared.trends[metric]?.let { delta ->
                            if (delta >= 0) " · +%.1f 14d".format(delta) else " · %.1f 14d".format(delta)
                        }.orEmpty()
                        EliteMetricCard(
                            label = metric.name.lowercase().replace('_', ' '),
                            value = "%.0f%s".format(value, trend),
                        )
                    }
                }
            }
            item { Text(stringResource(R.string.coach_connected_devices), style = MaterialTheme.typography.titleMedium) }
            items(detail.devices) { Text(it, style = MaterialTheme.typography.bodyMedium) }
            item { Text(stringResource(R.string.coach_session_history), style = MaterialTheme.typography.titleMedium) }
            items(detail.sessionHistoryIds) { Text(it, style = MaterialTheme.typography.bodyMedium) }
            item {
                EliteButton(
                    label = if (detail.roster.favorite) stringResource(R.string.coach_unfavorite) else stringResource(R.string.coach_favorite),
                    variant = EliteButtonVariant.Secondary,
                    onClick = {
                        scope.launch {
                            container.coachRepository.toggleFavorite(athleteId)
                            reload()
                        }
                    },
                )
            }
        }
    }
}

private const val COACH_ID = "coach-1"
