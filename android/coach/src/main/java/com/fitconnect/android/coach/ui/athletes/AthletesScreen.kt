package com.fitconnect.android.coach.ui.athletes

import com.fitconnect.android.coach.ui.CoachCopy
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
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
import com.fitconnect.android.coach.domain.AthleteStatus
import com.fitconnect.android.coach.domain.RosterAthlete
import com.fitconnect.android.coach.ui.LocalCoachContainer
import com.fitconnect.android.coach.ui.components.CoachLoad
import com.fitconnect.android.coach.ui.components.CoachScreenScaffold
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteChip
import com.fitconnect.android.designui.components.ElitePersonCard
import com.fitconnect.android.designui.components.EliteSwitch
import com.fitconnect.android.designui.components.EliteTextField
import com.fitconnect.android.designui.components.EliteZenithHeader
import com.fitconnect.android.designui.components.HexBadge
import com.fitconnect.android.designui.components.HexBadgeTone
import com.fitconnect.android.designui.components.HexStatus
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.common.AppResult
import kotlinx.coroutines.launch
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R

@Composable
fun AthletesScreen(onOpenAthlete: (String) -> Unit) {
    val container = LocalCoachContainer.current
    val scope = rememberCoroutineScope()
    var query by remember { mutableStateOf("") }
    var tag by remember { mutableStateOf("") }
    var group by remember { mutableStateOf("") }
    var favoritesOnly by remember { mutableStateOf(false) }
    var atRiskOnly by remember { mutableStateOf(false) }
    var result by remember { mutableStateOf<AppResult<List<RosterAthlete>>?>(null) }

    fun reload() {
        scope.launch {
            result = container.coachRepository.roster(
                query = query.ifBlank { null },
                tag = tag.ifBlank { null },
                group = group.ifBlank { null },
                favoritesOnly = favoritesOnly,
                status = if (atRiskOnly) AthleteStatus.AT_RISK else null,
            )
        }
    }

    LaunchedEffect(query, tag, group, favoritesOnly, atRiskOnly) {
        container.platform.analytics.screen("coach_athletes")
        reload()
    }

    CoachLoad(result, ::reload) { athletes ->
        CoachScreenScaffold(
            title = stringResource(R.string.coach_athletes),
            subtitle = stringResource(R.string.coach_search_filters_tags_groups_teams_status),
            testTag = "coach_athletes",
            showTitle = false,
        ) {
            item {
                EosPremiumCard {
                    Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Md)) {
                        EliteZenithHeader(
                            sysLabel = stringResource(R.string.coach_roster_command),
                            title = stringResource(R.string.coach_athletes),
                            subtitle = stringResource(R.string.coach_filter_roster_health_favorites_and_at),
                            badge = {
                                HexBadge(
                                    text = athletes.size.coerceAtMost(99).toString().padStart(2, '0'),
                                    tone = HexBadgeTone.Telemetry,
                                )
                            },
                        )
                        EliteTextField(value = query, onValueChange = { query = it }, label = stringResource(R.string.coach_search))
                        EliteTextField(value = tag, onValueChange = { tag = it }, label = stringResource(R.string.coach_tag))
                        Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Md)) {
                            EliteSwitch(checked = favoritesOnly, onCheckedChange = { favoritesOnly = it })
                            Text(stringResource(R.string.coach_favorites), style = MaterialTheme.typography.bodyLarge)
                            EliteSwitch(checked = atRiskOnly, onCheckedChange = { atRiskOnly = it })
                            Text(stringResource(R.string.coach_at_risk), style = MaterialTheme.typography.bodyLarge)
                        }
                    }
                }
            }
            items(athletes, key = { it.id }) { athlete ->
                EosPremiumCard(onClick = { onOpenAthlete(athlete.id) }) {
                    ElitePersonCard(
                        title = athlete.displayName + if (athlete.favorite) " ★" else "",
                        subtitle = stringResource(
                            R.string.coach_roster_line,
                            CoachCopy.athleteStatus(athlete.status),
                            athlete.readiness?.toString() ?: stringResource(R.string.coach_not_connected),
                            athlete.recovery?.toString() ?: stringResource(R.string.coach_not_connected),
                            athlete.attendancePercent,
                        ) + (athlete.team?.let { " · $it" } ?: ""),
                    )
                    HexStatus(CoachCopy.athleteStatus(athlete.status))
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(EliteSpace.Xs),
                        content = {
                            athlete.tags.forEach { t ->
                                EliteChip(label = t, onClick = { tag = t })
                            }
                            athlete.groups.forEach { g ->
                                EliteChip(
                                    label = g,
                                    selected = group.equals(g, ignoreCase = true),
                                    onClick = { group = if (group.equals(g, ignoreCase = true)) "" else g },
                                )
                            }
                        },
                    )
                }
            }
        }
    }
}
