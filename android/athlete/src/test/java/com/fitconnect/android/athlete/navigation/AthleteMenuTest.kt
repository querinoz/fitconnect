package com.fitconnect.android.athlete.navigation

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class AthleteMenuTest {
    @Test
    fun everyDestinationIsInTheMenuOrExcludedWithAReason() {
        val inMenu = AthleteMenu.items.map { it.dest }.toSet()
        AthleteDest.entries.forEach { dest ->
            val excluded = AthleteMenu.NOT_IN_MENU.containsKey(dest)
            assertTrue("$dest is neither in the menu nor excluded", dest in inMenu || excluded)
            assertFalse("$dest is in the menu and also excluded", dest in inMenu && excluded)
        }
        AthleteMenu.NOT_IN_MENU.values.forEach { assertTrue(it.isNotBlank()) }
    }

    @Test
    fun idsAndDestinationsAreUnique() {
        val ids = AthleteMenu.items.map { it.id }
        assertEquals(ids.size, ids.toSet().size)
        val dests = AthleteMenu.items.map { it.dest }
        assertEquals(dests.size, dests.toSet().size)
    }

    @Test
    fun allFourDockDestinationsAndTrainAreListed() {
        val dests = AthleteMenu.items.map { it.dest }.toSet()
        assertTrue(dests.containsAll(AthleteDest.bottomTabs))
        assertTrue(AthleteDest.ACTIVITY in dests)
    }

    @Test
    fun groupsFollowWebOrder() {
        assertEquals(
            listOf("today", "nutrition", "training", "people", "account"),
            AthleteMenu.groups().map { it.first.id },
        )
    }

    @Test
    fun androidOnlyAndWebOnlyDoNotOverlapMenuIds() {
        val ids = AthleteMenu.items.map { it.id }.toSet()
        assertTrue(ids.containsAll(AthleteMenu.ANDROID_ONLY.keys))
        AthleteMenu.WEB_ONLY.keys.forEach { assertFalse("$it is web-only but in the menu", it in ids) }
    }

    @Test
    fun activeItemResolvesLegacyAliases() {
        assertEquals("dashboard", AthleteMenu.activeItem(AthleteDest.HOME.route)?.id)
        assertEquals("achievements", AthleteMenu.activeItem(AthleteDest.VAULT.route)?.id)
        assertEquals("map", AthleteMenu.activeItem(AthleteDest.MAP.route)?.id)
        assertNull(AthleteMenu.activeItem("athlete/training/abc"))
    }
}
