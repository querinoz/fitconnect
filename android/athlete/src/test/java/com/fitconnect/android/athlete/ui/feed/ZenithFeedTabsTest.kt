package com.fitconnect.android.athlete.ui.feed

import com.fitconnect.android.community.feed.FeedKind
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class ZenithFeedTabsTest {
    @Test fun followingNeedsARealFollowGraph() {
        assertNull(feedRequestFor(FeedTab.FOLLOWING, "u", hasFollowing = false, sportKey = "running"))
        assertEquals(FeedKind.FOLLOWING, feedRequestFor(FeedTab.FOLLOWING, "u", hasFollowing = true, sportKey = null)!!.kind)
    }
    @Test fun forYouNeedsAProfileSport() {
        assertNull(feedRequestFor(FeedTab.FOR_YOU, "u", hasFollowing = true, sportKey = null))
        val r = feedRequestFor(FeedTab.FOR_YOU, "u", hasFollowing = false, sportKey = "running")!!
        assertEquals(FeedKind.SPORT, r.kind); assertEquals("running", r.contextId)
    }
    @Test fun exploreAlwaysHasARequestAndGreetingUsesFirstName() {
        assertEquals(FeedKind.FOLLOWING, feedRequestFor(FeedTab.EXPLORE, "u", false, null)!!.kind)
        assertEquals("Inês", firstName("  Inês Martins "))
    }
}
