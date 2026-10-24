package com.fitconnect.android.coach.ui

import com.fitconnect.android.coach.domain.InboxKind
import com.fitconnect.android.foundation.realtime.ProductRealtimeLinkState
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Wire codes (enum names) stay English; the coach UI must show them through localized labels. */
class CoachCopyTest {
    private val androidRoot: File = generateSequence(File("").absoluteFile) { it.parentFile }
        .first { File(it, "settings.gradle.kts").exists() }

    private fun source(path: String) =
        File(androidRoot, "coach/src/main/java/com/fitconnect/android/coach/$path").readText()

    @Test
    fun everyInboxKindHasItsOwnLabel() {
        val ids = InboxKind.entries.map { CoachCopy.inboxKindRes(it) }
        assertEquals(InboxKind.entries.size, ids.toSet().size)
    }

    @Test
    fun everyRealtimeLinkStateHasItsOwnLabel() {
        val ids = ProductRealtimeLinkState.entries.map { CoachCopy.linkStateRes(it) }
        assertEquals(ProductRealtimeLinkState.entries.size, ids.toSet().size)
    }

    @Test
    fun screensDoNotRenderRawWireCodes() {
        val inbox = source("ui/inbox/InboxScreen.kt")
        assertFalse(inbox.contains("\"UNREAD\""))
        assertFalse(inbox.contains("\${item.kind}"))
        assertTrue(inbox.contains("CoachCopy.inboxKind(item.kind)"))
        val overview = source("ui/overview/OverviewScreen.kt")
        assertFalse(overview.contains("link.name"))
        assertTrue(overview.contains("CoachCopy.linkState(link)"))
        // Bar v2 (owner decision 28): Sessions is a localized bar item, no centre FAB.
        val scaffold = source("ui/CoachScaffold.kt")
        assertTrue(scaffold.contains("label = CoachCopy.destLabel(CoachDest.SESSIONS)"))
        assertTrue(scaffold.contains("ZenithBottomBar(items = barItems"))
        assertTrue(scaffold.contains("current == CoachDest.SESSIONS.route"))
        assertFalse(scaffold.contains("EosPremiumBottomNavigation("))
    }

    @Test
    fun portugueseLabelsAreTheDefault() {
        val pt = File(androidRoot, "coach/src/main/res/values/strings.xml").readText()
        listOf(
            "coach_inbox_kind_message\">MENSAGEM<",
            "coach_link_connected\">LIGADO<",
            "coach_train_fab\">TREINAR<",
            "coach_unread\">POR LER<",
            "coach_persona_a11y\">Abrir Persona<",
        ).forEach { assertTrue(it, pt.contains(it)) }
    }
}
