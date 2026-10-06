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
import org.junit.Assert.assertTrue
import org.junit.Test

class LocalCoachRepositoryTest {
    private val online = MutableStateFlow(true)
    private val connectivity = object : ConnectivityMonitor {
        override val online: StateFlow<Boolean> = this@LocalCoachRepositoryTest.online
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
    private val repo = LocalCoachRepository(connectivity, offline, geo.booking, geo.availability)

    @Test
    fun overviewDoesNotInventRecovery() = runBlocking {
        val overview = (repo.overview() as AppResult.Ok).value
        assertTrue(overview.recoveryAlerts.isEmpty())
        assertTrue(overview.athletesNeedingAttention.isEmpty())
        val roster = (repo.roster() as AppResult.Ok).value
        assertTrue(roster.all { it.readiness == null && it.recovery == null })
        val detail = (repo.athleteDetail(roster.first().id) as AppResult.Ok).value
        assertTrue(detail.hrvMs == null)
        assertTrue(detail.performanceTimeline.isEmpty())
    }

    @Test
    fun rosterDoesNotMarkAtRiskWithoutMeasurement() = runBlocking {
        val all = (repo.roster() as AppResult.Ok).value
        assertTrue(all.none { it.status == AthleteStatus.AT_RISK })
        val atRisk = (repo.roster(status = AthleteStatus.AT_RISK) as AppResult.Ok).value
        assertTrue(atRisk.isEmpty())
    }

    @Test
    fun cloneAndPublishProgram() = runBlocking {
        val programs = (repo.programs() as AppResult.Ok).value
        val source = programs.first()
        val clone = (repo.cloneProgram(source.id) as AppResult.Ok).value
        assertEquals(ProgramPublishState.DRAFT, clone.state)
        repo.publishProgram(clone.id)
        val published = (repo.program(clone.id) as AppResult.Ok).value
        assertEquals(ProgramPublishState.PUBLISHED, published.state)
    }

    @Test
    fun offlineBookingApproveQueuesSync() = runBlocking {
        online.value = false
        val before = offline.pendingCount()
        val booking = (repo.bookings() as AppResult.Ok).value.first { it.status == BookingStatus.PENDING }
        repo.approveBooking(booking.id)
        assertEquals(before + 1, offline.pendingCount())
    }
}
