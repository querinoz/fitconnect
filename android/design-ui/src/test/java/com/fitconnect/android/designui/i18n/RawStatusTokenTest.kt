package com.fitconnect.android.designui.i18n

import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/**
 * Internal status codes are for logs and tests, never for people: no user-visible string resource
 * (any module, any locale) may contain them verbatim.
 */
class RawStatusTokenTest {
    private val tokens = listOf("PENDING_HUMAN", "HUMAN_PENDING", "NOT_CONNECTED", "BLOCKED_EXTERNAL", "LOCAL_DEMO", "INSUFFICIENT_DATA")

    @Test
    fun noRawStatusCodesInStringResources() {
        val root = generateSequence(File("").absoluteFile) { it.parentFile }
            .first { File(it, "settings.gradle.kts").exists() }
        val files = root.listFiles().orEmpty()
            .flatMap { mod -> File(mod, "src/main/res").listFiles { d -> d.name.startsWith("values") }.orEmpty().toList() }
            .flatMap { dir -> dir.listFiles { f -> f.name.startsWith("strings") && f.name.endsWith(".xml") }.orEmpty().toList() }
        assertTrue(files.size >= 8)
        val hits = files.flatMap { f ->
            f.readLines().withIndex()
                .filter { (_, line) -> line.contains("<string") || line.contains("<item") }
                .filter { (_, line) -> tokens.any { line.substringAfter('>').contains(it) } }
                .map { (i, line) -> "${f.parentFile.parentFile.parentFile.parentFile.parentFile.name}/${f.parentFile.name}/${f.name}:${i + 1} ${line.trim()}" }
        }
        assertTrue("raw status codes in user-visible strings:\n" + hits.joinToString("\n"), hits.isEmpty())
    }
}
