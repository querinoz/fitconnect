package com.fitconnect.android.athlete.ui.notifications

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.domain.CoachMessage
import com.fitconnect.android.athlete.domain.NotificationItem
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.components.AthleteScreenScaffold
import com.fitconnect.android.athlete.ui.recovery.EmptyNote
import com.fitconnect.android.athlete.ui.recovery.HealthCardBg
import com.fitconnect.android.athlete.ui.recovery.SectionTitle
import com.fitconnect.android.designui.zenith.ZenithOnSurface
import com.fitconnect.android.designui.zenith.ZenithSpec
import com.fitconnect.android.designui.zenith.ZenithType
import com.fitconnect.android.designui.zenith.ZenithVolt
import com.fitconnect.android.foundation.common.AppResult

/** Seeded local-demo inbox never renders as real alerts. */
internal fun <T> honestList(localDemo: Boolean, items: List<T>?): List<T> = if (localDemo) emptyList() else items.orEmpty()

@Composable
private fun Row2(title: String, body: String, unread: Boolean, tag: String) {
    Box(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(HealthCardBg)
            .border(1.dp, ZenithOnSurface.copy(alpha = 0.06f), RoundedCornerShape(16.dp)).padding(16.dp).testTag(tag),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(9.dp).clip(CircleShape).background(if (unread) ZenithVolt else Color(0xFF2A3A50)))
            Spacer(Modifier.size(12.dp))
            Column(Modifier.weight(1f)) {
                Text(title, style = ZenithType.CardTitle, color = ZenithOnSurface)
                Spacer(Modifier.height(2.dp))
                Text(body, style = ZenithType.Body, color = ZenithSpec.Muted)
            }
        }
    }
}

@Composable
fun NotificationsScreen() {
    val container = LocalAthleteContainer.current
    var alerts by remember { mutableStateOf<List<NotificationItem>>(emptyList()) }
    var messages by remember { mutableStateOf<List<CoachMessage>>(emptyList()) }
    LaunchedEffect(Unit) {
        container.platform.analytics.screen("athlete_notifications")
        val demo = container.platform.sessionStore.snapshot().isLocalDemo
        alerts = honestList(demo, (container.athleteRepository.notifications() as? AppResult.Ok)?.value)
        messages = honestList(demo, (container.athleteRepository.messages() as? AppResult.Ok)?.value)
    }
    AthleteScreenScaffold(
        title = stringResource(R.string.athlete_notif_title),
        subtitle = stringResource(R.string.athlete_notif_subtitle),
        testTag = "athlete_notifications",
    ) {
        item { SectionTitle(stringResource(R.string.athlete_notif_alerts)) }
        if (alerts.isEmpty()) item { EmptyNote(stringResource(R.string.athlete_notif_alerts_empty), "notif_alerts_empty") }
        items(alerts, key = { it.id }) { n -> Row2(n.title, n.body, true, "notif_${n.id}") }
        item { SectionTitle(stringResource(R.string.athlete_notif_messages)) }
        if (messages.isEmpty()) item { EmptyNote(stringResource(R.string.athlete_notif_messages_empty), "notif_messages_empty") }
        items(messages, key = { it.id }) { m -> Row2(m.from, m.preview, m.unread, "msg_${m.id}") }
    }
}
