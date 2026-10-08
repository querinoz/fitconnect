package com.fitconnect.android.athlete.ui.i18n

import androidx.annotation.StringRes
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R

/**
 * Display-time labels for the bundled guided plan catalog (:sports GuidedPlanCatalog).
 * Plan ids, level keys and exercise ids stay stable; unknown values (server plans,
 * custom exercises) fall back to the text they came with.
 */
object GuidedPlanCopy {
    @StringRes
    fun nameRes(workoutId: String): Int? = when (workoutId) {
        "plan_upper_push_v2" -> R.string.athlete_guided_plan_upper
        "plan_push_density_v1" -> R.string.athlete_guided_plan_push_density
        "plan_home_full_v1" -> R.string.athlete_guided_plan_home_full
        "plan_mobility_v1" -> R.string.athlete_guided_plan_mobility
        "plan_hiit_v1" -> R.string.athlete_guided_plan_hiit
        "plan_boxing_bag_v1" -> R.string.athlete_guided_plan_boxing_bag
        else -> null
    }

    @StringRes
    fun purposeRes(workoutId: String): Int? = when (workoutId) {
        "plan_upper_push_v2" -> R.string.athlete_guided_purpose_upper
        "plan_push_density_v1" -> R.string.athlete_guided_purpose_push_density
        "plan_home_full_v1" -> R.string.athlete_guided_purpose_home_full
        "plan_mobility_v1" -> R.string.athlete_guided_purpose_mobility
        "plan_hiit_v1" -> R.string.athlete_guided_purpose_hiit
        "plan_boxing_bag_v1" -> R.string.athlete_guided_purpose_boxing_bag
        else -> null
    }

    /** Difficulty and planned-intensity keys ("easy", "high", "peak", ...). */
    @StringRes
    fun levelRes(raw: String): Int? = when (raw.trim().lowercase()) {
        "easy" -> R.string.athlete_guided_level_easy
        "moderate" -> R.string.athlete_guided_level_moderate
        "hard" -> R.string.athlete_guided_level_hard
        "high" -> R.string.athlete_guided_level_high
        "peak" -> R.string.athlete_guided_level_peak
        "recover" -> R.string.athlete_guided_level_recover
        else -> null
    }

    /** Structure steps and exercise names as written in the catalog. */
    @StringRes
    fun stepRes(text: String): Int? = when (text.trim()) {
        "Main press" -> R.string.athlete_guided_step_main_press
        "Row + push-up" -> R.string.athlete_guided_step_row_push_up
        "Lunge" -> R.string.athlete_guided_step_lunge
        "Brace" -> R.string.athlete_guided_step_brace
        "Press" -> R.string.athlete_guided_step_press
        "Push-up" -> R.string.athlete_guided_step_push_up
        "Push" -> R.string.athlete_guided_step_push
        "Skip" -> R.string.athlete_guided_step_skip
        "Open" -> R.string.athlete_guided_step_open
        "30/30 waves" -> R.string.athlete_guided_step_w30_30_waves
        "Round" -> R.string.athlete_guided_step_round
        "Rest" -> R.string.athlete_guided_step_rest
        "Barbell bench press" -> R.string.athlete_guided_step_barbell_bench_press
        "Dumbbell row" -> R.string.athlete_guided_step_dumbbell_row
        "Reverse lunge" -> R.string.athlete_guided_step_reverse_lunge
        "Slow reverse lunge" -> R.string.athlete_guided_step_slow_reverse_lunge
        "Plank" -> R.string.athlete_guided_step_plank
        "Jump rope" -> R.string.athlete_guided_step_jump_rope
        "Work interval" -> R.string.athlete_guided_step_work_interval
        "Bag round" -> R.string.athlete_guided_step_bag_round
        else -> null
    }

    @Composable
    fun name(workoutId: String, fallback: String): String = nameRes(workoutId)?.let { stringResource(it) } ?: fallback

    @Composable
    fun purpose(workoutId: String, fallback: String): String = purposeRes(workoutId)?.let { stringResource(it) } ?: fallback

    @Composable
    fun level(raw: String): String = levelRes(raw)?.let { stringResource(it) } ?: raw

    @Composable
    fun step(text: String): String = stepRes(text)?.let { stringResource(it) } ?: text
}
