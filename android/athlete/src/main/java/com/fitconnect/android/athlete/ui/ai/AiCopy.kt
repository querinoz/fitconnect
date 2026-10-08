package com.fitconnect.android.athlete.ui.ai

import androidx.annotation.PluralsRes
import androidx.annotation.StringRes
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.ai.domain.AiInsight
import com.fitconnect.android.ai.domain.AiRecommendation
import com.fitconnect.android.ai.domain.Confidence
import com.fitconnect.android.ai.domain.Evidence
import com.fitconnect.android.athlete.R

/** Resource-backed text. [raw] is used only when the engine sent copy without a known key. */
data class UiText(
    @StringRes val res: Int = 0,
    val args: List<Any> = emptyList(),
    @PluralsRes val plural: Int = 0,
    val count: Int = 0,
    val raw: String? = null,
)

@Composable
fun UiText.resolve(): String = when {
    raw != null -> raw
    plural != 0 -> pluralStringResource(plural, count, *args.map { if (it is UiText) it.resolve() else it }.toTypedArray())
    else -> stringResource(res, *args.map { if (it is UiText) it.resolve() else it }.toTypedArray())
}

/**
 * Maps the AI engine's stable copy keys to localized resources. Pure (no Context) so it is unit-tested.
 * Unknown keys fall back to the engine's English text instead of showing a raw id.
 */
object AiCopy {
    private val titles = mapOf(
        "recovery_unavailable" to R.string.ai_ins_recovery_unavailable_title,
        "recovery_attention" to R.string.ai_ins_recovery_attention_title,
        "recovery_snapshot" to R.string.ai_ins_recovery_snapshot_title,
        "training_load" to R.string.ai_ins_load_title,
        "program_progress" to R.string.ai_ins_program_title,
        "competition" to R.string.ai_ins_competition_title,
    )
    private val actions = mapOf(
        "open_telemetry" to R.string.ai_act_open_telemetry,
        "reduce" to R.string.ai_act_reduce,
        "proceed" to R.string.ai_act_proceed,
        "monitor_fatigue" to R.string.ai_act_monitor_fatigue,
        "review_missed" to R.string.ai_act_review_missed,
        "align_race" to R.string.ai_act_align_race,
    )
    private val limitations = mapOf(
        "stale" to R.string.ai_lim_stale,
        "no_evidence" to R.string.ai_lim_no_evidence,
        "no_recompute" to R.string.ai_lim_no_recompute,
        "no_recovery_evidence" to R.string.ai_lim_no_recovery,
        "race_tactics" to R.string.ai_lim_race_tactics,
    )
    private val evidenceLabels = mapOf(
        "quality" to R.string.ai_ev_quality,
        "hrv_ms" to R.string.ai_ev_hrv,
        "hrv_trend_pct" to R.string.ai_ev_hrv_trend,
        "sleep_min" to R.string.ai_ev_sleep,
        "sleep_trend_pct" to R.string.ai_ev_sleep_trend,
        "rhr" to R.string.ai_ev_rhr,
        "load" to R.string.ai_ev_load,
        "readiness" to R.string.ai_ev_readiness,
        "title" to R.string.ai_ev_program,
        "week" to R.string.ai_ev_week,
        "completion_pct" to R.string.ai_ev_completion,
        "next_session" to R.string.ai_ev_next_session,
        "missed" to R.string.ai_ev_missed,
        "sport_key" to R.string.ai_ev_sport,
        "goal" to R.string.ai_ev_goal,
        "phase" to R.string.ai_ev_phase,
        "competition" to R.string.ai_ev_competition,
        "upcoming" to R.string.ai_ev_upcoming,
        "recent_completed" to R.string.ai_ev_recent_completed,
    )
    private val recs = mapOf(
        "reduce_intensity" to listOf(R.string.ai_rec_reduce_title, R.string.ai_rec_reduce_benefit, R.string.ai_rec_reduce_risk, R.string.ai_rec_reduce_alt),
        "prioritize_sleep" to listOf(R.string.ai_rec_sleep_title, R.string.ai_rec_sleep_benefit, R.string.ai_rec_sleep_risk, R.string.ai_rec_sleep_alt),
        "coach_adherence" to listOf(R.string.ai_rec_coach_title, R.string.ai_rec_coach_benefit, R.string.ai_rec_coach_risk, R.string.ai_rec_coach_alt),
        "race_week" to listOf(R.string.ai_rec_race_title, R.string.ai_rec_race_benefit, R.string.ai_rec_race_risk, R.string.ai_rec_race_alt),
        "sync_first" to listOf(R.string.ai_rec_sync_title, R.string.ai_rec_sync_benefit, R.string.ai_rec_sync_risk, R.string.ai_rec_sync_alt),
    )

