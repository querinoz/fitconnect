package com.fitconnect.android.athlete.ui.daily

import com.fitconnect.android.athlete.R
import androidx.compose.ui.res.stringResource
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.components.AthleteScreenScaffold
import com.fitconnect.android.designui.components.EliteBadge
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteMetricCard
import com.fitconnect.android.designui.components.EliteStack
import com.fitconnect.android.foundation.auth.DemoPersona
import com.fitconnect.android.telemetry.domain.MetricType
import kotlinx.coroutines.launch

@Composable
fun DailyActivityScreen() {
    val container = LocalAthleteContainer.current
    val scope = rememberCoroutineScope()
    var steps by remember { mutableStateOf<Double?>(null) }
    var calories by remember { mutableStateOf<Double?>(null) }
    var distance by remember { mutableStateOf<Double?>(null) }

    fun reload() {
        scope.launch {
            val overview = container.telemetry.athleteFacade.overview(
                container.platform.sessionStore.canonicalAthleteId(),
            )
            steps = overview.latestSteps?.value
            calories = overview.latestCalories?.value
            distance = overview.latestDistance?.value
        }
    }

    LaunchedEffect(Unit) {
        container.platform.analytics.screen("athlete_daily")
        reload()
    }

    val missing = steps == null && calories == null && distance == null

    AthleteScreenScaffold(
        title = stringResource(R.string.ath_daily_title),
        subtitle = "Steps · load · recovery · ${DemoPersona.MODE_LABEL}",
        overline = stringResource(R.string.athlete_os_overline_today),
        testTag = "athlete_daily",
    ) {
        item { EliteBadge(text = if (missing) "DATA SOURCE REQUIRED" else DemoPersona.MODE_LABEL) }
        item {
            EliteCard {
                EliteStack {
                    if (missing) {
                        Text(
                            "No steps / calories / distance in the telemetry store. Connect a source — values are not invented.",
                            style = MaterialTheme.typography.bodyLarge,
                        )
                    } else {
                        EliteMetricCard(label = "Steps", value = steps?.toInt()?.toString() ?: "UNAVAILABLE")
                        EliteMetricCard(label = "Calories", value = calories?.toInt()?.toString() ?: "UNAVAILABLE")
                        EliteMetricCard(label = "Distance", value = distance?.let { "%.2f km".format(it / 1000.0) } ?: "UNAVAILABLE")
                        EliteMetricCard(label = stringResource(R.string.ath_daily_active), value = stringResource(R.string.ath_unavailable))
                        EliteMetricCard(label = "Standing", value = "UNAVAILABLE")
                    }
                    Text(
                        "Goals and weekly trends require ${MetricType.STEPS.name} history. Empty store stays empty.",
                        style = MaterialTheme.typography.bodySmall,
                    )
                }
            }
        }
    }
}
