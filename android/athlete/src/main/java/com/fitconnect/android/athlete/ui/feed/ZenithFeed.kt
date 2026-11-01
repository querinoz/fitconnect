package com.fitconnect.android.athlete.ui.feed

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.data.canonicalAthleteId
import com.fitconnect.android.athlete.domain.SessionStatus
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.athlete.ui.home.honestReadiness
import com.fitconnect.android.athlete.ui.i18n.AthleteCopy
import com.fitconnect.android.community.domain.CommunityPost
import com.fitconnect.android.community.domain.ReactionTargetKind
import com.fitconnect.android.community.domain.ReactionType
import com.fitconnect.android.community.domain.UserProfile
import com.fitconnect.android.community.feed.FeedKind
import com.fitconnect.android.community.feed.FeedRequest
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.designui.R as DesignR
import com.fitconnect.android.designui.components.EliteLocalImage
import com.fitconnect.android.designui.components.EliteLocalImageExists
import com.fitconnect.android.designui.theme.toColor
import com.fitconnect.android.designui.zenith.ZenithAvatar
import com.fitconnect.android.designui.zenith.ZenithBarSparkline
import com.fitconnect.android.designui.zenith.ZenithCard
import com.fitconnect.android.designui.zenith.ZenithIconButton
import com.fitconnect.android.designui.zenith.ZenithMetaLine
import com.fitconnect.android.designui.zenith.ZenithOnSurface
import com.fitconnect.android.designui.zenith.ZenithPersonaClearance
import com.fitconnect.android.designui.zenith.ZenithPrimaryButton
import com.fitconnect.android.designui.zenith.ZenithSectionHeader
import com.fitconnect.android.designui.zenith.ZenithSpec
import com.fitconnect.android.designui.zenith.ZenithStat
import com.fitconnect.android.designui.zenith.ZenithType
import com.fitconnect.android.designui.zenith.ZenithVolt
import com.fitconnect.android.designui.zenith.zenithSportIcon
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.sports.domain.SportId
import com.fitconnect.android.sports.intelligence.SessionHonestyBundle
import com.fitconnect.android.sports.intelligence.SportIntelligenceCatalog
import kotlinx.coroutines.launch
import java.util.Locale

/** Relative time bucket for a post ("há 2 h"). Pure so it can be tested. */
internal sealed interface FeedAgo {
    data object Now : FeedAgo
    data class Minutes(val n: Long) : FeedAgo
    data class Hours(val n: Long) : FeedAgo
    data class Days(val n: Long) : FeedAgo
}

internal fun feedAgo(nowMs: Long, thenMs: Long): FeedAgo {
    val minutes = (nowMs - thenMs).coerceAtLeast(0) / 60_000L
    return when {
        minutes < 1 -> FeedAgo.Now
        minutes < 60 -> FeedAgo.Minutes(minutes)
        minutes < 48 * 60 -> FeedAgo.Hours(minutes / 60)
        else -> FeedAgo.Days(minutes / 1_440)
    }
}

@Composable
internal fun FeedAgo.label(): String = when (this) {
    FeedAgo.Now -> stringResource(R.string.athlete_feed_ago_now)
    is FeedAgo.Minutes -> stringResource(R.string.athlete_feed_ago_minutes, n)
    is FeedAgo.Hours -> stringResource(R.string.athlete_feed_ago_hours, n)
    is FeedAgo.Days -> stringResource(R.string.athlete_feed_ago_days, n)
}

/** Title = first sentence/line of the post (Canva "Sunset Ridge Trail Run"), body = the rest. */
internal fun splitPostText(text: String): Pair<String, String?> {
    val trimmed = text.trim()
    val cut = listOf(trimmed.indexOf('\n'), trimmed.indexOf(". "), trimmed.indexOf("! "), trimmed.indexOf("? "))
        .filter { it in 1..80 }
        .minOrNull()
    if (cut == null) return trimmed to null
    val title = trimmed.substring(0, cut + if (trimmed[cut] == '\n') 0 else 1).trim()
    val rest = trimmed.substring(cut + 1).trim().ifBlank { null }
    return title to rest
}

/** Activity stats shown under the title, only when the author shared telemetry facts. */
internal data class FeedStat(val value: String, val unit: String?, val kind: Kind) {
    enum class Kind { DISTANCE, TIME, HEART_RATE, CALORIES }
}

