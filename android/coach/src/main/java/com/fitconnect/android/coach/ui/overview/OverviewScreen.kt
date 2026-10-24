package com.fitconnect.android.coach.ui.overview

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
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
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.runtime.collectAsState
import com.fitconnect.android.coach.domain.CoachOverview
import com.fitconnect.android.coach.ui.CoachCopy
import com.fitconnect.android.coach.ui.LocalCoachContainer
import com.fitconnect.android.coach.ui.components.CoachLoad
import com.fitconnect.android.coach.ui.components.CoachScreenScaffold
import com.fitconnect.android.designui.components.EliteBadge
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteCardVariant
import com.fitconnect.android.designui.components.EliteChip
import com.fitconnect.android.designui.components.EliteFlowRow
import com.fitconnect.android.designui.components.EliteMetricCard
import com.fitconnect.android.designui.components.EliteZenithHeader
import com.fitconnect.android.designui.components.HexBadge
import com.fitconnect.android.designui.components.HexBadgeTone
import com.fitconnect.android.designui.components.HexStatus
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.designui.components.EliteStack
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.foundation.common.AppResult
import kotlinx.coroutines.launch
import androidx.compose.foundation.layout.height
import androidx.compose.ui.unit.dp
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R
import androidx.compose.ui.res.pluralStringResource

