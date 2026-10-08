package com.fitconnect.android.coach.ui

import androidx.annotation.StringRes
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R
import com.fitconnect.android.coach.navigation.CoachDest

/** Display labels for coach destinations; [CoachDest.label] stays the stable English id used by tests. */
object CoachCopy {
    @StringRes
    fun destLabelRes(dest: CoachDest): Int = when (dest) {
        CoachDest.FEED -> R.string.coach_dest_feed
        CoachDest.ASCEND -> R.string.coach_dest_ascend
        CoachDest.DASHBOARD -> R.string.coach_dest_dashboard
        CoachDest.PROFILE -> R.string.coach_dest_profile
        CoachDest.SESSIONS -> R.string.coach_dest_sessions
        CoachDest.SESSION_DETAIL -> R.string.coach_dest_session
        CoachDest.ATHLETES -> R.string.coach_dest_athletes
        CoachDest.ATHLETE_DETAIL -> R.string.coach_dest_athlete
        CoachDest.CALENDAR -> R.string.coach_dest_calendar
        CoachDest.PROGRAMS -> R.string.coach_dest_programs
        CoachDest.PROGRAM_BUILDER -> R.string.coach_dest_builder
        CoachDest.BOOKINGS -> R.string.coach_dest_bookings
        CoachDest.REVENUE -> R.string.coach_dest_revenue
        CoachDest.AI -> R.string.coach_dest_ai
        CoachDest.NOTIFICATIONS -> R.string.coach_dest_alerts
        CoachDest.SETTINGS -> R.string.coach_dest_settings
        CoachDest.INBOX -> R.string.coach_dest_inbox
        CoachDest.ANALYTICS -> R.string.coach_dest_analytics
        CoachDest.OVERVIEW -> R.string.coach_dest_home
    }

    @Composable
    fun destLabel(dest: CoachDest): String = stringResource(destLabelRes(dest))
}
