package com.fitconnect.android.athlete.ui.activity

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.components.AthleteScreenScaffold
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.sports.domain.gpsSupported
import kotlinx.coroutines.launch
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.ui.i18n.AthleteCopy

/**
 * Dedicated GPS / Routes hub — TRAIN may deep-link here; not embedded in the training mega-scroll.
 */
@Composable
fun RoutesHubScreen(
    onOpenRoute: (String) -> Unit = {},
) {
    val container = LocalAthleteContainer.current
    val scope = rememberCoroutineScope()
    var sportLabel by remember { mutableStateOf<String?>(null) }
    var sportKey by remember { mutableStateOf<String?>(null) }
    var gpsOk by remember { mutableStateOf(false) }
    var activeId by remember { mutableStateOf<String?>(null) }
    var hint by remember { mutableStateOf<String?>(null) }
    val noGpsHint = stringResource(R.string.athlete_routes_no_gps_hint)

    fun reload() {
        scope.launch {
            when (val id = container.sportsIdentity.getIdentity()) {
                is AppResult.Ok -> {
                    val sport = id.value.primarySport
                    val def = sport?.let { container.sportsEngine.profile(it) }
                    sportLabel = def?.displayName
                    sportKey = sport?.value
                    gpsOk = def?.gpsSupported() == true
                }
                is AppResult.Err -> {
                    sportLabel = null
                    gpsOk = false
                }
            }
            val userId = container.platform.sessionStore.canonicalAthleteId().ifBlank { "local" }
            activeId = container.gpsRouteStore.activeSession(userId)?.activityId
            hint = if (!gpsOk) {
                noGpsHint
            } else {
                null
            }
        }
    }

    LaunchedEffect(Unit) {
        container.platform.analytics.screen("athlete_routes")
        reload()
    }

    AthleteScreenScaffold(
        title = stringResource(R.string.athlete_routes_title),
        subtitle = sportLabel?.let { label ->
            stringResource(R.string.athlete_routes_subtitle_sport, sportKey?.let { AthleteCopy.sportOr(it, label) } ?: label)
        }
            ?: stringResource(R.string.athlete_routes_subtitle),
        testTag = "athlete_routes",
    ) {
        item {
            EosPremiumCard(modifier = Modifier.fillMaxWidth().testTag("routes_hub_status")) {
                Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                    EliteSysLabel(stringResource(R.string.athlete_routes_capability))
                    Text(
                        if (gpsOk) {
                            stringResource(R.string.athlete_routes_gps_ok)
                        } else {
                            stringResource(R.string.athlete_routes_gps_none)
                        },
                        style = MaterialTheme.typography.bodyMedium,
                    )
                    hint?.let {
                        Text(
                            it,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    activeId?.let { id ->
                        Text(stringResource(R.string.athlete_routes_active_session, id), style = MaterialTheme.typography.bodySmall)
                        EliteButton(
                            label = stringResource(R.string.athlete_routes_open),
                            onClick = { onOpenRoute(id) },
                            variant = EliteButtonVariant.Primary,
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("routes_open_active"),
                        )
                    }
                    if (activeId == null) {
                        Text(
                            stringResource(R.string.athlete_routes_empty),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.testTag("routes_empty"),
                        )
                    }
                }
            }
        }
    }
}
