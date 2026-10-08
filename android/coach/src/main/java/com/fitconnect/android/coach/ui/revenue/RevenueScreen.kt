package com.fitconnect.android.coach.ui.revenue

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import com.fitconnect.android.coach.domain.RevenueSnapshot
import com.fitconnect.android.coach.payments.StripeConnectStatus
import com.fitconnect.android.coach.ui.LocalCoachContainer
import com.fitconnect.android.coach.ui.components.CoachLoad
import com.fitconnect.android.coach.ui.components.CoachScreenScaffold
import com.fitconnect.android.designui.components.EliteMetricCard
import com.fitconnect.android.designui.components.EliteZenithHeader
import com.fitconnect.android.designui.components.HexBadge
import com.fitconnect.android.designui.components.HexBadgeTone
import com.fitconnect.android.designui.components.HexStatus
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.common.AppResult
import kotlinx.coroutines.launch
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.coach.R

@Composable
fun RevenueScreen() {
    val container = LocalCoachContainer.current
    val scope = rememberCoroutineScope()
    var result by remember { mutableStateOf<AppResult<RevenueSnapshot>?>(null) }
    var connect by remember { mutableStateOf<StripeConnectStatus?>(null) }
    fun reload() {
        scope.launch {
            result = container.payments.revenue()
            connect = (container.connectStatus.status() as? AppResult.Ok)?.value
        }
    }
    LaunchedEffect(Unit) {
        container.platform.analytics.screen("coach_revenue")
        reload()
    }

    CoachLoad(result, ::reload) { revenue ->
        CoachScreenScaffold(
            title = stringResource(R.string.coach_revenue),
            subtitle = stringResource(R.string.coach_subscriptions_bookings_invoices_payouts_stripe_architecture),
            testTag = "coach_revenue",
            showTitle = false,
        ) {
            item {
                EosPremiumCard {
                    Column(verticalArrangement = Arrangement.spacedBy(EliteSpace.Md)) {
                        EliteZenithHeader(
                            sysLabel = stringResource(R.string.coach_revenue_command),
                            title = stringResource(R.string.coach_revenue),
                            subtitle = stringResource(R.string.coach_coach_revenue_stays_operationally_honest_stripe),
                            badge = {
                                HexBadge(
                                    text = revenue.subscriptions.coerceAtMost(99).toString().padStart(2, '0'),
                                    tone = HexBadgeTone.Success,
                                )
                            },
                        )
                        HexStatus(container.payments.rail().toString())
                        HexStatus(connectStatusLabel(connect))
                    }
                }
            }
            item {
                EliteMetricCard(label = stringResource(R.string.coach_this_week), value = "€${revenue.weekCents / 100}")
                EliteMetricCard(label = stringResource(R.string.coach_this_month), value = "€${revenue.monthCents / 100}")
                EliteMetricCard(label = stringResource(R.string.coach_pending_payout), value = "€${revenue.pendingPayoutCents / 100}")
            }
            item {
                EosPremiumCard {
                    Text(stringResource(R.string.coach_rev_subscriptions, revenue.subscriptions.toString()), style = MaterialTheme.typography.bodyLarge)
                    Text(stringResource(R.string.coach_rev_bookings_paid, revenue.bookingsPaid.toString()), style = MaterialTheme.typography.bodyLarge)
                    Text(stringResource(R.string.coach_rev_invoices_open, revenue.invoicesOpen.toString()), style = MaterialTheme.typography.bodyLarge)
                    Text(stringResource(R.string.coach_rev_transfers, revenue.transfersPending.toString()), style = MaterialTheme.typography.bodyLarge)
                    Text(stringResource(R.string.coach_rev_payout, revenue.payoutStatus), style = MaterialTheme.typography.bodyMedium)
                    Text(
                        stringResource(R.string.coach_rev_rail, container.payments.rail().toString()),
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Text(
                        stringResource(R.string.coach_rev_connect, connectStatusLabel(connect)),
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}

internal fun connectStatusLabel(status: StripeConnectStatus?): String {
    if (status == null) return "CONNECT · UNAVAILABLE"
    if (!status.configured || !status.live) return "CONNECT · NOT_CONFIGURED"
    if (status.payoutsReady) return "CONNECT · PAYOUTS_READY"
    if (status.onboardingComplete) return "CONNECT · ONBOARDING_COMPLETE"
    return "CONNECT · PENDING"
}
