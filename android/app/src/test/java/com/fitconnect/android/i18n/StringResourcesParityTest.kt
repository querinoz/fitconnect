package com.fitconnect.android.i18n

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/**
 * pt-PT is the default Android locale (values/), English is secondary (values-en/).
 * Fails when a key exists in one locale and not the other, or when the default
 * folder drifts back to English copy.
 */
class StringResourcesParityTest {
    private val androidRoot: File = generateSequence(File("").absoluteFile) { it.parentFile }
        .first { File(it, "settings.gradle.kts").exists() }

    private fun keys(module: String, folder: String): Map<String, String> {
        val file = File(androidRoot, "$module/src/main/res/$folder/strings.xml")
        assertTrue("missing ${file.path}", file.exists())
        val re = Regex("""<string name="([^"]+)"[^>]*>(.*?)</string>""", RegexOption.DOT_MATCHES_ALL)
        return re.findAll(file.readText()).associate { it.groupValues[1] to it.groupValues[2] }
    }

    @Test
    fun appDefaultAndEnglishShareKeys() {
        assertEquals(keys("app", "values").keys, keys("app", "values-en").keys)
    }

    @Test
    fun athleteDefaultAndEnglishShareKeys() {
        assertEquals(keys("athlete", "values").keys, keys("athlete", "values-en").keys)
    }

    @Test
    fun designUiDefaultAndEnglishShareKeys() {
        assertEquals(keys("design-ui", "values").keys, keys("design-ui", "values-en").keys)
    }

    @Test
    fun defaultLocaleIsEuropeanPortuguese() {
        val app = keys("app", "values")
        assertEquals("Começar", app["splash_get_started"])
        assertEquals("Continuar sem conta", app["nav_continue_anonymous"])
        assertEquals("O TEU TREINO. LIGADO.", app["splash_tagline_line1"])
        assertEquals("Get Started", keys("app", "values-en")["splash_get_started"])
        val athlete = keys("athlete", "values")
        assertEquals("Mapa", athlete["athlete_dest_map"])
        assertEquals("Perfil", athlete["athlete_dest_profile"])
        assertEquals("TREINAR", athlete["athlete_nav_train_fab"])
        assertEquals("Definições", athlete["athlete_settings_title"])
        assertEquals("Para ti", athlete["athlete_community_chip_for_you"])
        assertEquals("Terminar sessão", athlete["athlete_profile_sign_out"])
        val designUi = keys("design-ui", "values")
        assertEquals("Idioma da interface", designUi["eos_language_title"])
        assertEquals("Escuro", designUi["eos_appearance_dark"])
    }

    /**
     * Screens already moved to string resources must not regain hard-coded English UI copy.
     * Brand and product names are allowed.
     */
    @Test
    fun localizedScreensHaveNoHardCodedCopy() {
        val allowed = setOf("FitConnect", "Health Connect", "SYS.FEED")
        val files = listOf(
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/feed/FeedScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/community/CommunityScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/community/CreatePostSheet.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/settings/SettingsScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/profile/ProfileScreen.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/profile/ConnectionCenterCard.kt",
            "athlete/src/main/java/com/fitconnect/android/athlete/ui/menu/AthleteMaisMenu.kt",
            "design-ui/src/main/java/com/fitconnect/android/designui/components/EliteAppearance.kt",
            "design-ui/src/main/java/com/fitconnect/android/designui/components/EliteLanguage.kt",
            "design-ui/src/main/java/com/fitconnect/android/designui/identity/ActiveExperienceSwitcher.kt",
        )
        val copy = Regex(
            """(?:Text\(\s*|(?:text|label|title|subtitle|actionLabel|sysLabel|contentDescription) = |EliteSysLabel\()"([A-Za-z][^"$]*)"""",
        )
        val offenders = files.flatMap { path ->
            val file = File(androidRoot, path)
            assertTrue("missing $path", file.exists())
            copy.findAll(file.readText())
                .map { it.groupValues[1] }
                .filterNot { it in allowed }
                .map { "$path: \"$it\"" }
                .toList()
        }
        assertEquals(emptyList<String>(), offenders)
    }

    @Test
    fun singlePortugueseSource() {
        // values/ is the only pt-PT copy; a stale values-pt* folder would shadow it on pt devices.
        listOf("values-pt", "values-pt-rPT").forEach { folder ->
            assertFalse(
                "$folder must not exist; pt-PT lives in values/",
                File(androidRoot, "app/src/main/res/$folder").exists(),
            )
        }
    }

    @Test
    fun localeConfigListsPortugalAndEnglish() {
        val config = File(androidRoot, "app/src/main/res/xml/locales_config.xml").readText()
        assertTrue(config.contains("android:name=\"pt-PT\""))
        assertTrue(config.contains("android:name=\"en\""))
    }
}
