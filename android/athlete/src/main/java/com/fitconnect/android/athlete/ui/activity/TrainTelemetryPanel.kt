package com.fitconnect.android.athlete.ui.activity

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import com.fitconnect.android.designui.charts.EliteChartPalette
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.designui.neumorphic.EosNeumorphicColors
import com.fitconnect.android.designui.neumorphic.EosPremiumWell
import com.fitconnect.android.designui.theme.EliteMetricTextStyle
import com.fitconnect.android.designui.theme.EliteSpace
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R

@Composable
fun TrainTelemetryPanel(
    cells: List<Pair<String, String>>,
    /** Stable, untranslated cell keys (ZONE, GPS, ENERGY...) used for colour semantics; defaults to the labels. */
    keys: List<String> = cells.map { it.first },
    modifier: Modifier = Modifier,
) {
    EosPremiumWell(
        modifier = modifier
            .fillMaxWidth()
            .testTag("activity_telemetry_panel"),
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
            EliteSysLabel(stringResource(R.string.athlete_telemetry_live_metrics))
            cells.zip(keys + List((cells.size - keys.size).coerceAtLeast(0)) { "" }).chunked(3).forEach { row ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
                ) {
                    row.forEach { (cell, key) ->
                        val (label, value) = cell
                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(EliteSpace.Xxs),
                        ) {
                            EliteSysLabel(label)
                            Text(
                                text = value,
                                style = EliteMetricTextStyle,
                                color = telemetryValueColor(key.ifBlank { label }),
                            )
                        }
                    }
                    repeat(3 - row.size) {
                        Column(modifier = Modifier.weight(1f)) {}
                    }
                }
            }
        }
    }
}

internal fun telemetryValueColor(label: String) = when (label) {
    "ZONE" -> EliteChartPalette.zone(3)
    "GPS" -> EliteChartPalette.Secondary
    "ENERGY" -> EliteChartPalette.Success
    else -> EosNeumorphicColors.TextPrimary
}