@Composable
fun OverviewScreen(
    onOpenAthletes: () -> Unit,
    onOpenCalendar: () -> Unit,
    onOpenInbox: () -> Unit,
    onOpenBookings: () -> Unit,
    onOpenPrograms: () -> Unit,
    onOpenAnalytics: () -> Unit,
    onOpenRevenue: () -> Unit,
    onOpenNotifications: () -> Unit,
    onOpenSession: (String) -> Unit,
    onOpenAthlete: (String) -> Unit,
) {
    val container = LocalCoachContainer.current
    val scope = rememberCoroutineScope()
    var result by remember { mutableStateOf<AppResult<CoachOverview>?>(null) }
    fun reload() { scope.launch { result = container.coachRepository.overview() } }
    LaunchedEffect(Unit) {
        container.platform.analytics.screen("coach_overview")
        reload()
        container.platform.productRealtime.start()
    }

    CoachLoad(result, ::reload) { home ->
        val attentionCount = home.athletesNeedingAttention.size
        val localDemoTop = androidx.compose.runtime.produceState(true) { value = container.platform.sessionStore.snapshot().isLocalDemo }.value
        CoachScreenScaffold(
            title = coachGreeting(home.greeting),
            subtitle = stringResource(R.string.coach_squad_command_center),
            overline = stringResource(R.string.coach_coach_os),
            testTag = "coach_overview",
            showTitle = false,
        ) {
            item {
                val link by container.platform.productRealtime.linkState.collectAsState()
                androidx.compose.foundation.layout.Column(Modifier.testTag("coach_zenith_header")) {
                    Text(coachGreeting(home.greeting), style = com.fitconnect.android.designui.zenith.ZenithType.CardTitle.copy(fontSize = androidx.compose.ui.unit.TextUnit(26f, androidx.compose.ui.unit.TextUnitType.Sp)), color = com.fitconnect.android.designui.zenith.ZenithOnSurface)
                    Text(stringResource(R.string.coach_what_needs_you_now_then_today), style = com.fitconnect.android.designui.zenith.ZenithType.Body, color = com.fitconnect.android.designui.zenith.ZenithSpec.Muted)
                    androidx.compose.foundation.layout.Spacer(Modifier.height(6.dp))
                    Text(
                        stringResource(R.string.coach_ov_realtime, CoachCopy.linkState(link)) + " · " + pluralStringResource(R.plurals.coach_ov_upcoming_count, home.upcomingSessions.size, home.upcomingSessions.size),
                        style = com.fitconnect.android.designui.zenith.ZenithType.Meta, color = com.fitconnect.android.designui.zenith.ZenithVolt,
                    )
                }
            }
            item {
                com.fitconnect.android.coach.ui.components.ZCard(Modifier.testTag("coach_what_now")) {
                    EliteStack(spacing = EliteSpace.Sm) {
                        com.fitconnect.android.designui.components.EliteSysLabel(stringResource(R.string.coach_what_now))
                        Text(
                            text = when {
                                attentionCount > 0 ->
                                    pluralStringResource(R.plurals.coach_ov_attention, attentionCount, attentionCount)
                                home.pendingBookings > 0 ->
                                    pluralStringResource(R.plurals.coach_ov_bookings_pending, home.pendingBookings, home.pendingBookings)
                                home.unreadMessages > 0 ->
                                    pluralStringResource(R.plurals.coach_ov_unread, home.unreadMessages, home.unreadMessages)
                                else -> stringResource(R.string.coach_ov_stable)
                            },
                            style = MaterialTheme.typography.headlineSmall,
                        )
                        Text(
                            text = when {
                                attentionCount > 0 -> stringResource(R.string.coach_ov_hint_attention)
                                home.pendingBookings > 0 -> stringResource(R.string.coach_ov_hint_bookings)
                                home.unreadMessages > 0 -> stringResource(R.string.coach_ov_hint_inbox)
                                else -> stringResource(R.string.coach_ov_hint_agenda)
                            },
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                            EliteButton(
                                label = when {
                                    attentionCount > 0 -> stringResource(R.string.coach_ov_cta_athletes)
                                    home.pendingBookings > 0 -> stringResource(R.string.coach_ov_cta_bookings)
                                    home.unreadMessages > 0 -> stringResource(R.string.coach_ov_cta_inbox)
                                    else -> stringResource(R.string.coach_ov_cta_calendar)
                                },
                                onClick = {
                                    when {
                                        attentionCount > 0 -> onOpenAthletes()
                                        home.pendingBookings > 0 -> onOpenBookings()
                                        home.unreadMessages > 0 -> onOpenInbox()
                                        else -> onOpenCalendar()
                                    }
                                },
                                variant = EliteButtonVariant.Primary,
                                modifier = Modifier.weight(1f),
                            )
                            EliteButton(
                                label = stringResource(R.string.coach_sessions),
                                onClick = onOpenCalendar,
                                variant = EliteButtonVariant.Secondary,
                                modifier = Modifier.weight(1f),
                            )
                        }
                    }
                }
            }
            item {
                val localDemo = androidx.compose.runtime.produceState(true) { value = container.platform.sessionStore.snapshot().isLocalDemo }.value
                androidx.compose.foundation.layout.Column {
                    com.fitconnect.android.coach.ui.components.ZSection(stringResource(R.string.coach_squad_kpis))
                    androidx.compose.foundation.layout.Spacer(Modifier.height(8.dp))
                    com.fitconnect.android.coach.ui.components.ZTileGrid(
                        listOf(
                            Triple(stringResource(R.string.coach_attention), "$attentionCount", "coach_kpi_attention"),
                            Triple(stringResource(R.string.coach_bookings), "${home.pendingBookings}", "coach_kpi_bookings"),
                            Triple(stringResource(R.string.coach_inbox), "${home.unreadMessages}", "coach_kpi_inbox"),
                            Triple(stringResource(R.string.coach_revenue), com.fitconnect.android.coach.ui.components.honestEuros(localDemo, false, home.revenueSummaryCents.toLong()), "coach_kpi_revenue"),
                        ),
                    ) { idx -> when (idx) { 0 -> onOpenAthletes(); 1 -> onOpenBookings(); 2 -> onOpenInbox(); else -> onOpenRevenue() } }
                }
            }
            if (!localDemoTop) item {
                EosPremiumCard {
                    com.fitconnect.android.designui.components.EliteSectionHeader(
                        title = stringResource(R.string.coach_ai_command_brief),
                        overline = stringResource(R.string.coach_sys_ai),
                    )
                    Text(home.aiSummary, style = MaterialTheme.typography.bodyLarge)
                    HexStatus(stringResource(R.string.coach_briefing_ready))
                }
            }
            item {
                com.fitconnect.android.designui.components.EliteSectionHeader(title = stringResource(R.string.coach_today_s_agenda), overline = stringResource(R.string.coach_live))
            }
            items(home.agenda, key = { it.id }) { event ->
                EliteCard(onClick = { event.sessionId?.let(onOpenSession) }) {
                    Text(event.title, style = MaterialTheme.typography.titleMedium)
                    HexStatus(if (event.conflict) stringResource(R.string.coach_ov_conflict) else stringResource(R.string.coach_ov_on_schedule))
                    if (event.conflict) {
                        Text(stringResource(R.string.coach_ov_conflict_travel, event.travelMinutes), color = MaterialTheme.colorScheme.error)
                    }
                }
            }
            item {
                com.fitconnect.android.designui.components.EliteSectionHeader(title = stringResource(R.string.coach_upcoming_sessions), overline = stringResource(R.string.coach_deploy))
            }
            items(home.upcomingSessions, key = { it.id }) { session ->
                EliteCard(onClick = { onOpenSession(session.id) }) {
                    Text(session.title, style = MaterialTheme.typography.titleMedium)
                    Text(
                        stringResource(R.string.coach_ov_session_line, session.athleteNames.joinToString(), CoachCopy.sessionKind(session.kind), session.durationMin),
                        style = MaterialTheme.typography.bodyMedium,
                    )
                    HexStatus(stringResource(R.string.coach_ov_deploy, session.durationMin))
                }
            }
            item {
                com.fitconnect.android.designui.components.EliteSectionHeader(
                    title = stringResource(R.string.coach_athletes_requiring_attention),
                    overline = stringResource(R.string.coach_alert),
                )
            }
            items(home.athletesNeedingAttention, key = { it.id }) { athlete ->
                EliteCard(onClick = { onOpenAthlete(athlete.id) }) {
                    Text(athlete.displayName, style = MaterialTheme.typography.titleMedium)
                    Text(
                        stringResource(R.string.coach_ov_recovery_line, athlete.recovery?.toString() ?: stringResource(R.string.coach_not_connected), CoachCopy.athleteStatus(athlete.status)),
                        color = MaterialTheme.colorScheme.error,
                    )
                    HexStatus(stringResource(R.string.coach_at_risk_2))
                }
            }
            item {
                com.fitconnect.android.designui.components.EliteSectionHeader(title = stringResource(R.string.coach_recovery_alerts), overline = stringResource(R.string.coach_physio))
            }
            items(home.recoveryAlerts) { alert ->
                EliteCard(variant = EliteCardVariant.Metric) {
                    Text(alert, style = MaterialTheme.typography.bodyLarge)
                }
            }
            item {
                com.fitconnect.android.designui.components.EliteSectionHeader(title = stringResource(R.string.coach_quick_actions), overline = stringResource(R.string.coach_nav))
            }
            item {
                EliteFlowRow {
                    home.quickActions.take(3).forEach { action ->
                        val actionLabel = CoachCopy.quickAction(action)
                        EliteChip(
                            label = actionLabel,
                            contentDescription = stringResource(R.string.coach_ov_action_a11y, actionLabel),
                            onClick = {
                                when {
                                    action.contains("program", true) -> onOpenPrograms()
                                    action.contains("booking", true) -> onOpenBookings()
                                    action.contains("calendar", true) -> onOpenCalendar()
                                    action.contains("message", true) -> onOpenInbox()
                                    else -> onOpenNotifications()
                                }
                            },
                        )
                    }
                }
            }
            item {
                com.fitconnect.android.designui.components.EliteSectionHeader(title = stringResource(R.string.coach_live_activity), overline = stringResource(R.string.coach_feed))
            }
            items(home.liveFeed, key = { it.id }) { feed ->
                EliteCard(variant = EliteCardVariant.Glass) {
                    Text(feed.text, style = MaterialTheme.typography.bodyLarge)
                    HexStatus(stringResource(R.string.coach_live))
                }
            }
            item {
                EliteFlowRow {
                    EliteButton(
                        label = stringResource(R.string.coach_athletes),
                        onClick = onOpenAthletes,
                        variant = EliteButtonVariant.Secondary,
                        contentDescription = stringResource(R.string.coach_open_athletes_roster),
                    )
                    EliteButton(
                        label = stringResource(R.string.coach_analytics),
                        onClick = onOpenAnalytics,
                        variant = EliteButtonVariant.Ghost,
                        contentDescription = stringResource(R.string.coach_open_analytics),
                    )
                    EliteButton(
                        label = stringResource(R.string.coach_revenue),
                        onClick = onOpenRevenue,
                        variant = EliteButtonVariant.Ghost,
                        contentDescription = stringResource(R.string.coach_open_revenue),
                    )
                }
            }
            item { LiveSquadCard() }
            item { SquadAscendCard() }
        }
    }
}