    fun title(i: AiInsight): UiText = titles[i.copyKey]?.let { UiText(it) } ?: UiText(raw = i.title)

    /** Summary as sentences joined with a space by the caller. */
    fun summary(i: AiInsight): List<UiText> {
        val a = i.copyArgs
        return when (i.copyKey) {
            "recovery_unavailable" -> listOf(UiText(R.string.ai_ins_recovery_unavailable_summary))
            "recovery_attention", "recovery_snapshot" -> buildList {
                a["readiness"]?.let { add(UiText(R.string.ai_ins_part_readiness, listOf(it))) }
                a["hrv_trend"]?.let { add(UiText(R.string.ai_ins_part_hrv, listOf(it))) }
                a["sleep_trend"]?.let { add(UiText(R.string.ai_ins_part_sleep, listOf(it))) }
                add(UiText(if (i.copyKey == "recovery_attention") R.string.ai_ins_recovery_attention_tail else R.string.ai_ins_recovery_snapshot_tail))
            }
            "training_load" -> listOf(UiText(R.string.ai_ins_load_summary, listOf(a["load"] ?: "\u2014")))
            "program_progress" -> listOf(UiText(R.string.ai_ins_program_summary, listOf(a["completion"] ?: "\u2014")))
            "competition" -> listOf(UiText(R.string.ai_ins_competition_summary, listOf(a["race"] ?: "\u2014")))
            else -> listOf(UiText(raw = i.summary))
        }
    }

    fun action(i: AiInsight): UiText? =
        actions[i.actionKey]?.let { UiText(it) } ?: i.recommendedAction?.let { UiText(raw = it) }

    fun limitations(i: AiInsight): List<UiText> {
        if (i.limitationKeys.isEmpty()) return i.limitations.map { UiText(raw = it) }
        return i.limitationKeys.mapNotNull { key ->
            if (key.startsWith("missing:")) {
                val n = key.substringAfter(':').toIntOrNull() ?: return@mapNotNull null
                UiText(plural = R.plurals.ai_lim_missing, count = n, args = listOf(n))
            } else {
                limitations[key]?.let { UiText(it) }
            }
        }
    }

    fun confidence(c: Confidence): UiText = UiText(
        when (c) {
            Confidence.HIGH -> R.string.ai_conf_high
            Confidence.MEDIUM -> R.string.ai_conf_medium
            Confidence.LOW -> R.string.ai_conf_low
            Confidence.INSUFFICIENT_DATA -> R.string.ai_conf_insufficient
        },
    )

    /** "Label: value" without the internal engine name. */
    fun evidence(e: Evidence): UiText {
        val label = evidenceLabels[e.metricKey]
        val value = e.value ?: "\u2014"
        return if (label != null) UiText(R.string.ai_ev_line_res, listOf(UiText(label), value)) else UiText(raw = "${e.claim}: $value")
    }

    fun recommendation(r: AiRecommendation): List<UiText>? = recs[r.copyKey]?.map { UiText(it) }

    /** "Updated N min ago" style age; never a raw epoch value. */
    fun updatedAgo(nowMs: Long, thenMs: Long): UiText {
        val minutes = ((nowMs - thenMs).coerceAtLeast(0L) / 60_000L).toInt()
        return when {
            minutes < 1 -> UiText(R.string.ai_updated_now)
            minutes < 60 -> UiText(plural = R.plurals.ai_updated_minutes, count = minutes, args = listOf(minutes))
            minutes < 60 * 24 -> (minutes / 60).let { UiText(plural = R.plurals.ai_updated_hours, count = it, args = listOf(it)) }
            else -> (minutes / (60 * 24)).let { UiText(plural = R.plurals.ai_updated_days, count = it, args = listOf(it)) }
        }
    }
}
