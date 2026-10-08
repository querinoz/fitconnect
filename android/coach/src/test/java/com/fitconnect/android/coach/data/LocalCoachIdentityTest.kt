package com.fitconnect.android.coach.data

import com.fitconnect.android.coach.domain.AthleteStatus
import com.fitconnect.android.coach.domain.BookingStatus
import com.fitconnect.android.coach.domain.ProgramPublishState
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.foundation.common.Logger
import com.fitconnect.android.foundation.flags.FeatureFlag
import com.fitconnect.android.foundation.flags.FeatureFlagStore
import com.fitconnect.android.foundation.network.ConnectivityMonitor
import com.fitconnect.android.foundation.offline.DefaultOfflineCoordinator
import com.fitconnect.android.foundation.offline.InMemorySyncQueue
import com.fitconnect.android.geo.di.DefaultGeoContainer
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import java.io.File
import org.junit.Test

class LocalCoachIdentityTest {
    private val online = MutableStateFlow(true)
    private val connectivity = object : ConnectivityMonitor {
        override val online: StateFlow<Boolean> = this@LocalCoachIdentityTest.online
        override fun start() = Unit
    }
    private val logger = object : Logger {
        override fun d(tag: String, message: String) = Unit
        override fun i(tag: String, message: String) = Unit
        override fun w(tag: String, message: String, throwable: Throwable?) = Unit
        override fun e(tag: String, message: String, throwable: Throwable?) = Unit
    }
    private val flags = object : FeatureFlagStore {
        override fun isEnabled(flag: FeatureFlag): Boolean = flag.defaultEnabled
        override fun observe(flag: FeatureFlag): Flow<Boolean> = flowOf(flag.defaultEnabled)
        override suspend fun setLocal(flag: FeatureFlag, enabled: Boolean) = Unit
        override suspend fun applyRemote(overrides: Map<String, Boolean>) = Unit
    }
    private val offline = DefaultOfflineCoordinator(
        queue = InMemorySyncQueue(),
        connectivity = connectivity,
        featureFlags = flags,
        logger = logger,
    )
    private val geo = DefaultGeoContainer()
    private var signedIn: String? = null
    private val repo = LocalCoachRepository(
        connectivity, offline, geo.booking, geo.availability,
        identityName = { signedIn },
    )

    /** Regression: the local coach profile was hardcoded to "Tomás Rivera" for every account. */
    @Test
    fun profileNeverUsesTheOldFixtureName() = runBlocking {
        val neutral = (repo.profile() as AppResult.Ok).value
        assertEquals(LOCAL_COACH_FALLBACK_NAME, neutral.displayName)
        val androidRoot = generateSequence(File("").absoluteFile) { it.parentFile }
            .first { File(it, "settings.gradle.kts").exists() }
        val src = File(androidRoot, "coach/src/main/java/com/fitconnect/android/coach/data/CoachRepository.kt").readText()
        assertFalse(src.contains("Tomás Rivera"))
        assertFalse(src.contains("Coach Tomás"))
    }

    /** Regression: after switching account the previous identity stayed on the profile/header. */
    @Test
    fun accountSwitchUpdatesProfileAndGreeting() = runBlocking {
        signedIn = "Tomás"
        assertEquals("Tomás", (repo.profile() as AppResult.Ok).value.displayName)
        assertTrue((repo.overview() as AppResult.Ok).value.greeting.endsWith(", Tomás"))
        signedIn = "Eduardo"
        assertEquals("Eduardo", (repo.profile() as AppResult.Ok).value.displayName)
        val greeting = (repo.overview() as AppResult.Ok).value.greeting
        assertTrue(greeting.endsWith(", Eduardo"))
        assertFalse(greeting.contains("Tomás"))
    }
}
