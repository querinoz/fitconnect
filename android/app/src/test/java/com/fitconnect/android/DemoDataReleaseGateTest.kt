package com.fitconnect.android

import java.io.File
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * LOCAL_DEMO fixtures (demo personas, the local coach profile, the named place catalog,
 * demo bookings) are reachable only when BuildConfig.ALLOW_LOCAL_AUTH is true, which only
 * the debug build type sets. Fails if release enables local auth or if the geo fixtures are
 * wired without that gate.
 */
class DemoDataReleaseGateTest {
    private val androidRoot: File = generateSequence(File("").absoluteFile) { it.parentFile }
        .first { File(it, "settings.gradle.kts").exists() }

    @Test
    fun releaseBuildNeverEnablesLocalDemoAuth() {
        val gradle = File(androidRoot, "app/build.gradle.kts").readText()
        val release = gradle.substringAfter("buildTypes {").substringAfter("release {")
            .substringBefore("\n        }")
        assertTrue(release.contains("buildConfigField(\"boolean\", \"ALLOW_LOCAL_AUTH\", \"false\")"))
        assertTrue(!release.contains("\"ALLOW_LOCAL_AUTH\", \"true\""))
    }

    @Test
    fun demoPlacesAndBookingsAreGatedOnDebugLocalAuth() {
        val app = File(androidRoot, "app/src/main/java/com/fitconnect/android/FitConnectApplication.kt").readText()
        assertTrue(app.contains("seedDemoPlaces = BuildConfig.DEBUG && BuildConfig.ALLOW_LOCAL_AUTH"))
        assertTrue(app.contains("seedDemoBookings = BuildConfig.DEBUG && BuildConfig.ALLOW_LOCAL_AUTH"))
        val geo = File(androidRoot, "geo/src/main/java/com/fitconnect/android/geo/di/GeoContainer.kt").readText()
        assertTrue(geo.contains("seedDemoPlaces: Boolean = false"))
    }

    @Test
    fun athleteMetricFallbacksAreGatedOnDebugLocalAuth() {
        val app = File(androidRoot, "app/src/main/java/com/fitconnect/android/FitConnectApplication.kt").readText()
        assertTrue(app.contains("AthleteContentResolver.allowLocalDemoContent =\n            BuildConfig.DEBUG && BuildConfig.ALLOW_LOCAL_AUTH"))
    }
@Test
    fun fakeNotificationGatewayIsTestOnly() {
        val main = File(androidRoot, "foundation/src/main/java/com/fitconnect/android/foundation/notifications/FakeNotificationGateway.kt")
        assertTrue(!main.exists())
    }
}