internal fun feedStats(post: CommunityPost, locale: Locale = Locale.getDefault()): List<FeedStat> {
    val facts = post.workoutFacts ?: return emptyList()
    if (!post.shareTelemetryFacts) return emptyList()
    val out = mutableListOf<FeedStat>()
    facts.distanceMeters?.takeIf { it > 0 }?.let { out += FeedStat(String.format(locale, "%.1f", it / 1000.0), "km", FeedStat.Kind.DISTANCE) }
    if (facts.durationMinutes > 0) {
        val h = facts.durationMinutes / 60
        val m = facts.durationMinutes % 60
        out += if (h > 0) FeedStat(String.format(locale, "%d:%02d", h, m), "h", FeedStat.Kind.TIME) else FeedStat(m.toString(), "min", FeedStat.Kind.TIME)
    }
    val hr = facts.avgHeartRate
    val kcal = facts.calories
    when {
        hr != null -> out += FeedStat(hr.toInt().toString(), "bpm", FeedStat.Kind.HEART_RATE)
        kcal != null -> out += FeedStat(kcal.toInt().toString(), "kcal", FeedStat.Kind.CALORIES)
    }
    return out.take(3)
}

private data class FeedCardState(
    val post: CommunityPost,
    val author: UserProfile?,
    val kudos: Int,
    val myKudos: Boolean,
    val kudosActors: List<UserProfile>,
    val comments: Int,
    val saved: Boolean,
)

internal data class NextAction(
    val title: String,
    val sportId: String,
    val durationMin: Int,
    val typeLabel: String?,
    val goal: String?,
    val sessionId: String?,
    val recentLoad: List<Float>,
)

/** Canva 01 Feed header: avatar + FEED, people + bell with badge. No wordmark here. */
@Composable
internal fun ZenithFeedHeader(
    viewerName: String,
    viewerAvatar: String?,
    notificationCount: Int,
    onAvatar: () -> Unit,
    onPeople: () -> Unit,
    onBell: () -> Unit,
    peopleIsMessages: Boolean = false,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = ZenithSpec.Gutter, end = ZenithSpec.Gutter - 8.dp, top = 4.dp, bottom = 4.dp)
            .testTag("feed_header"),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        ZenithAvatar(
            name = viewerName,
            imageName = viewerAvatar,
            size = 36.dp,
            modifier = Modifier.clickable(role = Role.Button, onClick = onAvatar).semantics { contentDescription = viewerName },
        )
        Spacer(Modifier.width(14.dp))
        // Zenith 10: greeting + subtitle; the coach app also gets a messages entry (former Feed inbox).
        FeedGreeting(viewerName, Modifier.weight(1f))
        if (peopleIsMessages) {
            ZenithIconButton(DesignR.drawable.ph_chat_circle, stringResource(R.string.athlete_feed_messages), onPeople, modifier = Modifier.testTag("feed_messages"))
        }
        ZenithIconButton(
            DesignR.drawable.ph_bell,
            stringResource(R.string.athlete_a11y_notifications),
            onBell,
            badge = notificationCount,
            modifier = Modifier.testTag("feed_bell"),
        )
    }
}

private data class StoryItem(val label: String, val imageName: String?, val kind: Int, val onClick: () -> Unit)

