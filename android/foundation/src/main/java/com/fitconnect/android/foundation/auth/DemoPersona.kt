package com.fitconnect.android.foundation.auth

import com.fitconnect.android.foundation.authz.UserRole

/**
 * Deterministic LOCAL_DEMO seed identities for local auth emails.
 *
 * Never shown as "login as Athlete / Coach" UI. Every persona signs in as an Athlete;
 * Coach is a demo entitlement granted only through [capabilities] in this table
 * (TOMÁS, EDUARDO) — never from email text. Password for all: password1
 */
enum class DemoPersona(
    val displayName: String,
    val email: String,
    val tagline: String,
    /** LOCAL_DEMO capabilities. ATHLETE always; COACH = demo coach entitlement. */
    val capabilities: Set<UserRole> = setOf(UserRole.ATHLETE),
) {
    INES(
        displayName = "Inês",
        email = "ines@fitconnect.demo",
        tagline = "Athlete · running focus",
    ),
    MARINA(
        displayName = "Marina",
        email = "marina@fitconnect.demo",
        tagline = "Multi-sport · run · cycle · swim",
    ),
    TOMAS(
        displayName = "Tomás",
        email = "tomas@fitconnect.demo",
        tagline = "Athlete + Coach entitlement · endurance",
        capabilities = setOf(UserRole.ATHLETE, UserRole.COACH),
    ),
    EDUARDO(
        displayName = "Eduardo",
        email = "eduardo@fitconnect.demo",
        tagline = "Athlete + Coach · unified identity",
        capabilities = setOf(UserRole.ATHLETE, UserRole.COACH),
    ),
    ADMIN(
        displayName = "Admin",
        email = "admin@fitconnect.demo",
        // Never elevate ADMIN (or Coach) from client demo — athlete shell only.
        tagline = "LOCAL_DEMO operator (athlete shell)",
    );

    companion object {
        const val DEMO_PASSWORD = "password1"
        const val MODE_LABEL = "LOCAL_DEMO"

        fun fromEmail(email: String): DemoPersona? =
            entries.firstOrNull { it.email.equals(email.trim(), ignoreCase = true) }

        /**
         * LOCAL_DEMO display name for the signed-in email: the persona name, else the email's
         * local part. Null when there is no email, so callers never fall back to another
         * account's fixture name.
         */
        fun displayNameFor(email: String?): String? {
            val e = email?.trim().orEmpty()
            if (e.isEmpty()) return null
            return fromEmail(e)?.displayName ?: e.substringBefore('@').takeIf { it.isNotBlank() }
        }
    }
}
