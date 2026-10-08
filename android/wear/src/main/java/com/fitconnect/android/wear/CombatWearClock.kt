package com.fitconnect.android.wear

/** Watch-side round clock. IMU on the watch is never punch force. */
object CombatWearClock {
    fun formatClock(totalSec: Int): String {
        val sec = totalSec.coerceAtLeast(0)
        return "%02d:%02d".format(sec / 60, sec % 60)
    }

    fun headline(phase: String, round: Int, copy: WearStrings = WearCopy.EN): String = when (phase.lowercase()) {
        "rest" -> copy.rest
        "warning" -> copy.warning
        "countdown" -> copy.countdown
        "complete" -> copy.complete
        "paused" -> copy.paused
        "work" -> copy.round(round)
        else -> copy.fightMode
    }

    fun watchImuForceAllowed(): Boolean = false

    fun footnote(connected: Boolean, disciplineId: String?, copy: WearStrings = WearCopy.EN): String {
        val sport = disciplineId?.replace('_', ' ') ?: copy.martialArts
        val link = if (connected) copy.phoneLinked.lowercase() else copy.offlineLastGlance
        return "$sport · $link · ${copy.imuNotForce}"
    }
}