@Composable
private fun SquadAscendCard() {
    val container = LocalCoachContainer.current
    val squad = remember {
        container.ascend.joinChallenge("ath-1", "squad-fc-week")
        container.ascend.squadChallenge(
            "squad-fc-week",
            listOf("ath-1", com.fitconnect.ascend.demo.AscendDemo.INES, com.fitconnect.ascend.demo.AscendDemo.MARINA),
        )
    }
    EliteCard(variant = EliteCardVariant.Glass, modifier = Modifier.testTag("coach_squad_challenge")) {
        EliteStack(spacing = EliteSpace.Md) {
            com.fitconnect.android.designui.components.EliteSectionHeader(
                title = stringResource(R.string.coach_fc_performance_week),
                overline = stringResource(R.string.coach_squad_challenge),
            )
            if (squad == null) {
                Text(stringResource(R.string.coach_no_squad_protocol_active), style = MaterialTheme.typography.bodyMedium)
            } else {
                Text(
                    stringResource(R.string.coach_ov_target, (squad.target / 1000.0).toString()),
                    style = MaterialTheme.typography.titleMedium,
                )
                Text(
                    stringResource(R.string.coach_ov_team_progress, "%.1f".format(squad.progress / 1000.0), "%.0f".format(squad.target / 1000.0)),
                    style = MaterialTheme.typography.bodyLarge,
                )
                squad.contributions.forEach { (athlete, meters) ->
                    Text(
                        stringResource(R.string.coach_ov_contribution, athlete, "%.1f".format(meters / 1000.0)),
                        style = MaterialTheme.typography.bodyMedium,
                    )
                }
                Text(
                    stringResource(R.string.coach_ov_squad_note),
                    style = MaterialTheme.typography.bodySmall,
                )
            }
        }
    }
}

