package com.fitconnect.android.foundation.auth

import com.fitconnect.android.foundation.authz.UserRole
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class DemoPersonaTest {
    @Test
    fun personasAreAthletesAndCoachOnlyComesFromTheTable() {
        assertEquals(setOf(UserRole.ATHLETE), DemoPersona.INES.capabilities)
        assertEquals(setOf(UserRole.ATHLETE), DemoPersona.MARINA.capabilities)
        assertEquals(setOf(UserRole.ATHLETE), DemoPersona.ADMIN.capabilities)
        assertEquals(setOf(UserRole.ATHLETE, UserRole.COACH), DemoPersona.TOMAS.capabilities)
        assertEquals(
            setOf(UserRole.ATHLETE, UserRole.COACH),
            DemoPersona.EDUARDO.capabilities,
        )
        assertEquals(DemoPersona.TOMAS, DemoPersona.fromEmail(DemoPersona.TOMAS.email))
        // Email text never maps to a persona (no "coach"/"tomas" substring elevation).
        assertNull(DemoPersona.fromEmail("coach@fitconnect.app"))
        assertNull(DemoPersona.fromEmail("tomas.coach@example.com"))
    }

    @Test
    fun displayNameComesFromTheSignedInEmailOnly() {
        assertEquals("Tomás", DemoPersona.displayNameFor("tomas@fitconnect.demo"))
        assertEquals("Inês", DemoPersona.displayNameFor(" INES@fitconnect.demo "))
        assertEquals("ana", DemoPersona.displayNameFor("ana@example.com"))
        assertNull(DemoPersona.displayNameFor(null))
        assertNull(DemoPersona.displayNameFor("  "))
    }
}
