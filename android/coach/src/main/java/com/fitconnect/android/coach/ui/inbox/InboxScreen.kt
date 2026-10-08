package com.fitconnect.android.coach.ui.inbox

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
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
import com.fitconnect.android.coach.domain.InboxItem
import com.fitconnect.android.coach.ui.CoachCopy
import com.fitconnect.android.coach.ui.LocalCoachContainer
import com.fitconnect.android.coach.ui.components.CoachLoad
import com.fitconnect.android.coach.ui.components.CoachScreenScaffold
import com.fitconnect.android.designui.components.EliteBadge
import com.fitconnect.android.designui.components.EliteCard
import com.fitconnect.android.designui.components.EliteZenithHeader
import com.fitconnect.android.designui.components.HexBadge
import com.fitconnect.android.designui.components.HexBadgeTone
import com.fitconnect.android.designui.components.HexStatus
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.common.AppResult
import kotlinx.coroutines.launch
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R

@Composable
fun InboxScreen() {
    val container = LocalCoachContainer.current
    val scope = rememberCoroutineScope()
    var result by remember { mutableStateOf<AppResult<List<InboxItem>>?>(null) }
    fun reload() { scope.launch { result = container.coachRepository.inbox() } }
    LaunchedEffect(Unit) {
        container.platform.analytics.screen("coach_inbox")
        reload()
    }

    CoachLoad(result, ::reload) { items ->
        CoachScreenScaffold(
            title = stringResource(R.string.coach_unified_inbox),
            subtitle = stringResource(R.string.coach_messages_announcements_files_voice_mentions_read),
            testTag = "coach_inbox",
            showTitle = false,
        ) {
            item {
                EosPremiumCard {
                    Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Md)) {
                        EliteZenithHeader(
                            sysLabel = stringResource(R.string.coach_inbox_command),
                            title = stringResource(R.string.coach_unified_inbox),
                            subtitle = stringResource(R.string.coach_messages_mentions_and_files_stay_explicit),
                            badge = {
                                HexBadge(
                                    text = items.count { it.unread }.coerceAtMost(99).toString().padStart(2, '0'),
                                    tone = HexBadgeTone.Warning,
                                )
                            },
                        )
                        HexStatus(items.count { it.mentioned }.let { pluralStringResource(R.plurals.coach_inbox_mentions, it, it) })
                    }
                }
            }
            items(items, key = { it.id }) { item ->
                EosPremiumCard(onClick = {
                    scope.launch {
                        container.coachRepository.markRead(item.id)
                        reload()
                    }
                }) {
                    Text(
                        "${CoachCopy.inboxKind(item.kind)} · ${item.from}",
                        style = MaterialTheme.typography.labelLarge,
                    )
                    Text(item.preview, style = MaterialTheme.typography.titleMedium)
                    // One unread marker (badge); the status line only reports the read state.
                    if (item.unread) EliteBadge(stringResource(R.string.coach_unread)) else HexStatus(stringResource(R.string.coach_inbox_read))
                    if (item.mentioned) EliteBadge(stringResource(R.string.coach_mention))
                    if (item.hasAttachment) EliteBadge(stringResource(R.string.coach_file))
                }
            }
        }
    }
}
