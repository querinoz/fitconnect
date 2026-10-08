package com.fitconnect.android.coach.ui

import androidx.annotation.StringRes
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R
import com.fitconnect.android.coach.domain.InboxKind
import com.fitconnect.android.coach.navigation.CoachDest
import com.fitconnect.android.foundation.realtime.ProductRealtimeLinkState

/**
 * Display labels for coach destinations and wire codes. [CoachDest.label], [InboxKind] and
 * [ProductRealtimeLinkState] names stay the stable English ids; only the UI text is localized.
 */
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

    @StringRes
    fun inboxKindRes(kind: InboxKind): Int = when (kind) {
        InboxKind.MESSAGE -> R.string.coach_inbox_kind_message
        InboxKind.ANNOUNCEMENT -> R.string.coach_inbox_kind_announcement
        InboxKind.FILE -> R.string.coach_inbox_kind_file
        InboxKind.VOICE -> R.string.coach_inbox_kind_voice
        InboxKind.IMAGE -> R.string.coach_inbox_kind_image
        InboxKind.MENTION -> R.string.coach_inbox_kind_mention
    }

    @Composable
    fun inboxKind(kind: InboxKind): String = stringResource(inboxKindRes(kind))

    @StringRes
    fun linkStateRes(state: ProductRealtimeLinkState): Int = when (state) {
        ProductRealtimeLinkState.DISCONNECTED -> R.string.coach_link_disconnected
        ProductRealtimeLinkState.CONNECTING -> R.string.coach_link_connecting
        ProductRealtimeLinkState.CONNECTED -> R.string.coach_link_connected
        ProductRealtimeLinkState.RECONNECTING -> R.string.coach_link_reconnecting
        ProductRealtimeLinkState.UNAUTHORIZED -> R.string.coach_link_unauthorized
        ProductRealtimeLinkState.UNAVAILABLE -> R.string.coach_link_unavailable
    }

    @Composable
    fun linkState(state: ProductRealtimeLinkState): String = stringResource(linkStateRes(state))
}
