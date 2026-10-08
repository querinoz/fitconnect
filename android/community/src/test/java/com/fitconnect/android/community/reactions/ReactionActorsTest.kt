package com.fitconnect.android.community.reactions

import com.fitconnect.android.community.domain.ReactionTargetKind
import com.fitconnect.android.community.domain.ReactionType
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Test

class ReactionActorsTest {
    @Test
    fun actorsAreTheRealReactorsNewestFirstAndCapped() = runBlocking {
        val engine = InMemoryReactionEngine()
        engine.react("ana", ReactionTargetKind.POST, "p1", ReactionType.LIKE)
        Thread.sleep(2)
        engine.react("rui", ReactionTargetKind.POST, "p1", ReactionType.FIRE)
        Thread.sleep(2)
        engine.react("eva", ReactionTargetKind.POST, "p1", ReactionType.LIKE)
        engine.react("zed", ReactionTargetKind.POST, "other", ReactionType.LIKE)
        assertEquals(listOf("eva", "rui"), engine.actors(ReactionTargetKind.POST, "p1", limit = 2))
        assertEquals(emptyList<String>(), engine.actors(ReactionTargetKind.POST, "none"))
    }
}
