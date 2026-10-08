package com.fitconnect.android.coach.data

import com.fitconnect.android.foundation.authz.UserRole
import com.fitconnect.android.foundation.common.AppError
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.foundation.common.Logger
import com.fitconnect.android.foundation.flags.FeatureFlag
import com.fitconnect.android.foundation.flags.FeatureFlagStore
import com.fitconnect.android.foundation.network.ApiClient
import com.fitconnect.android.foundation.network.ConnectivityMonitor
import com.fitconnect.android.foundation.offline.DefaultOfflineCoordinator
import com.fitconnect.android.foundation.offline.InMemorySyncQueue
import com.fitconnect.android.foundation.session.AuthTokens
import com.fitconnect.android.foundation.session.SessionSnapshot
import com.fitconnect.android.foundation.session.SessionStore
import com.fitconnect.android.geo.di.DefaultGeoContainer
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The local coach fixture (profile name, documents, inbox) is LOCAL_DEMO data. A non-demo
 * session must get its own server data or an error, never the fixture.
 */
class CoachDemoDataGateTest {
    private val connectivity = object : ConnectivityMonitor {
        override val online: StateFlow<Boolean> = MutableStateFlow(true)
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
    private val fixture = LocalCoachRepository(connectivity, offline, geo.booking, geo.availability)

    private fun repo(isLocalDemo: Boolean, api: ApiClient) =
        HttpCoachRepository(api = { api }, sessionStore = GateSessionStore(isLocalDemo), localFallback = fixture)

    @Test
    fun nonDemoProfileComesFromTheServerNotTheFixture() = runBlocking {
        val fixtureName = (fixture.profile() as AppResult.Ok).value.displayName
        val api = GateApiClient(AppResult.Ok("""{"uid":"u1","displayName":"Ana Real"}"""))
        val profile = (repo(isLocalDemo = false, api = api).profile() as AppResult.Ok).value
        assertEquals("Ana Real", profile.displayName)
        assertNotEquals(fixtureName, profile.displayName)
        assertEquals(listOf("/api/v1/identity/profile"), api.paths)
    }

    @Test
    fun nonDemoProfileErrorIsNotReplacedByTheFixture() = runBlocking {
        val api = GateApiClient(AppResult.Err(AppError.Network(AppError.NetworkKind.UNKNOWN)))
        assertTrue(repo(isLocalDemo = false, api = api).profile() is AppResult.Err)
    }

    @Test
    fun onlyTheLocalDemoSessionSeesTheFixture() = runBlocking {
        val fixtureName = (fixture.profile() as AppResult.Ok).value.displayName
        val api = GateApiClient(AppResult.Err(AppError.Unexpected("must not be called")))
        val profile = (repo(isLocalDemo = true, api = api).profile() as AppResult.Ok).value
        assertEquals(fixtureName, profile.displayName)
        assertTrue(api.paths.isEmpty())
    }
}

private class GateApiClient(private val result: AppResult<String>) : ApiClient {
    val paths = mutableListOf<String>()

    override suspend fun get(path: String, headers: Map<String, String>): AppResult<String> {
        paths += path
        return result
    }

    override suspend fun post(path: String, body: String, headers: Map<String, String>, mediaType: String): AppResult<String> =
        AppResult.Err(AppError.Unexpected("unused"))

    override suspend fun put(path: String, body: String, headers: Map<String, String>, mediaType: String): AppResult<String> =
        AppResult.Err(AppError.Unexpected("unused"))

    override suspend fun delete(path: String, headers: Map<String, String>): AppResult<String> =
        AppResult.Err(AppError.Unexpected("unused"))

    override fun cancelAll() = Unit
}

private class GateSessionStore(isLocalDemo: Boolean) : SessionStore {
    private val snap = SessionSnapshot(
        userId = "u1",
        role = UserRole.COACH,
        tokens = null,
        isAnonymous = false,
        biometricUnlockEnabled = false,
        isLocalDemo = isLocalDemo,
    )

    override suspend fun snapshot(): SessionSnapshot = snap
    override suspend fun isLoggedIn(): Boolean = true
    override suspend fun role(): UserRole = snap.role
    override suspend fun activeMode(): UserRole = snap.activeMode
    override suspend fun capabilities(): Set<UserRole> = snap.capabilities
    override suspend fun accessToken(): String? = null
    override suspend fun refreshToken(): String? = null
    override suspend fun save(snapshot: SessionSnapshot): AppResult<Unit> = AppResult.Ok(Unit)
    override suspend fun updateTokens(tokens: AuthTokens): AppResult<Unit> = AppResult.Ok(Unit)
    override suspend fun setActiveMode(mode: UserRole): AppResult<SessionSnapshot> = AppResult.Ok(snap)
    override suspend fun clear(): AppResult<Unit> = AppResult.Ok(Unit)
}
