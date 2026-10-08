package com.fitconnect.android.foundation.auth

import com.fitconnect.android.foundation.authz.UserRole
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.foundation.common.Logger
import com.fitconnect.android.foundation.offline.InMemorySyncQueue
import com.fitconnect.android.foundation.offline.SyncWork
import com.fitconnect.android.foundation.security.AccountIsolationController
import com.fitconnect.android.foundation.session.SecureSessionStore
import com.fitconnect.android.foundation.storage.KeyValueStore
import com.fitconnect.android.foundation.support.InMemorySecureStore
import androidx.datastore.preferences.core.Preferences
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LocalAuthRepositoryTest {
    private val logger: Logger = object : Logger {
        override fun d(tag: String, message: String) = Unit
        override fun i(tag: String, message: String) = Unit
        override fun w(tag: String, message: String, throwable: Throwable?) = Unit
        override fun e(tag: String, message: String, throwable: Throwable?) = Unit
    }

    private class MemKv : KeyValueStore {
        private val map = mutableMapOf<Preferences.Key<String>, String>()
        override fun observe(key: Preferences.Key<String>): Flow<String?> =
            MutableStateFlow(map[key])
        override suspend fun get(key: Preferences.Key<String>): String? = map[key]
        override suspend fun set(key: Preferences.Key<String>, value: String): AppResult<Unit> {
            map[key] = value
            return AppResult.Ok(Unit)
        }
        override suspend fun remove(key: Preferences.Key<String>): AppResult<Unit> {
            map.remove(key)
            return AppResult.Ok(Unit)
        }
    }

    @Test
    fun emailSignInPersistsSessionAndRefreshRotates() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true)

        val user = auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = "a@b.com", password = "password1"),
        )
        assertTrue(user is AppResult.Ok)
        assertEquals(UserRole.ATHLETE, (user as AppResult.Ok).value.role)
        assertTrue(session.isLoggedIn())

        val before = session.accessToken()
        val refreshed = auth.refresh()
        assertTrue(refreshed is AppResult.Ok)
        assertTrue(session.accessToken() != before)
    }

    @Test
    fun signedInDemoIdentitySurvivesRestore() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val kv = MemKv()
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true, keyValueStore = kv)
        auth.signIn(AuthProviderKind.EMAIL_PASSWORD, AuthCredentials(email = "tomas@fitconnect.demo", password = "password1"))
        assertTrue(auth.restoreSession() is AppResult.Ok)
        val email = (auth.currentUser() as AppResult.Ok).value.email
        assertEquals("tomas@fitconnect.demo", email)
        assertEquals(DemoPersona.TOMAS.displayName, DemoPersona.displayNameFor(email))
    }

    @Test
    fun legacySessionWithoutStoredEmailAsksForSignInInsteadOfPlaceholderName() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val kv = MemKv()
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true, keyValueStore = kv)
        auth.signIn(AuthProviderKind.EMAIL_PASSWORD, AuthCredentials(email = "tomas@fitconnect.demo", password = "password1"))
        val uid = session.snapshot().userId!!
        kv.remove(com.fitconnect.android.foundation.storage.PreferenceKeys.localDemoEmail(uid)) // pre-a8b1ee92 session
        assertTrue(auth.restoreSession() is AppResult.Err)
        assertFalse(session.isLoggedIn())
    }

    @Test
    fun guestAndAnonymousModes() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true)

        auth.continueAsGuest()
        assertEquals(UserRole.GUEST, session.role())

        val anon = auth.signInAnonymously()
        assertTrue(anon is AppResult.Ok)
        assertEquals(UserRole.ANONYMOUS, session.role())
        assertTrue(session.isLoggedIn())
    }

    @Test
    fun adminCannotBeGrantedFromEmail() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true)
        val user = auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = "admin@fitconnect.app", password = "password1"),
        ) as AppResult.Ok
        assertEquals(UserRole.ATHLETE, user.value.role)
        assertEquals(setOf(UserRole.ATHLETE), session.capabilities())
    }

    @Test
    fun coachEmailNeverElevatesToCoach() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true)
        val user = auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = "coach@fitconnect.app", password = "password1"),
        ) as AppResult.Ok
        assertEquals(UserRole.ATHLETE, user.value.role)
        assertEquals(setOf(UserRole.ATHLETE), session.capabilities())
        assertEquals(UserRole.ATHLETE, session.activeMode())
    }

    @Test
    fun tomasSeedGetsCoachOnlyFromPersonaTable() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true)
        val user = auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = DemoPersona.TOMAS.email, password = DemoPersona.DEMO_PASSWORD),
        ) as AppResult.Ok
        // Signs in as an Athlete; Coach is an entitlement switched to from Profile.
        assertEquals(UserRole.ATHLETE, user.value.role)
        assertEquals(UserRole.ATHLETE, session.activeMode())
        assertEquals(setOf(UserRole.ATHLETE, UserRole.COACH), session.capabilities())
    }

    @Test
    fun logoutClearsSession() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true)
        auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = "a@b.com", password = "password1"),
        )
        assertTrue(session.isLoggedIn())
        auth.logout()
        assertFalse(session.isLoggedIn())
    }

    @Test
    fun restoreSessionAfterSignIn() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true)
        val signedIn = auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = "a@b.com", password = "password1"),
        ) as AppResult.Ok
        val restored = auth.restoreSession()
        assertTrue(restored is AppResult.Ok)
        assertEquals(signedIn.value.id, (restored as AppResult.Ok).value.userId)
        assertEquals(signedIn.value.role, restored.value.role)
    }

    @Test
    fun defaultAllowLocalAuthIsFailClosed() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger) // default allowLocalAuth=false
        val user = auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = "a@b.com", password = "password1"),
        )
        assertTrue(user is AppResult.Err)
        assertFalse(session.isLoggedIn())
    }

    @Test
    fun emailSignInMintsUuidId_notEmail() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true)
        val user = auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = "athlete@fitconnect.demo", password = "password1"),
        ) as AppResult.Ok
        assertFalse(user.value.id.contains("@"))
        assertTrue(user.value.id.length >= 32)
        assertEquals("athlete@fitconnect.demo", user.value.email)
    }

    @Test
    fun allowLocalAuthFalseRejectsEmailPassword() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = false)
        val user = auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = "a@b.com", password = "password1"),
        )
        assertTrue(user is AppResult.Err)
        assertFalse(session.isLoggedIn())
    }

    @Test
    fun tomasSubstringEmailDoesNotElevateToCoach() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true)
        val user = auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = "tomas.coach@example.com", password = "password1"),
        ) as AppResult.Ok
        assertEquals(UserRole.ATHLETE, user.value.role)
        assertFalse(session.capabilities().contains(UserRole.COACH))
    }

    @Test
    fun logoutClearsOfflineQueue() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val queue = InMemorySyncQueue()
        queue.enqueue(
            SyncWork(
                id = "m1",
                type = "athlete.task.toggle",
                payloadJson = "{}",
                createdAtEpochMs = 1L,
            ),
        )
        assertEquals(1, queue.size())
        val isolation = AccountIsolationController(session, queue, MemKv(), logger)
        val auth = LocalAuthRepository(session, logger, isolation = isolation, allowLocalAuth = true)
        auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = "a@b.com", password = "password1"),
        )
        auth.logout()
        assertEquals(0, queue.size())
        assertFalse(session.isLoggedIn())
    }

    @Test
    fun releaseBuildRefusesLocalCredentialAuth() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = false)
        val user = auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = "a@b.com", password = "password1"),
        )
        assertTrue(user is AppResult.Err)
        assertFalse(session.isLoggedIn())
    }

    @Test
    fun googleAndAppleAreNotFakedLocally() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true)
        val google = auth.signIn(AuthProviderKind.GOOGLE, AuthCredentials(idToken = "token"))
        assertTrue(google is AppResult.Err)
        assertEquals(
            com.fitconnect.android.foundation.common.AppError.AuthKind.PROVIDER_UNAVAILABLE,
            ((google as AppResult.Err).error as com.fitconnect.android.foundation.common.AppError.Auth).kind,
        )
        assertFalse(session.isLoggedIn())
    }

    @Test
    fun localDemoRefusesAccountDeletion() = runBlocking {
        val session = SecureSessionStore(InMemorySecureStore())
        val auth = LocalAuthRepository(session, logger, allowLocalAuth = true)
        auth.signIn(
            AuthProviderKind.EMAIL_PASSWORD,
            AuthCredentials(email = "a@b.com", password = "password1"),
        )
        val deleted = auth.deleteAccount()
        assertEquals(
            com.fitconnect.android.foundation.common.AppError.AuthKind.FORBIDDEN,
            ((deleted as AppResult.Err).error as com.fitconnect.android.foundation.common.AppError.Auth).kind,
        )
        assertTrue(session.isLoggedIn())
    }
}
