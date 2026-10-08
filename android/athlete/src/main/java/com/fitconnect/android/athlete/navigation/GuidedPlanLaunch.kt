package com.fitconnect.android.athlete.navigation

import com.fitconnect.android.sports.guided.domain.WorkoutPhase

/**
 * Opening a guided catalog plan from TRAIN PLAN. Catalog plan ids (e.g. plan_upper_push_v2)
 * are not scheduled session ids, so they must never be routed to athlete/training/{sessionId}.
 */
object GuidedPlanLaunch {
    const val ARG = "planId"
    const val ROUTE = "athlete/workout/plan/{$ARG}"

    fun route(planId: String): String = "athlete/workout/plan/$planId"

    /** Select the requested plan only when it is a known catalog plan and no live session would be replaced. */
    fun shouldSelect(requested: String?, current: String, phase: WorkoutPhase, knownIds: Set<String>): Boolean {
        if (requested.isNullOrBlank() || requested !in knownIds || requested == current) return false
        return phase == WorkoutPhase.IDLE || phase == WorkoutPhase.PREP ||
            phase == WorkoutPhase.FAILED || phase == WorkoutPhase.COMPLETED || phase == WorkoutPhase.SYNCED
    }
}
