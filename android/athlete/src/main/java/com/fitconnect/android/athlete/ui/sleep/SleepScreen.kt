package com.fitconnect.android.athlete.ui.sleep

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.components.AthleteScreenScaffold
import com.fitconnect.android.athlete.ui.recovery.EmptyNote
import com.fitconnect.android.athlete.ui.recovery.HealthRing
import com.fitconnect.android.athlete.ui.recovery.MetricTiles
import com.fitconnect.android.athlete.ui.recovery.SectionTitle
import com.fitconnect.android.athlete.ui.recovery.formatMinutes
import com.fitconnect.shared.intelligence.PerformanceIntelligence

/** Zenith 17: only real telemetry sleep; stages/SpO2 never fabricated. */
@Composable
fun SleepScreen() {
    val container = LocalAthleteContainer.current
    var durationMin by remember { mutableStateOf<Int?>(null) }
    LaunchedEffect(Unit) {
        container.platform.analytics.screen("athlete_sleep")
        val overview = runCatching {
            container.telemetry.athleteFacade.overview(container.platform.sessionStore.canonicalAthleteId())
        }.getOrNull()
        durationMin = overview?.latestSleep?.let { (it.value / 60).toInt() }?.takeIf { it > 0 }
    }
    val score = PerformanceIntelligence.sleepScore(durationMin, efficiencyPct = null)
    AthleteScreenScaffold(
        title = stringResource(R.string.athlete_sleep_title),
        subtitle = stringResource(R.string.athlete_sleep_subtitle),
        overline = stringResource(R.string.athlete_os_overline_sleep),
        testTag = "athlete_sleep",
    ) {
        item {
            HealthRing(
                if (score.available) score.score else null,
                stringResource(R.string.athlete_sleep_score),
                stringResource(if (score.available) R.string.athlete_sleep_score_caption else R.string.athlete_health_no_source),
                "sleep_ring",
            )
        }
        item {
            MetricTiles(listOf(
                Triple(stringResource(R.string.athlete_sleep_duration), durationMin?.let(::formatMinutes), "sleep_tile_duration"),
                Triple(stringResource(R.string.athlete_sleep_efficiency), score.efficiencyPct?.let { "$it%" }, "sleep_tile_efficiency"),
                Triple(stringResource(R.string.athlete_sleep_spo2), null, "sleep_tile_spo2"),
            ))
        }
        item { SectionTitle(stringResource(R.string.athlete_sleep_stages)) }
        item { EmptyNote(stringResource(R.string.athlete_sleep_stages_empty), "sleep_stages_empty") }
        if (!score.available) item { EmptyNote(stringResource(R.string.athlete_health_connect_hint), "sleep_empty_hint") }
    }
}
