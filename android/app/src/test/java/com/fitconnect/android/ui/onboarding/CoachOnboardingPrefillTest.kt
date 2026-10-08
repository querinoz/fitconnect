package com.fitconnect.android.ui.onboarding

import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Regression: coach onboarding prefilled the fixture name "Tomás Rivera" for every account. */
class CoachOnboardingPrefillTest {
    @Test
    fun emptyWhenTheAccountHasNoName() {
        assertEquals("", CoachOnboardingPrefill.displayName("", null))
        assertEquals("", CoachOnboardingPrefill.displayName("", "  "))
    }

    @Test
    fun usesTheAccountsOwnProfileName() {
        assertEquals("Ana Lopes", CoachOnboardingPrefill.displayName("", " Ana Lopes "))
    }

    @Test
    fun neverOverwritesWhatTheUserTyped() {
        assertEquals("Typed", CoachOnboardingPrefill.displayName("Typed", "Profile"))
    }

    @Test
    fun screenHasNoHardCodedPersonName() {
        val root = generateSequence(File("").absoluteFile) { it.parentFile }
            .first { File(it, "settings.gradle.kts").exists() }
        val src = File(root, "app/src/main/java/com/fitconnect/android/ui/onboarding/CoachOnboardingScreen.kt").readText()
        assertFalse(src.contains("Rivera"))
        assertTrue(src.contains("var displayName by remember { mutableStateOf(\"\") }"))
        assertTrue(src.contains("CoachOnboardingPrefill.displayName("))
    }
}
