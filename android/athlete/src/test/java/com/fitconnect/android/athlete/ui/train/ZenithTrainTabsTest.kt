package com.fitconnect.android.athlete.ui.train

import com.fitconnect.android.sports.domain.SportId
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Test

class ZenithTrainTabsTest {
    @Test fun otherOptionsExcludeTheRecommendedSport() {
        val o = trainOtherOptions(SportId.STRENGTH)
        assertFalse(SportId.STRENGTH in o); assertEquals(3, o.size)
        assertEquals(4, trainOtherOptions(SportId.STRENGTH, includeSelected = true).size)
    }
    @Test fun heroImageIsDecorativePerSportFamily() {
        assertEquals("demo_run_waterfront", trainHeroImage("running"))
        assertEquals("demo_gym_iron", trainHeroImage("strength"))
        assertEquals("fc_train_hero", trainHeroImage("martial_arts"))
    }
}
