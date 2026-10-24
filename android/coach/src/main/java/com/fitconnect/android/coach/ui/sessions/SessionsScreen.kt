package com.fitconnect.android.coach.ui.sessions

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
import com.fitconnect.android.coach.domain.CoachSession
import com.fitconnect.android.coach.domain.SessionLifecycle
import com.fitconnect.android.coach.ui.LocalCoachContainer
import com.fitconnect.android.coach.ui.components.CoachLoad
import com.fitconnect.android.coach.ui.components.CoachScreenScaffold
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.foundation.common.AppResult
import kotlinx.coroutines.launch
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R

@Composable
fun SessionsScreen(onOpenSession: (String) -> Unit) {
    val container = LocalCoachContainer.current
    val scope = rememberCoroutineScope()
    var result by remember { mutableStateOf<AppResult<List<CoachSession>>?>(null) }
    fun reload() { scope.launch { result = container.coachRepository.sessions() } }
    LaunchedEffect(Unit) {
        container.platform.analytics.screen("coach_sessions")
        reload()
    }

    CoachLoad(result, ::reload) { all ->
        val upcoming = all.filter { it.lifecycle == SessionLifecycle.UPCOMING || it.lifecycle == SessionLifecycle.RESCHEDULED || it.lifecycle == SessionLifecycle.LIVE }
        val past = all.filter { it.lifecycle == SessionLifecycle.COMPLETED || it.lifecycle == SessionLifecycle.CANCELLED }
        CoachScreenScaffold(
            title = stringResource(R.string.coach_sessions_2),
            subtitle = stringResource(R.string.coach_upcoming_past_attendance_feedback),
            testTag = "coach_sessions",
        ) {
            item { com.fitconnect.android.coach.ui.components.ZSection(stringResource(R.string.coach_upcoming)) }
            if (upcoming.isEmpty()) item { com.fitconnect.android.coach.ui.components.ZEmpty(stringResource(R.string.coach_z_no_upcoming), "coach_sessions_upcoming_empty") }
            items(upcoming, key = { it.id }) { session ->
                com.fitconnect.android.coach.ui.components.ZSessionRow(
                    title = session.title,
                    meta = listOf(com.fitconnect.android.coach.ui.CoachCopy.sessionKind(session.kind), session.athleteNames.joinToString(), "${session.durationMin} min").filter { it.isNotBlank() }.joinToString(" · "),
                    lifecycle = session.lifecycle, tag = "coach_session_${session.id}", onClick = { onOpenSession(session.id) },
                )
            }
            item { com.fitconnect.android.coach.ui.components.ZSection(stringResource(R.string.coach_past)) }
            if (past.isEmpty()) item { com.fitconnect.android.coach.ui.components.ZEmpty(stringResource(R.string.coach_z_no_past), "coach_sessions_past_empty") }
            items(past, key = { it.id }) { session ->
                com.fitconnect.android.coach.ui.components.ZSessionRow(
                    title = session.title,
                    meta = listOf(com.fitconnect.android.coach.ui.CoachCopy.sessionKind(session.kind), session.athleteNames.joinToString()).filter { it.isNotBlank() }.joinToString(" · "),
                    lifecycle = session.lifecycle, tag = "coach_session_${session.id}", onClick = { onOpenSession(session.id) },
                )
            }
        }
    }
}

@Composable
fun SessionDetailScreen(sessionId: String) {
    val container = LocalCoachContainer.current
    val scope = rememberCoroutineScope()
    var result by remember { mutableStateOf<AppResult<CoachSession>?>(null) }
    fun reload() { scope.launch { result = container.coachRepository.session(sessionId) } }
    LaunchedEffect(sessionId) {
        container.platform.analytics.screen("coach_session_detail")
        reload()
    }

    CoachLoad(result, ::reload) { session ->
        CoachScreenScaffold(
            title = session.title,
            subtitle = com.fitconnect.android.coach.ui.CoachCopy.sessionKind(session.kind) + " · " + stringResource(com.fitconnect.android.coach.ui.components.sessionLifecycleRes(session.lifecycle)),
            testTag = "coach_session_detail",
        ) {
            item {
                Text(stringResource(R.string.coach_ses_athletes, session.athleteNames.joinToString()), style = MaterialTheme.typography.bodyLarge)
                Text(stringResource(R.string.coach_ses_duration, session.durationMin), style = MaterialTheme.typography.bodyMedium)
                Text(stringResource(R.string.coach_ses_location, session.location ?: stringResource(R.string.coach_ses_remote)), style = MaterialTheme.typography.bodyMedium)
                Text(stringResource(R.string.coach_ses_timezone, session.timezone.toString()), style = MaterialTheme.typography.bodyMedium)
            }
            item { Text(stringResource(R.string.coach_attendance), style = MaterialTheme.typography.titleMedium) }
            items(session.attendance.entries.toList()) { (id, present) ->
                Text("$id · " + if (present) stringResource(R.string.coach_ses_present) else stringResource(R.string.coach_ses_absent), style = MaterialTheme.typography.bodyMedium)
            }
            item { Text(stringResource(R.string.coach_attachments), style = MaterialTheme.typography.titleMedium) }
            items(session.attachments) { Text(it, style = MaterialTheme.typography.bodyMedium) }
            item {
                Text(stringResource(R.string.coach_coach_feedback), style = MaterialTheme.typography.titleMedium)
                Text(session.coachFeedback ?: "—", style = MaterialTheme.typography.bodyLarge)
                Text(stringResource(R.string.coach_athlete_feedback), style = MaterialTheme.typography.titleMedium)
                Text(session.athleteFeedback ?: "—", style = MaterialTheme.typography.bodyLarge)
            }
            item {
                EliteCard(onClick = {
                    scope.launch {
                        container.coachRepository.rescheduleSession(session.id, session.startEpochMs + 3_600_000)
                        reload()
                    }
                }) { Text(stringResource(R.string.coach_reschedule_1_hour), style = MaterialTheme.typography.titleMedium) }
            }
            item {
                EliteCard(onClick = {
                    scope.launch {
                        container.coachRepository.cancelSession(session.id)
                        reload()
                    }
                }) {
                    Text(stringResource(R.string.coach_cancel_session), color = MaterialTheme.colorScheme.error)
                }
            }
        }
    }
}
