package com.fitconnect.android.athlete.ui.home

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.designui.components.HexStatus
import com.fitconnect.android.designui.neumorphic.EosPremiumCard
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.foundation.a11y.Accessibility
import com.fitconnect.android.sports.intelligence.HonestMetric
import com.fitconnect.android.sports.intelligence.HonestyStatus
import com.fitconnect.android.sports.intelligence.TodaySessionRecommendation
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.ui.i18n.AthleteCopy

/**
 * TODAY sport-intelligence session card — sport, type, intent, honest readiness, duration, START.
 * Does not invent biometric values; readiness shows honesty label when not AVAILABLE.
 */
/** What the session card shows for readiness: a measured score, a demo score (labelled), or an honesty status. */
internal data class SessionReadinessView(val score: Int?, val isDemo: Boolean, val status: HonestyStatus)

/**
 * The Hoje rings show a LOCAL_DEMO readiness (labelled DEMO); the session card used to call the same
 * value "unavailable" on the same screen. Measured values win; a demo score is shown as demo; else status.
 */
internal fun sessionReadinessView(metric: HonestMetric<Int>, demoScore: Int?): SessionReadinessView = when {
    metric.status == HonestyStatus.AVAILABLE && metric.value != null -> SessionReadinessView(metric.value, false, metric.status)
    demoScore != null -> SessionReadinessView(demoScore.coerceIn(0, 100), true, metric.status)
    else -> SessionReadinessView(null, false, metric.status)
}

@Composable
fun TodaySportSessionCard(
    recommendation: TodaySessionRecommendation,
    onStart: () -> Unit,
    modifier: Modifier = Modifier,
    /** LOCAL_DEMO readiness already shown (labelled DEMO) elsewhere on the screen. */
    demoReadiness: Int? = null,
) {
    val view = sessionReadinessView(recommendation.honesty.readiness, demoReadiness)
    // Labels are rendered from stable ids (sport id, session type, honesty status), not engine English.
    val profileName = AthleteCopy.sport(recommendation.sportId.value)
    val sessionTypeLabel = AthleteCopy.sessionType(recommendation.sessionType)
    val intentLabel = AthleteCopy.sessionIntent(recommendation.sessionType, view.score)
    val readinessText = when {
        view.score != null && view.isDemo -> stringResource(R.string.athlete_home_readiness_demo, view.score)
        view.score != null -> stringResource(R.string.athlete_home_readiness_value, view.score.toString())
        else -> stringResource(R.string.athlete_home_readiness_value, AthleteCopy.honesty(view.status))
    }
    val minutesLabel = stringResource(R.string.athlete_home_minutes, recommendation.estimatedDurationMin)
    val reasonLabel = stringResource(R.string.athlete_home_session_reason, profileName, sessionTypeLabel)
    val startA11y = stringResource(R.string.athlete_home_start_a11y, profileName)
    val a11y = buildString {
        append(profileName)
        append(" · ")
        append(sessionTypeLabel)
        append(" · ")
        append(intentLabel)
        append(" · ")
        append(readinessText)
        append(" · ")
        append(minutesLabel)
    }

    EosPremiumCard(
        modifier = modifier
            .fillMaxWidth()
            .testTag("today_sport_session_card")
            .semantics { contentDescription = a11y },
    ) {
        Column(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
        ) {
            EliteSysLabel(stringResource(R.string.athlete_home_sport_session))
            Text(
                text = profileName,
                style = MaterialTheme.typography.titleLarge,
            )
            Text(
                text = sessionTypeLabel,
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.primary,
            )
            Text(
                text = intentLabel,
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Row(horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm)) {
                HexStatus(readinessText.uppercase())
                HexStatus(stringResource(R.string.athlete_home_minutes_upper, recommendation.estimatedDurationMin))
            }
            Text(
                text = reasonLabel,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            EliteButton(
                label = stringResource(R.string.athlete_home_start),
                onClick = onStart,
                variant = EliteButtonVariant.Primary,
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = Accessibility.PREFERRED_TOUCH_TARGET_DP.dp)
                    .testTag("today_sport_session_start"),
                contentDescription = startA11y,
            )
        }
    }
}
