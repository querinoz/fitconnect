package com.fitconnect.android.coach.ui.analytics

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import com.fitconnect.android.coach.domain.AnalyticsSnapshot
import com.fitconnect.android.coach.ui.LocalCoachContainer
import com.fitconnect.android.coach.ui.components.CoachLoad
import com.fitconnect.android.coach.ui.components.CoachScreenScaffold
import com.fitconnect.android.designui.charts.EliteChart
import com.fitconnect.android.designui.charts.EliteChartKind
import com.fitconnect.android.designui.charts.EliteChartModel
import com.fitconnect.android.designui.charts.EliteChartPoint
import com.fitconnect.android.designui.components.EliteMetricCard
import com.fitconnect.android.foundation.common.AppResult
import kotlinx.coroutines.launch
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R

@Composable
fun AnalyticsScreen() {
    val container = LocalCoachContainer.current
    val scope = rememberCoroutineScope()
    var result by remember { mutableStateOf<AppResult<AnalyticsSnapshot>?>(null) }
    fun reload() { scope.launch { result = container.coachRepository.analytics() } }
    LaunchedEffect(Unit) {
        container.platform.analytics.screen("coach_analytics")
        reload()
    }

    CoachLoad(result, ::reload) { analytics ->
        CoachScreenScaffold(
            title = stringResource(R.string.coach_analytics),
            subtitle = stringResource(R.string.coach_derived_from_roster_sessions_no_fabricated),
            testTag = "coach_analytics",
        ) {
            item {
                val retentionUnavailable = analytics.customMetrics["retention_unavailable"] == 1.0
                val conversionUnavailable = analytics.customMetrics["conversion_unavailable"] == 1.0
                val revenueUnavailable = analytics.customMetrics["revenue_unavailable"] == 1.0
                EliteMetricCard(label = stringResource(R.string.coach_attendance), value = "${analytics.attendancePercent}%")
                EliteMetricCard(label = stringResource(R.string.coach_completion), value = "${analytics.programCompletionPercent}%")
                EliteMetricCard(
                    label = stringResource(R.string.coach_retention),
                    value = if (retentionUnavailable) stringResource(R.string.coach_unavailable) else "${analytics.retentionPercent}%",
                )
                EliteMetricCard(
                    label = stringResource(R.string.coach_conversion),
                    value = if (conversionUnavailable) stringResource(R.string.coach_unavailable) else "${analytics.conversionPercent}%",
                )
                EliteMetricCard(
                    label = stringResource(R.string.coach_revenue),
                    value = if (revenueUnavailable) stringResource(R.string.coach_unavailable) else "€${analytics.revenueCents / 100}",
                )
            }
            item {
                Text(stringResource(R.string.coach_athlete_evolution), style = MaterialTheme.typography.titleMedium)
                EliteChart(
                    model = EliteChartModel(
                        kind = EliteChartKind.PERFORMANCE,
                        points = analytics.athleteEvolution.mapIndexed { i, p ->
                            EliteChartPoint(i.toFloat(), p.value)
                        },
                        contentDescription = stringResource(R.string.coach_athlete_evolution),
                    ),
                )
            }
            item {
                Text(stringResource(R.string.coach_recovery_trends), style = MaterialTheme.typography.titleMedium)
                EliteChart(
                    model = EliteChartModel(
                        kind = EliteChartKind.RECOVERY,
                        points = analytics.recoveryTrend.mapIndexed { i, p ->
                            EliteChartPoint(i.toFloat(), p.value)
                        },
                        contentDescription = stringResource(R.string.coach_recovery_trends),
                    ),
                )
            }
            item { Text(stringResource(R.string.coach_custom_metrics), style = MaterialTheme.typography.titleMedium) }
            item {
                analytics.customMetrics.forEach { (k, v) ->
                    Text("$k · $v", style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
    }
}
