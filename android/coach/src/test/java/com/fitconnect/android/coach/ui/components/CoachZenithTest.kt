package com.fitconnect.android.coach.ui.components

import com.fitconnect.android.coach.R
import com.fitconnect.android.coach.domain.SessionLifecycle
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class CoachZenithTest {
    @Test fun demoAnalyticsAreHidden() {
        assertNull(honestPercent(true, false, 91))
        assertNull(honestEuros(true, false, 742_000))
    }
    @Test fun realAnalyticsShow() {
        assertEquals("91%", honestPercent(false, false, 91))
        assertEquals("€7420", honestEuros(false, false, 742_000))
        assertNull(honestPercent(false, true, 34))
    }
    @Test fun lifecycleLabelsAreLocalized() {
        assertEquals(R.string.coach_lc_upcoming, sessionLifecycleRes(SessionLifecycle.UPCOMING))
        assertEquals(R.string.coach_lc_completed, sessionLifecycleRes(SessionLifecycle.COMPLETED))
    }
}