/** Canva 01 stories: "Adicionar story", "Tu", then the people you follow; 56dp circles with a ring. */
@Composable
internal fun ZenithStories(
    viewerName: String,
    viewerAvatar: String?,
    others: List<Pair<String, String?>>,
    onAdd: () -> Unit,
    onOpen: () -> Unit,
) {
    val items = buildList {
        add(StoryItem(stringResource(R.string.athlete_feed_story_add), null, 0, onAdd))
        add(StoryItem(stringResource(R.string.athlete_feed_story_you), viewerAvatar, 1, onOpen))
        others.forEach { (name, img) -> add(StoryItem(name, img, 2, onOpen)) }
    }
    Column(modifier = Modifier.fillMaxWidth().testTag("feed_story_strip")) {
        ZenithSectionHeader(
            title = stringResource(R.string.athlete_feed_stories),
            action = stringResource(R.string.athlete_feed_view_all),
            onAction = onOpen,
            modifier = Modifier.padding(horizontal = ZenithSpec.Gutter),
        )
        Spacer(Modifier.height(6.dp))
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = ZenithSpec.Gutter - 4.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            items.forEach { item ->
                Column(
                    modifier = Modifier
                        .width(if (item.kind == 0) 80.dp else 64.dp)
                        .clickable(role = Role.Button, onClick = item.onClick)
                        .semantics { contentDescription = item.label },
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    val ring = when (item.kind) {
                        0 -> Brush.linearGradient(listOf(ZenithSpec.CardRim, ZenithSpec.CardRim))
                        1 -> Brush.linearGradient(listOf(EliteSurfaceColors.IRIS.toColor(), EliteSurfaceColors.TELEMETRY.toColor()))
                        else -> Brush.linearGradient(listOf(ZenithVolt, EliteSurfaceColors.CONNECT.toColor()))
                    }
                    Box(modifier = Modifier.size(ZenithSpec.StoryDiameter)) {
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .border(1.5.dp, ring, CircleShape)
                                .padding(3.dp)
                                .clip(CircleShape)
                                .background(ZenithSpec.CardFillRaised),
                            contentAlignment = Alignment.Center,
                        ) {
                            if (item.kind == 0) {
                                Icon(painterResource(DesignR.drawable.ph_user), contentDescription = null, tint = ZenithOnSurface, modifier = Modifier.size(20.dp))
                            } else if (!item.imageName.isNullOrBlank() && EliteLocalImageExists(item.imageName)) {
                                EliteLocalImage(name = item.imageName, contentDescription = null, modifier = Modifier.fillMaxSize())
                            } else {
                                Text(item.label.take(1).uppercase(), style = ZenithType.Name, color = ZenithOnSurface)
                            }
                        }
                        if (item.kind == 0) {
                            Box(
                                modifier = Modifier
                                    .align(Alignment.BottomEnd)
                                    .size(16.dp)
                                    .clip(CircleShape)
                                    .background(ZenithVolt),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(painterResource(DesignR.drawable.ph_plus), contentDescription = null, tint = EliteSurfaceColors.FLOOR.toColor(), modifier = Modifier.size(10.dp))
                            }
                        }
                    }
                    Spacer(Modifier.height(6.dp))
                    Text(
                        item.label,
                        style = ZenithType.Meta.copy(fontSize = ZenithSpec.Label),
                        color = ZenithOnSurface.copy(alpha = 0.85f),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        textAlign = TextAlign.Center,
                    )
                }
            }
        }
    }
}

