package com.fitconnect.android.wear

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Wear copy parity: pt-PT and es must translate the same English strings, and every
 * field must be covered. Proper names (FITCONNECT, ASCEND, LOCAL_DEMO, Health Services)
 * are allowed to stay identical.
 */
class WearCopyParityTest {
    private val allowedIdentical = setOf("ascend", "healthServices")

    private fun stringsOf(copy: WearStrings): Map<String, String> = mapOf(
        "readiness" to copy.readiness,
        "heartRate" to copy.heartRate,
        "unavailable" to copy.unavailable,
        "healthServicesRequired" to copy.healthServicesRequired,
        "hrDash" to copy.hrDash,
        "hrUnavailable" to copy.hrUnavailable,
        "hr" to copy.hr,
        "ascend" to copy.ascend,
        "sleep" to copy.sleep,
        "dataSourceRequired" to copy.dataSourceRequired,
        "noHealthServicesSleep" to copy.noHealthServicesSleep,
        "recovery" to copy.recovery,
        "noSource" to copy.noSource,
        "performanceIntelligence" to copy.performanceIntelligence,
        "steps" to copy.steps,
        "notFabricatedCount" to copy.notFabricatedCount,
        "settings" to copy.settings,
        "start" to copy.start,
        "more" to copy.more,
        "countdown" to copy.countdown,
        "elapsed" to copy.elapsed,
        "resume" to copy.resume,
        "cancel" to copy.cancel,
        "pause" to copy.pause,
        "paused" to copy.paused,
        "active" to copy.active,
        "finish" to copy.finish,
        "done" to copy.done,
        "complete" to copy.complete,
        "linkUnverified" to copy.linkUnverified,
        "openApp" to copy.openApp,
        "blocked" to copy.blocked,
        "ownership" to copy.ownership,
        "sessionNoHr" to copy.sessionNoHr,
        "session" to copy.session,
        "noSourceAwaitPhone" to copy.noSourceAwaitPhone,
        "syncedPhone" to copy.syncedPhone,
        "healthServices" to copy.healthServices,
        "healthServicesPending" to copy.healthServicesPending,
        "demoTestOnly" to copy.demoTestOnly,
        "a11yReadinessUnavailable" to copy.a11yReadinessUnavailable,
        "a11yReadinessHsPending" to copy.a11yReadinessHsPending,
        "rest" to copy.rest,
        "warning" to copy.warning,
        "fightMode" to copy.fightMode,
        "martialArts" to copy.martialArts,
        "phoneLinked" to copy.phoneLinked,
        "offlineLastGlance" to copy.offlineLastGlance,
        "imuNotForce" to copy.imuNotForce,
        "syncing" to copy.syncing,
        "notConnected" to copy.notConnected,
        "linkError" to copy.linkError,
        "linkUnknown" to copy.linkUnknown,
        "permissionRequired" to copy.permissionRequired,
        "unsupported" to copy.unsupported,
        "failed" to copy.failed,
        "needsUpdate" to copy.needsUpdate,
        "idle" to copy.idle,
        "complBlock" to copy.complBlock,
        "complLive" to copy.complLive,
        "complHold" to copy.complHold,
        "complSession" to copy.complSession,
        "complReadiness" to copy.complReadiness,
        "a11yBlocked" to copy.a11yBlocked,
        "a11ySessionActive" to copy.a11ySessionActive,
        "a11ySessionPaused" to copy.a11ySessionPaused,
        "hrWithZone" to copy.hrWithZone(142, "3"),
        "zone" to copy.zone("3"),
        "queued" to copy.queued(2),
        "streak" to copy.streak(4),
        "a11yReadinessPhone" to copy.a11yReadinessPhone(70),
        "a11yReadinessHs" to copy.a11yReadinessHs(70),
        "a11yReadinessDemo" to copy.a11yReadinessDemo(70),
        "round" to copy.round(2),
        "next" to copy.next("warm up"),
    )

    @Test
    fun ptAndEsCoverEveryEnglishStringAndDiffer() {
        val en = stringsOf(WearCopy.EN)
        val pt = stringsOf(WearCopy.PT)
        val es = stringsOf(WearCopy.ES)
        assertEquals(en.keys, pt.keys)
        assertEquals(en.keys, es.keys)
        assertTrue("expected the full Wear copy table, got ${en.size}", en.size >= 70)
        for (key in en.keys) {
            assertTrue(key, en.getValue(key).isNotBlank())
            if (key in allowedIdentical) continue
            assertNotEquals("pt identical to en: $key", en.getValue(key), pt.getValue(key))
            assertNotEquals("es identical to en: $key", en.getValue(key), es.getValue(key))
        }
    }

    @Test
    fun missingDataIsNeverAFabricatedValue() {
        assertEquals("SEM DADOS", WearCopy.PT.dataSourceRequired)
        assertEquals("SIN DATOS", WearCopy.ES.dataSourceRequired)
        assertTrue(WearCopy.PT.sessionNoHr.contains("SEM FC"))
        assertTrue(WearCopy.EN.sessionNoHr.contains("NO HR"))
    }

    @Test
    fun localeSelectionFollowsLanguage() {
        assertEquals(WearCopy.PT, WearCopy.forLanguage("pt"))
        assertEquals(WearCopy.PT, WearCopy.forLanguage("pt-PT"))
        assertEquals(WearCopy.ES, WearCopy.forLanguage("es"))
        assertEquals(WearCopy.EN, WearCopy.forLanguage("en"))
        assertEquals(WearCopy.EN, WearCopy.forLanguage(null))
    }

    @Test
    fun fightModeAndReadinessStayHonest() {
        assertEquals("DESCANSO", CombatWearClock.headline("rest", 1, WearCopy.PT))
        assertEquals("ASSALTO 2", CombatWearClock.headline("work", 2, WearCopy.PT))
        assertEquals("REST", CombatWearClock.headline("rest", 1))
        val footnote = CombatWearClock.footnote(false, null, WearCopy.PT)
        assertTrue(footnote.contains("artes marciais"))
        assertTrue(footnote.contains("não mede"))
        val presentation = ReadinessSource.Unavailable.toPresentation(WearCopy.PT)
        assertEquals("SEM FONTE · A AGUARDAR O TELEMÓVEL", presentation.footnote)
        assertEquals("—", presentation.value)
    }

    @Test
    fun complicationValuesFitShortText() {
        for (copy in listOf(WearCopy.EN, WearCopy.PT, WearCopy.ES)) {
            for (value in listOf(copy.complBlock, copy.complLive, copy.complHold)) {
                assertTrue(value, value.length <= 7)
            }
        }
    }
}
