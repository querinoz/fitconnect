package com.fitconnect.android.athlete.ui.feed

import com.fitconnect.android.community.domain.Audit
import com.fitconnect.android.community.domain.CommunityPost
import com.fitconnect.android.community.domain.PostKind
import com.fitconnect.android.community.domain.WorkoutFacts
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.Locale

class ZenithFeedLogicTest {
    private val now = 1_800_000_000_000L

    @Test
    fun relativeTimeBuckets() {
        assertEquals(FeedAgo.Now, feedAgo(now, now - 30_000))
        assertEquals(FeedAgo.Minutes(5), feedAgo(now, now - 5 * 60_000))
        assertEquals(FeedAgo.Hours(29), feedAgo(now, now - 29 * 3_600_000L))
        assertEquals(FeedAgo.Days(3), feedAgo(now, now - 3 * 86_400_000L))
        assertEquals("future timestamps never go negative", FeedAgo.Now, feedAgo(now, now + 60_000))
    }

    @Test
    fun titleIsTheFirstSentenceAndBodyTheRest() {
        assertEquals("Parcial cravado nos últimos 800." to "O relógio não mente.", splitPostText("Parcial cravado nos últimos 800. O relógio não mente."))
        val (title, body) = splitPostText("Treino de força")
        assertEquals("Treino de força", title)
        assertNull(body)
    }

    private fun post(share: Boolean, facts: WorkoutFacts?) = CommunityPost(
        id = "p",
        authorId = "a",
        kind = PostKind.WORKOUT,
        text = "x",
        workoutFacts = facts,
        shareTelemetryFacts = share,
        audit = Audit(now, now),
    )

    @Test
    fun statsOnlyWhenTheAuthorSharedTelemetryAndNeverInvented() {
        val facts = WorkoutFacts(sportKey = "running", durationMinutes = 96, distanceMeters = 21_400.0, calories = null, avgHeartRate = 152.0, trainingLoad = null)
        assertTrue(feedStats(post(share = false, facts = facts)).isEmpty())
        assertTrue(feedStats(post(share = true, facts = null)).isEmpty())
        val stats = feedStats(post(share = true, facts = facts), Locale.US)
        assertEquals(listOf("21.4", "1:36", "152"), stats.map { it.value })
        assertEquals(listOf(FeedStat.Kind.DISTANCE, FeedStat.Kind.TIME, FeedStat.Kind.HEART_RATE), stats.map { it.kind })
        val noDistance = feedStats(post(true, facts.copy(distanceMeters = null, avgHeartRate = null, calories = 410.0, durationMinutes = 31)), Locale.US)
        assertEquals(listOf("31", "410"), noDistance.map { it.value })
    }
}