/** Canva 01 activity post card. */
@Composable
private fun ActivityPostCard(
    state: FeedCardState,
    nowMs: Long,
    onKudos: () -> Unit,
    onComments: () -> Unit,
    onSave: () -> Unit,
) {
    val post = state.post
    val authorName = state.author?.displayName ?: post.authorId
    val sportLabel = post.sportKey ?: post.workoutFacts?.sportKey
    val (title, body) = remember(post.text) { splitPostText(post.text) }
    val stats = remember(post) { feedStats(post) }
    val media = post.media.firstOrNull { it.id != com.fitconnect.android.community.remote.CommunityPostsApi.AUTHOR_AVATAR_MEDIA_ID }
    val imageName = media?.thumbnailUrl ?: media?.localUri
    val meta = listOfNotNull(sportLabel?.let { AthleteCopy.sport(it) }, feedAgo(nowMs, post.audit.createdAtEpochMs).label()).joinToString(" • ")
    ZenithCard(
        modifier = Modifier.fillMaxWidth().padding(horizontal = ZenithSpec.Gutter - 8.dp).testTag("feed_activity_card"),
        contentPadding = PaddingValues(0.dp),
    ) {
        Column(modifier = Modifier.padding(start = 16.dp, end = 8.dp, top = 14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                ZenithAvatar(name = authorName, imageName = state.author?.avatarUri, size = 36.dp)
                Spacer(Modifier.width(10.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(authorName, style = ZenithType.Name, color = ZenithOnSurface, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    ZenithMetaLine(icon = zenithSportIcon(sportLabel), text = meta)
                }
                ZenithIconButton(
                    if (state.saved) DesignR.drawable.ph_bookmark_simple_fill else DesignR.drawable.ph_bookmark_simple,
                    stringResource(if (state.saved) R.string.athlete_feed_unsave else R.string.athlete_feed_save),
                    onSave,
                    tint = if (state.saved) ZenithVolt else ZenithOnSurface,
                    iconSize = 20.dp,
                    modifier = Modifier.testTag("feed_save"),
                )
            }
            Spacer(Modifier.height(8.dp))
            Text(title, style = ZenithType.CardTitle, color = ZenithOnSurface, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(end = 8.dp))
            if (body != null) {
                Spacer(Modifier.height(2.dp))
                Text(body, style = ZenithType.Body, color = ZenithSpec.Muted, maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.padding(end = 8.dp))
            }
            Spacer(Modifier.height(8.dp))
        }
        // Canva: the activity photo fills the lower card; stats sit on its top edge, kudos on its bottom edge.
        val hasImage = !imageName.isNullOrBlank() && EliteLocalImageExists(imageName)
        Box(modifier = Modifier.fillMaxWidth().then(if (hasImage) Modifier.height(204.dp) else Modifier)) {
            if (hasImage) {
                EliteLocalImage(name = imageName!!, contentDescription = null, modifier = Modifier.matchParentSize())
                Box(
                    modifier = Modifier
                        .matchParentSize()
                        .background(
                            Brush.verticalGradient(
                                0f to ZenithSpec.CardFill,
                                0.30f to ZenithSpec.CardFill.copy(alpha = 0.35f),
                                0.62f to Color.Transparent,
                                1f to ZenithSpec.CardFill.copy(alpha = 0.92f),
                            ),
                        ),
                )
            }
            Column(modifier = Modifier.then(if (hasImage) Modifier.matchParentSize() else Modifier.fillMaxWidth())) {
                if (stats.isNotEmpty()) {
                    Row(modifier = Modifier.padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(22.dp)) {
                        stats.forEach { s ->
                            ZenithStat(
                                value = s.value,
                                unit = s.unit,
                                label = stringResource(
                                    when (s.kind) {
                                        FeedStat.Kind.DISTANCE -> R.string.athlete_feed_stat_distance
                                        FeedStat.Kind.TIME -> R.string.athlete_feed_stat_time
                                        FeedStat.Kind.HEART_RATE -> R.string.athlete_feed_stat_hr
                                        FeedStat.Kind.CALORIES -> R.string.athlete_feed_stat_kcal
                                    },
                                ),
                            )
                        }
                    }
                }
                if (hasImage) Spacer(Modifier.weight(1f))
                KudosFooter(state = state, onKudos = onKudos, onComments = onComments)
            }
        }
    }
}

@Composable
private fun KudosFooter(state: FeedCardState, onKudos: () -> Unit, onComments: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(start = 16.dp, end = 12.dp, top = 10.dp, bottom = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(
            modifier = Modifier
                .weight(1f)
                .clickable(role = Role.Button, onClick = onKudos)
                .testTag("feed_kudos"),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (state.kudosActors.isNotEmpty()) {
                Box(modifier = Modifier.width((22 + 14 * (state.kudosActors.size - 1)).dp)) {
                    state.kudosActors.forEachIndexed { i, p ->
                        ZenithAvatar(
                            name = p.displayName,
                            imageName = p.avatarUri,
                            size = 22.dp,
                            modifier = Modifier.offset(x = (14 * i).dp).border(1.dp, EliteSurfaceColors.FLOOR.toColor(), CircleShape),
                        )
                    }
                }
                Spacer(Modifier.width(8.dp))
            } else {
                Icon(
                    painterResource(DesignR.drawable.ph_hands_clapping),
                    contentDescription = null,
                    tint = if (state.myKudos) ZenithVolt else ZenithOnSurface.copy(alpha = 0.8f),
                    modifier = Modifier.size(18.dp),
                )
                Spacer(Modifier.width(6.dp))
            }
            Text(
                if (state.kudos > 0) pluralStringResource(R.plurals.athlete_feed_kudos, state.kudos, state.kudos) else stringResource(R.string.athlete_feed_give_kudos),
                style = ZenithType.Meta.copy(fontSize = ZenithType.Body.fontSize),
                color = if (state.myKudos) ZenithVolt else ZenithOnSurface.copy(alpha = 0.85f),
            )
        }
        Row(
            modifier = Modifier.clickable(role = Role.Button, onClick = onComments).padding(4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(painterResource(DesignR.drawable.ph_chat_circle), contentDescription = null, tint = ZenithOnSurface, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(4.dp))
            Text(state.comments.toString(), style = ZenithType.Meta.copy(fontSize = ZenithType.Body.fontSize), color = ZenithOnSurface)
        }
    }
}

/** Canva 01 "A TUA PRÓXIMA AÇÃO" card. */
@Composable
private fun NextActionCard(action: NextAction, onStart: () -> Unit) {
    ZenithCard(modifier = Modifier.fillMaxWidth().padding(horizontal = ZenithSpec.Gutter - 8.dp).testTag("feed_next_action")) {
        Text(stringResource(R.string.athlete_feed_next_action).uppercase(), style = ZenithType.Label, color = ZenithSpec.Muted)
        Spacer(Modifier.height(10.dp))
        Row(verticalAlignment = Alignment.Bottom) {
            Column(modifier = Modifier.weight(1f)) {
                Text(action.title, style = ZenithType.CardTitle.copy(fontSize = ZenithType.StatValue.fontSize), color = ZenithOnSurface, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Spacer(Modifier.height(4.dp))
                val parts = listOfNotNull(
                    AthleteCopy.sport(action.sportId),
                    stringResource(R.string.athlete_home_minutes, action.durationMin),
                    action.typeLabel,
                )
                Text(parts.joinToString(" • "), style = ZenithType.Body, color = ZenithOnSurface.copy(alpha = 0.8f), maxLines = 1, overflow = TextOverflow.Ellipsis)
                if (action.goal != null) {
                    Spacer(Modifier.height(12.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(painterResource(DesignR.drawable.ph_target), contentDescription = null, tint = ZenithVolt, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(action.goal, style = ZenithType.Meta, color = ZenithOnSurface.copy(alpha = 0.8f), maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }
            if (action.recentLoad.size >= 2) {
                Spacer(Modifier.width(12.dp))
                ZenithBarSparkline(values = action.recentLoad, modifier = Modifier.size(width = 84.dp, height = 44.dp))
            }
        }
        Spacer(Modifier.height(14.dp))
        ZenithPrimaryButton(
            label = stringResource(R.string.athlete_feed_start_workout),
            onClick = onStart,
            modifier = Modifier.fillMaxWidth().testTag("feed_start_workout"),
        )
    }
}

/**
 * Canva 01 Feed body: stories, real community posts as activity cards, and the next-action card
 * after the first post. Every number comes from the community / athlete engines; nothing is invented.
 */
@Composable
internal fun ZenithFeedBody(
    viewerName: String,
    viewerAvatar: String?,
    onAddStory: () -> Unit,
    onOpenPeople: () -> Unit,
    onOpenComments: () -> Unit,
    onStartWorkout: (sessionId: String?) -> Unit,
    showNextAction: Boolean = true,
) {
    val container = LocalAthleteContainer.current
    var tab by remember { mutableStateOf(FeedTab.EXPLORE) }
    val scope = rememberCoroutineScope()
    var cards by remember { mutableStateOf<List<FeedCardState>>(emptyList()) }
    var nextAction by remember { mutableStateOf<NextAction?>(null) }
    var storyPeople by remember { mutableStateOf<List<Pair<String, String?>>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    var reloadTick by remember { mutableIntStateOf(0) }
    var viewerId by remember { mutableStateOf("") }
    val nowMs = remember(reloadTick) { System.currentTimeMillis() }
    val sessionTypeRes = { type: String -> AthleteCopy.sessionTypeRes(type) }

    // DEMO live feed: app sets FeedLiveRefresh.intervalMs (3s) only for APP_ENV=demo builds; 0 = off (prod).
    LaunchedEffect(tab) {
        val every = FeedLiveRefresh.intervalMs
        if (every > 0) while (true) { kotlinx.coroutines.delay(every); reloadTick++ }
    }
    LaunchedEffect(reloadTick, tab) {
        if (cards.isEmpty()) loading = true
        try {
            viewerId = container.platform.sessionStore.canonicalAthleteId()
            container.community.seedIfNeeded()
            val hasFollowing = container.community.graph.following(viewerId).isNotEmpty()
            val sportKey = (container.athleteRepository.profile() as? AppResult.Ok)?.value?.sports?.firstOrNull()?.value
            val request = feedRequestFor(tab, viewerId, hasFollowing, sportKey)
            val page = if (request == null) com.fitconnect.android.community.feed.FeedPage(emptyList(), null) else container.community.feed.feed(request)
            val savedIds = container.community.posts.saved(viewerId).map { it.id }.toSet()
            val profiles = mutableMapOf<String, UserProfile?>()
            suspend fun profile(id: String) = profiles.getOrPut(id) { container.community.profiles.get(id) }
            cards = page.items.map { post ->
                val actors = container.community.reactions.actors(ReactionTargetKind.POST, post.id, limit = 3)
                FeedCardState(
                    post = post,
                    // Remote (API) authors have no local profile: derive name + bundled portrait from the post.
                    author = profile(post.authorId) ?: UserProfile(
                        id = post.authorId,
                        displayName = post.authorId,
                        role = com.fitconnect.android.community.domain.CommunityRole.ATHLETE,
                        avatarUri = post.media.firstOrNull { it.id == com.fitconnect.android.community.remote.CommunityPostsApi.AUTHOR_AVATAR_MEDIA_ID }?.localUri,
                    ),
                    kudos = container.community.reactions.total(ReactionTargetKind.POST, post.id),
                    myKudos = container.community.reactions.of(viewerId, ReactionTargetKind.POST, post.id) != null,
                    kudosActors = actors.mapNotNull { profile(it) },
                    comments = container.community.comments.count(post.id),
                    saved = post.id in savedIds,
                )
            }
            storyPeople = cards.mapNotNull { it.author }.filter { it.id != viewerId }.distinctBy { it.id }.take(8)
                .map { it.displayName.substringBefore(' ').let { first -> first + it.displayName.substringAfter(' ', "").take(1).let { i -> if (i.isBlank()) "" else " $i." } } to it.avatarUri }
        } catch (_: Throwable) {
            cards = emptyList()
        } finally {
            loading = false
        }
    }
    if (showNextAction) LaunchedEffect(Unit) {
        val sessions = (container.athleteRepository.sessions() as? AppResult.Ok)?.value.orEmpty()
        val profile = (container.athleteRepository.profile() as? AppResult.Ok)?.value
        val load = sessions.filter { it.status == SessionStatus.COMPLETED }.sortedBy { it.scheduledAtEpochMs }
            .takeLast(12).map { it.durationMin.toFloat() }
        val upcoming = sessions.filter { it.status == SessionStatus.UPCOMING }.minByOrNull { it.scheduledAtEpochMs }
        nextAction = if (upcoming != null) {
            NextAction(upcoming.title, upcoming.sport.value, upcoming.durationMin, null, profile?.goals?.firstOrNull(), upcoming.id, load)
        } else {
            val sport = profile?.sports?.firstOrNull() ?: SportId.STRENGTH
            val rec = SportIntelligenceCatalog.recommendToday(sportId = sport, honesty = SessionHonestyBundle(readiness = honestReadiness(null)))
            NextAction(rec.sessionType, sport.value, rec.estimatedDurationMin, null, profile?.goals?.firstOrNull(), null, load)
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().testTag("feed_list"),
        contentPadding = PaddingValues(top = 10.dp, bottom = maxOf(ZenithPersonaClearance, 96.dp)),
        verticalArrangement = Arrangement.spacedBy(ZenithSpec.CardGap),
    ) {
        item(key = "stories") {
            Column {
                ZenithStories(viewerName, viewerAvatar, storyPeople, onAddStory, onOpenPeople)
                Spacer(Modifier.height(6.dp))
            }
        }
        item(key = "tabs") { FeedTabsRow(tab) { tab = it } }
        if (!loading && cards.isEmpty()) {
            item(key = "empty") {
                FeedEmptyState(tab, onOpenPeople)
            }
        }
        cards.forEachIndexed { index, card ->
            item(key = card.post.id) {
                ActivityPostCard(
                    state = card,
                    nowMs = nowMs,
                    onKudos = {
                        scope.launch {
                            if (card.myKudos) {
                                container.community.reactions.unreact(viewerId, ReactionTargetKind.POST, card.post.id)
                            } else {
                                container.community.reactions.react(viewerId, ReactionTargetKind.POST, card.post.id, ReactionType.LIKE)
                            }
                            reloadTick++
                        }
                    },
                    onComments = onOpenComments,
                    onSave = {
                        scope.launch {
                            if (card.saved) container.community.posts.unsave(viewerId, card.post.id) else container.community.posts.save(viewerId, card.post.id)
                            reloadTick++
                        }
                    },
                )
            }
            // After the second post so the create button never rests on the card's CTA.
            if (index == minOf(1, cards.lastIndex)) {
                nextAction?.let { action ->
                    item(key = "next_action") {
                        val typeLabel = action.typeLabel
                        val title = sessionTypeRes(action.title)?.let { stringResource(it) } ?: action.title
                        NextActionCard(action.copy(title = title, typeLabel = typeLabel)) { onStartWorkout(action.sessionId) }
                    }
                }
            }
        }
        if (cards.isEmpty() && !loading) {
            nextAction?.let { action ->
                item(key = "next_action_only") {
                    val title = sessionTypeRes(action.title)?.let { stringResource(it) } ?: action.title
                    NextActionCard(action.copy(title = title)) { onStartWorkout(action.sessionId) }
                }
            }
        }
    }
}

/** Live-refresh interval for the Zenith feed. 0 disables polling (default / production). */
object FeedLiveRefresh {
    @Volatile var intervalMs: Long = 0L
}
