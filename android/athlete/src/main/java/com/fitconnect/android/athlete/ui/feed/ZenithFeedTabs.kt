package com.fitconnect.android.athlete.ui.feed

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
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
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.athlete.di.AthleteContainer
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.community.feed.FeedKind
import com.fitconnect.android.community.feed.FeedRequest
import com.fitconnect.android.designui.R as DesignR
import com.fitconnect.android.designui.zenith.ZenithOnSurface
import com.fitconnect.android.designui.zenith.ZenithSpec
import com.fitconnect.android.designui.zenith.ZenithType
import com.fitconnect.android.designui.zenith.ZenithVolt

/** Zenith screen 10 tabs. Explorar is the default, same as web. */
enum class FeedTab(val testTag: String) { FOLLOWING("feed_tab_following"), EXPLORE("feed_tab_explore"), FOR_YOU("feed_tab_for_you") }

/**
 * Which real feed request backs a tab, or null when there is no honest data for it:
 * Seguindo needs at least one followed account; Para ti needs a sport on the profile.
 * Explorar is the public/community timeline (FOLLOWING with the engine's public cold-start).
 */
internal fun feedRequestFor(tab: FeedTab, viewerId: String, hasFollowing: Boolean, sportKey: String?): FeedRequest? = when (tab) {
    FeedTab.FOLLOWING -> if (hasFollowing) FeedRequest(viewerId = viewerId, kind = FeedKind.FOLLOWING, limit = 40) else null
    FeedTab.EXPLORE -> FeedRequest(viewerId = viewerId, kind = FeedKind.FOLLOWING, limit = 40)
    FeedTab.FOR_YOU -> sportKey?.takeIf { it.isNotBlank() }?.let { FeedRequest(viewerId = viewerId, kind = FeedKind.SPORT, contextId = it, limit = 40) }
}

internal fun firstName(name: String): String = name.trim().substringBefore(' ')

@Composable
internal fun FeedGreeting(viewerName: String, modifier: Modifier = Modifier) {
    val first = firstName(viewerName)
    Column(modifier = modifier.testTag("feed_greeting")) {
        Text(
            if (first.isBlank()) stringResource(R.string.athlete_feed_hello_anon) else stringResource(R.string.athlete_feed_hello, first),
            style = ZenithType.ScreenTitle,
            color = ZenithOnSurface,
            maxLines = 1,
        )
        Text(stringResource(R.string.athlete_feed_subtitle), style = ZenithType.Body, color = ZenithSpec.Muted, maxLines = 1)
    }
}

@Composable
internal fun FeedTabsRow(selected: FeedTab, onSelect: (FeedTab) -> Unit) {
    val labels = mapOf(
        FeedTab.FOLLOWING to stringResource(R.string.athlete_feed_tab_following),
        FeedTab.EXPLORE to stringResource(R.string.athlete_feed_tab_explore),
        FeedTab.FOR_YOU to stringResource(R.string.athlete_feed_tab_for_you),
    )
    Column(Modifier.fillMaxWidth().testTag("feed_tabs")) {
        Row(Modifier.padding(horizontal = ZenithSpec.Gutter), horizontalArrangement = Arrangement.spacedBy(28.dp)) {
            FeedTab.entries.forEach { tab ->
                val on = tab == selected
                Column(
                    modifier = Modifier
                        .clickable(onClick = { onSelect(tab) })
                        .semantics { role = Role.Tab; this.selected = on }
                        .padding(top = 10.dp)
                        .testTag(tab.testTag),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(labels.getValue(tab), style = ZenithType.Body, color = if (on) ZenithVolt else ZenithSpec.Muted)
                    Spacer(Modifier.height(8.dp))
                    Box(Modifier.width(if (on) 56.dp else 0.dp).height(2.dp).background(if (on) ZenithVolt else Color.Transparent))
                }
            }
        }
        HorizontalDivider(color = ZenithOnSurface.copy(alpha = 0.08f))
    }
}

@Composable
internal fun FeedEmptyState(tab: FeedTab, onOpenPeople: () -> Unit = {}) {
    val text = when (tab) {
        FeedTab.FOLLOWING -> stringResource(R.string.athlete_feed_empty_following)
        FeedTab.FOR_YOU -> stringResource(R.string.athlete_feed_empty_for_you)
        FeedTab.EXPLORE -> stringResource(R.string.athlete_community_empty_remote)
    }
    Column(Modifier.padding(horizontal = ZenithSpec.Gutter, vertical = 16.dp).testTag("feed_empty")) {
        Text(stringResource(R.string.athlete_feed_empty_title), style = ZenithType.Body)
        Spacer(Modifier.height(4.dp))
        Text(text, style = ZenithType.Body, color = ZenithSpec.Muted)
        Spacer(Modifier.height(12.dp))
        androidx.compose.material3.OutlinedButton(onClick = onOpenPeople, modifier = Modifier.testTag("feed_empty_find_people")) {
            Text(stringResource(R.string.athlete_feed_empty_find_people))
        }
    }
}

/** Create-post button; sits above the bottom bar (the scaffold already reserves the bar height). */
@Composable
fun FeedCreateFab(onClick: () -> Unit, modifier: Modifier = Modifier) {
    val label = stringResource(R.string.athlete_feed_create)
    Box(
        modifier = modifier
            .padding(end = 16.dp, bottom = 16.dp)
            .size(56.dp)
            .clip(CircleShape)
            .background(ZenithVolt)
            .clickable(role = Role.Button, onClick = onClick)
            .semantics { contentDescription = label }
            .testTag("feed_create_fab"),
        contentAlignment = Alignment.Center,
    ) {
        Icon(painterResource(DesignR.drawable.ph_plus), contentDescription = null, tint = Color(0xFF090F19), modifier = Modifier.size(26.dp))
    }
}

/**
 * The same Zenith Feed for the coach app: greeting, bell + messages, stories, tabs, real posts.
 * No athlete "next session" card; no create button until the coach app has a composer route.
 */
@Composable
fun SharedZenithFeed(
    container: AthleteContainer,
    onBell: () -> Unit,
    onMessages: () -> Unit,
    onProfile: () -> Unit,
) {
    CompositionLocalProvider(LocalAthleteContainer provides container) {
        var viewerName by remember { mutableStateOf("") }
        var viewerAvatar by remember { mutableStateOf<String?>(null) }
        LaunchedEffect(Unit) {
            runCatching {
                val id = container.platform.sessionStore.canonicalAthleteId()
                val p = container.community.profiles.get(id)
                viewerName = p?.displayName.orEmpty()
                viewerAvatar = p?.avatarUri
            }
        }
        Column(Modifier.fillMaxSize().testTag("coach_zenith_feed")) {
            ZenithFeedHeader(
                viewerName = viewerName,
                viewerAvatar = viewerAvatar,
                notificationCount = 0,
                onAvatar = onProfile,
                onPeople = onMessages,
                onBell = onBell,
                peopleIsMessages = true,
            )
            Box(Modifier.weight(1f)) {
                ZenithFeedBody(
                    viewerName = viewerName,
                    viewerAvatar = viewerAvatar,
                    onAddStory = onProfile,
                    onOpenPeople = onMessages,
                    onOpenComments = {},
                    onStartWorkout = {},
                    showNextAction = false,
                )
            }
        }
    }
}
