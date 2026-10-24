package com.fitconnect.android.coach.ui.analytics

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R
import com.fitconnect.android.coach.domain.AnalyticsSnapshot
import com.fitconnect.android.coach.ui.LocalCoachContainer
import com.fitconnect.android.coach.ui.components.CoachLoad
import com.fitconnect.android.coach.ui.components.CoachScreenScaffold
import com.fitconnect.android.coach.ui.components.ZEmpty
import com.fitconnect.android.coach.ui.components.ZSection
import com.fitconnect.android.coach.ui.components.ZTileGrid
import com.fitconnect.android.coach.ui.components.honestEuros
import com.fitconnect.android.coach.ui.components.honestPercent
import com.fitconnect.android.designui.charts.EliteChart
import com.fitconnect.android.designui.charts.EliteChartKind
import com.fitconnect.android.designui.charts.EliteChartModel
import com.fitconnect.android.designui.charts.EliteChartPoint
import com.fitconnect.android.foundation.common.AppResult
import kotlinx.coroutines.launch

/** Coach Ascend (Zenith 16 for coach): squad KPIs, only real API values; local demo = Sem dados. */
@Composable
fun AnalyticsScreen() {
    val container = LocalCoachContainer.current
    val scope = rememberCoroutineScope()
    var result by remember { mutableStateOf<AppResult<AnalyticsSnapshot>?>(null) }
    var localDemo by remember { mutableStateOf(true) }
    fun reload() { scope.launch {
        localDemo = container.platform.sessionStore.snapshot().isLocalDemo
        result = container.coachRepository.analytics()
    } }
    LaunchedEffect(Unit) {
        container.platform.analytics.screen("coach_analytics")
        reload()
    }

    CoachLoad(result, ::reload) { a ->
        val m = a.customMetrics
        CoachScreenScaffold(
            title = stringResource(R.string.coach_z_ascend_title),
            subtitle = stringResource(R.string.coach_z_ascend_subtitle),
            testTag = "coach_analytics",
        ) {
            item {
                ZTileGrid(listOf(
                    Triple(stringResource(R.string.coach_attendance), honestPercent(localDemo, false, a.attendancePercent), "coach_kpi_attendance"),
                    Triple(stringResource(R.string.coach_completion), honestPercent(localDemo, false, a.programCompletionPercent), "coach_kpi_completion"),
                    Triple(stringResource(R.string.coach_retention), honestPercent(localDemo, m["retention_unavailable"] == 1.0, a.retentionPercent), "coach_kpi_retention"),
                    Triple(stringResource(R.string.coach_conversion), honestPercent(localDemo, m["conversion_unavailable"] == 1.0, a.conversionPercent), "coach_kpi_conversion"),
                    Triple(stringResource(R.string.coach_revenue), honestEuros(localDemo, m["revenue_unavailable"] == 1.0, a.revenueCents.toLong()), "coach_kpi_revenue"),
                ))
            }
            item { ZSection(stringResource(R.string.coach_athlete_evolution)) }
            item {
                if (a.athleteEvolution.size >= 2 && !localDemo) EliteChart(EliteChartModel(kind = EliteChartKind.PERFORMANCE, points = a.athleteEvolution.mapIndexed { i, p -> EliteChartPoint(i.toFloat(), p.value) }, contentDescription = stringResource(R.string.coach_athlete_evolution)))
                else ZEmpty(stringResource(R.string.coach_z_trend_empty), "coach_evolution_empty")
            }
            item { ZSection(stringResource(R.string.coach_recovery_trends)) }
            item {
                if (a.recoveryTrend.size >= 2 && !localDemo) EliteChart(EliteChartModel(kind = EliteChartKind.RECOVERY, points = a.recoveryTrend.mapIndexed { i, p -> EliteChartPoint(i.toFloat(), p.value) }, contentDescription = stringResource(R.string.coach_recovery_trends)))
                else ZEmpty(stringResource(R.string.coach_z_trend_empty), "coach_recovery_empty")
            }
            if (localDemo) item { ZEmpty(stringResource(R.string.coach_z_demo_hidden), "coach_analytics_demo_note") }
        }
    }
}
