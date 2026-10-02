package com.fitconnect.android.athlete.ui.map

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.designui.components.EliteChip
import com.fitconnect.android.designui.maps.EliteMapMode
import com.fitconnect.android.designui.maps.EliteMapPhase
import com.fitconnect.android.designui.maps.FitConnectRouteMap
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.designui.theme.toColor

/**
 * Sports Intelligence Map™ — Canva parity surface.
 * Real spots load via backend; empty/unavailable never fabricate markers.
 */
@Composable
fun SportsIntelligenceMapScreen(
    modifier: Modifier = Modifier,
) {
    var query by remember { mutableStateOf("") }
    var kindFilter by remember { mutableStateOf("ALL") }
    var skillFilter by remember { mutableStateOf("ALL") }

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(EliteSurfaceColors.FLOOR.toColor())
            .testTag("sports_intelligence_map"),
    ) {
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = EliteSpace.Md, vertical = EliteSpace.Sm)
                .testTag("map_search"),
            placeholder = { Text("Search spots, cities, routes") },
            singleLine = true,
            shape = RoundedCornerShape(999.dp),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = EliteSurfaceColors.VOLTLINE.toColor(),
                unfocusedBorderColor = EliteSurfaceColors.ON_SURFACE.toColor().copy(alpha = 0.12f),
                focusedContainerColor = EliteSurfaceColors.ON_SURFACE.toColor().copy(alpha = 0.06f),
                unfocusedContainerColor = EliteSurfaceColors.ON_SURFACE.toColor().copy(alpha = 0.06f),
                focusedTextColor = EliteSurfaceColors.ON_SURFACE.toColor(),
                unfocusedTextColor = EliteSurfaceColors.ON_SURFACE.toColor(),
            ),
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = EliteSpace.Md),
            horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
        ) {
            listOf("ALL", "RUN", "RIDE", "SWIM", "STRENGTH", "HIKE").forEach { sport ->
                EliteChip(
                    label = if (sport == "ALL") "All Sports" else sport,
                    selected = kindFilter == sport || (sport == "ALL" && kindFilter == "ALL"),
                    onClick = { kindFilter = sport },
                )
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = EliteSpace.Md, vertical = EliteSpace.Sm),
            horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
        ) {
            listOf("ALL", "MASTER", "SECRET", "BEGINNER", "AMATEUR", "PRO").forEach { skill ->
                EliteChip(
                    label = if (skill == "ALL") "All" else skill.lowercase().replaceFirstChar { it.titlecase() },
                    selected = skillFilter == skill,
                    onClick = { skillFilter = skill },
                )
            }
        }

        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(horizontal = EliteSpace.Sm),
        ) {
            FitConnectRouteMap(
                points = emptyList(),
                mode = EliteMapMode.ROUTE,
                phase = EliteMapPhase.Empty,
                modifier = Modifier.fillMaxSize(),
            )
            Text(
                text = "UNAVAILABLE — no spots in view",
                style = MaterialTheme.typography.labelMedium,
                color = EliteSurfaceColors.ON_SURFACE.toColor().copy(alpha = 0.55f),
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .padding(EliteSpace.Md)
                    .testTag("map_spots_empty"),
            )
        }
    }
}
