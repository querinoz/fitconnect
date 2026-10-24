package com.fitconnect.android

import java.io.File
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Production composables must not ship clickable controls with an empty handler
 * (`onClick = {}`): a status is a non-clickable tag, an action has a real handler.
 * The design-system catalog (developer showcase) is the only allowed exception.
 */
class NoDeadClickHandlersTest {
    private val androidRoot: File = generateSequence(File("").absoluteFile) { it.parentFile }
        .first { File(it, "settings.gradle.kts").exists() }

    @Test
    fun noEmptyOnClickInMainSources() {
        val offenders = androidRoot.walkTopDown()
            .filter { it.isFile && it.extension == "kt" }
            .filter { it.path.replace('\\', '/').contains("/src/main/") }
            .filter { !it.path.replace('\\', '/').contains("/build/") }
            .filter { it.name != "DesignSystemCatalog.kt" }
            .flatMap { f ->
                f.readLines().mapIndexedNotNull { i, line ->
                    if (Regex("""onClick\s*=\s*\{\s*\}""").containsMatchIn(line)) "${f.name}:${i + 1}" else null
                }
            }
            .toList()
        assertTrue("Empty onClick handlers: $offenders", offenders.isEmpty())
    }
}