@Composable
private fun LiveSquadCard() {
    val container = LocalCoachContainer.current
    val envelope by container.telemetry.wearInbox.lastEnvelope.collectAsState()
    var companion by remember { mutableStateOf(com.fitconnect.android.telemetry.wear.WearCompanionState.NOT_PAIRED) }
    var locationAllowed by remember { mutableStateOf(false) }
    LaunchedEffect(envelope?.userId) {
        companion = container.telemetry.wearCompanion.state()
        val coachId = container.platform.sessionStore.snapshot().userId
        val athleteId = envelope?.userId
        locationAllowed = if (!coachId.isNullOrBlank() && !athleteId.isNullOrBlank()) {
            container.telemetry.privacy.coachMayRead(
                coachId = coachId,
                athleteId = athleteId,
                metric = com.fitconnect.android.telemetry.domain.MetricType.LOCATION,
            )
        } else {
            false
        }
    }
    EliteCard(variant = EliteCardVariant.Glass, modifier = Modifier) {
        EliteStack(spacing = EliteSpace.Md) {
            com.fitconnect.android.designui.components.EliteSectionHeader(
                title = stringResource(R.string.coach_live_squad),
                overline = stringResource(R.string.coach_watch),
            )
            EliteBadge(text = companion.name)
            Text(
                stringResource(R.string.coach_ov_live_note),
                style = MaterialTheme.typography.bodySmall,
            )
            if (envelope == null) {
                Text(stringResource(R.string.coach_athlete_offline_no_live_session_packet), style = MaterialTheme.typography.bodyMedium)
            } else {
                Text(stringResource(R.string.coach_ov_athlete_session, envelope?.userId.toString(), envelope?.sessionId.toString()))
                envelope?.samples?.firstOrNull { it.metric == "HEART_RATE" }?.let { hr ->
                    Text(stringResource(R.string.coach_ov_hr, (hr.value?.toInt() ?: hr.availability.name).toString()))
                }
            }
            if (!locationAllowed) {
                Text(
                    stringResource(R.string.coach_ov_location_off),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.error,
                )
            } else {
                val lat = envelope?.samples?.firstOrNull { it.metric == "LATITUDE" }?.value
                val lon = envelope?.samples?.firstOrNull { it.metric == "LONGITUDE" }?.value
                Text(stringResource(R.string.coach_ov_live_map, lat?.toString() ?: "—", lon?.toString() ?: "—"))
            }
        }
    }
}

/** Repository greetings are English fixtures ("Good evening, ..."); translate the salutation at display time. */
@Composable
private fun coachGreeting(raw: String): String {
    val m = Regex("""^Good (morning|afternoon|evening), (.+)$""").find(raw) ?: return raw
    val name = m.groupValues[2]
    return when (m.groupValues[1]) {
        "morning" -> stringResource(R.string.coach_greeting_morning, name)
        "afternoon" -> stringResource(R.string.coach_greeting_afternoon, name)
        else -> stringResource(R.string.coach_greeting_evening, name)
    }
}
