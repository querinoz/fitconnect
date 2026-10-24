package com.fitconnect.android.athlete.domain

import com.fitconnect.android.telemetry.domain.TelemetryUiLabel

/**
 * How athlete-facing values were produced. UI must never present [LOCAL_DEMO] as measured.
 */
enum class AthleteDataProvenance {
    MEASURED,
    CALCULATED,
    LOCAL_DEMO,
    INSUFFICIENT_DATA,
}

/** Maps athlete field provenance onto telemetry UI labels (never demo → LIVE). */
fun AthleteDataProvenance.toTelemetryUiLabel(): TelemetryUiLabel = when (this) {
    AthleteDataProvenance.LOCAL_DEMO -> TelemetryUiLabel.TEST
    AthleteDataProvenance.CALCULATED -> TelemetryUiLabel.DERIVED
    AthleteDataProvenance.MEASURED -> TelemetryUiLabel.SYNCED
    AthleteDataProvenance.INSUFFICIENT_DATA -> TelemetryUiLabel.UNAVAILABLE
}

data class Provenanced<T>(
    val value: T,
    val provenance: AthleteDataProvenance,
    val sourceLabel: String? = null,
) {
    val isDemo: Boolean get() = provenance == AthleteDataProvenance.LOCAL_DEMO
    val uiLabel: TelemetryUiLabel get() = provenance.toTelemetryUiLabel()
}

data class TodayReadinessUi(
    val readinessPercent: Provenanced<Int>,
    val hrvMs: Provenanced<Int>,
    val load: Provenanced<Float>,
    val sleepLabel: Provenanced<String>,
    val steps: Provenanced<Int>,
    val isAnyDemo: Boolean,
) {
    /** True when readiness inputs are missing in a real build: render "Sem dados", never a number. */
    val readinessUnavailable: Boolean
        get() = readinessPercent.provenance == AthleteDataProvenance.INSUFFICIENT_DATA
}

/** Analysis tab — performance charts + coach marketplace map strip. */
data class AnalysisSurfaceUi(
    val weeklyLoad: List<Provenanced<Float>>,
    val weeklyLabels: List<String>,
    val todayIndex: Int,
    val hrvTrendMs: List<Provenanced<Float>>,
    val hrvDeltaPercent: Provenanced<Float>,
    val zoneMinutes: List<Provenanced<Int>>,
    val isAnyDemo: Boolean,
)

/** Analysis tab — coach marketplace map strip (not live GPS). */
data class DiscoverMapPreviewUi(
    val distanceKm: Provenanced<Double>,
    val durationMin: Provenanced<Int>,
    val heartRateBpm: Provenanced<Int>,
    val paceLabel: Provenanced<String>,
    val isAnyDemo: Boolean,
)

/** Achievements vault — shareable badge distance from seeded workouts. */
data class VaultBadgeUi(
    val shareableKm: Double,
    val privateKm: Double,
    val summary: String,
    val isDemo: Boolean,
)

/** Achievements vault — XP and streak progress charts. */
data class VaultProgressUi(
    val xpWeekly: List<Provenanced<Int>>,
    val xpLabels: List<String>,
    val xpTodayIndex: Int,
    val streakWeekly: List<Provenanced<Int>>,
    val streakLabels: List<String>,
    val heroStreakDays: Provenanced<Int>,
    val isAnyDemo: Boolean,
)

/** Profile identity blocks — repo-sourced until backend profile exists. */
data class ProfileSurfaceUi(
    val displayName: Provenanced<String>,
    val bodyMetricsDemo: Boolean,
    val goalsDemo: Boolean,
    val hexatarNote: String,
    val isAnyDemo: Boolean,
)

/** Train FAB capture — live engine source labeling. */
data class TrainSurfaceUi(
    val sourceLabel: String,
    val isDemoCapture: Boolean,
)
