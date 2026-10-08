package com.fitconnect.android.athlete.ui.ai

import com.fitconnect.android.ai.domain.AiInsight
import com.fitconnect.android.ai.domain.Confidence
import com.fitconnect.android.ai.domain.Evidence
import com.fitconnect.android.ai.domain.InsightKind
import com.fitconnect.android.athlete.R
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class AiCopyTest {
    private fun insight(key: String?, args: Map<String, String> = emptyMap(), limits: List<String> = emptyList()) = AiInsight(
        id = "i", kind = InsightKind.RECOVERY, title = "English title", summary = "English summary",
        evidence = emptyList(), dataSources = emptyList(), confidence = Confidence.HIGH, timestampEpochMs = 0L,
        recommendedAction = "English action", limitations = listOf("English limit"),
        copyKey = key, copyArgs = args, actionKey = if (key == null) null else "reduce", limitationKeys = limits,
    )

    @Test
    fun updatedAgoNeverShowsTheRawEpoch() {
        val now = 1_791_473_488_181L
        assertEquals(R.string.ai_updated_now, AiCopy.updatedAgo(now, now - 10_000).res)
        AiCopy.updatedAgo(now, now - 5 * 60_000).let { assertEquals(R.plurals.ai_updated_minutes, it.plural); assertEquals(5, it.count) }
        AiCopy.updatedAgo(now, now - 3 * 3_600_000).let { assertEquals(R.plurals.ai_updated_hours, it.plural); assertEquals(3, it.count) }
        AiCopy.updatedAgo(now, now - 2 * 86_400_000).let { assertEquals(R.plurals.ai_updated_days, it.plural); assertEquals(2, it.count) }
        // Clock skew (timestamp in the future) reads as "just now", not a negative age.
        assertEquals(R.string.ai_updated_now, AiCopy.updatedAgo(now, now + 60_000).res)
    }

    @Test
    fun knownKeysResolveToResourcesAndUnknownFallBackToEngineText() {
        val known = insight("recovery_attention", mapOf("readiness" to "48", "hrv_trend" to "-14.0"), listOf("missing:3", "no_recompute"))
        assertEquals(R.string.ai_ins_recovery_attention_title, AiCopy.title(known).res)
        assertNull(AiCopy.title(known).raw)
        assertEquals(
            listOf(R.string.ai_ins_part_readiness, R.string.ai_ins_part_hrv, R.string.ai_ins_recovery_attention_tail),
            AiCopy.summary(known).map { it.res },
        )
        assertEquals(R.string.ai_act_reduce, AiCopy.action(known)!!.res)
        val limits = AiCopy.limitations(known)
        assertEquals(R.plurals.ai_lim_missing, limits[0].plural)
        assertEquals(3, limits[0].count)
        assertEquals(R.string.ai_lim_no_recompute, limits[1].res)

        val unknown = insight(null)
        assertEquals("English title", AiCopy.title(unknown).raw)
        assertEquals("English action", AiCopy.action(unknown)!!.raw)
        assertEquals(listOf("English limit"), AiCopy.limitations(unknown).map { it.raw })
    }

    @Test
    fun confidenceAndEvidenceHideInternalTokens() {
        assertEquals(R.string.ai_conf_insufficient, AiCopy.confidence(Confidence.INSUFFICIENT_DATA).res)
        val ev = AiCopy.evidence(Evidence("Program", "programs", "title", "VO2 Build"))
        assertEquals(R.string.ai_ev_line_res, ev.res)
        assertEquals(listOf<Any>(UiText(R.string.ai_ev_program), "VO2 Build"), ev.args)
        assertTrue(AiCopy.evidence(Evidence("Odd", "engine_x", "odd_key", "1")).raw!!.startsWith("Odd: 1"))
    }
}
