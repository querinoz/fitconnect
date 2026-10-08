package com.fitconnect.android.athlete.ui.map

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import com.fitconnect.android.designui.components.EliteBottomSheet
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteStack
import com.fitconnect.android.designui.components.EliteSysLabel
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.geo.spots.Spot
import com.fitconnect.android.geo.spots.SpotAccess
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.ui.i18n.AthleteCopy
import com.fitconnect.android.geo.spots.SpotDifficulty
import com.fitconnect.android.geo.spots.SpotRisk

/**
 * Map selection sheet for Spots / Secret Spots.
 * Uses EliteBottomSheet tokens. Never shows exact coordinates unless Spot.exact is authorized.
 */
@Composable
fun SpotBottomSheet(
    spot: Spot,
    onDismiss: () -> Unit,
    onView: () -> Unit,
    onSave: () -> Unit,
    onTrainHere: () -> Unit,
) {
    EliteBottomSheet(
        title = spot.name,
        onDismiss = onDismiss,
    ) {
        EliteStack(
            spacing = EliteSpace.Sm,
            modifier = Modifier.testTag("spot_bottom_sheet"),
        ) {
            if (spot.secret) {
                EliteSysLabel(stringResource(R.string.athlete_spot_secret))
                Text(
                    stringResource(R.string.athlete_spot_approximate),
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Text(stringResource(R.string.athlete_spot_sport, AthleteCopy.sport(spot.sportKey)), style = MaterialTheme.typography.bodyMedium)
            Text(stringResource(R.string.athlete_spot_difficulty, stringResource(difficultyRes(spot.difficulty))), style = MaterialTheme.typography.bodyMedium)
            Text(
                stringResource(R.string.athlete_spot_risk, stringResource(riskRes(spot.risk)), (spot.riskConfidence * 100).toInt()),
                style = MaterialTheme.typography.bodyMedium,
            )
            Text(
                stringResource(R.string.athlete_spot_access, stringResource(accessRes(spot.access))),
                style = MaterialTheme.typography.bodyMedium,
            )
            spot.exact?.let {
                Text(stringResource(R.string.athlete_spot_exact, it.lat.toString(), it.lng.toString()), style = MaterialTheme.typography.labelSmall)
            } ?: Text(
                stringResource(R.string.athlete_spot_privacy_radius, spot.blurRadiusMeters.toInt()),
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
            ) {
                EliteButton(
                    label = stringResource(R.string.athlete_spot_view),
                    onClick = onView,
                    variant = EliteButtonVariant.Secondary,
                    modifier = Modifier
                        .weight(1f)
                        .testTag("spot_view"),
                )
                EliteButton(
                    label = stringResource(R.string.athlete_spot_save),
                    onClick = onSave,
                    variant = EliteButtonVariant.Secondary,
                    modifier = Modifier
                        .weight(1f)
                        .testTag("spot_save"),
                )
            }
            EliteButton(
                label = stringResource(R.string.athlete_spot_train_here),
                onClick = onTrainHere,
                variant = EliteButtonVariant.Primary,
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("spot_train_here"),
            )
        }
    }
}

private fun accessRes(access: SpotAccess): Int = when (access) {
    SpotAccess.PUBLIC -> R.string.athlete_spot_access_public
    SpotAccess.PRIVATE -> R.string.athlete_spot_access_private
    SpotAccess.PERMISSION_REQUIRED -> R.string.athlete_spot_access_permission
    SpotAccess.UNKNOWN -> R.string.athlete_spot_access_unknown
    SpotAccess.RESTRICTED -> R.string.athlete_spot_access_restricted
}

private fun riskRes(risk: SpotRisk): Int = when (risk) {
    SpotRisk.LOW -> R.string.athlete_spot_risk_low
    SpotRisk.MODERATE -> R.string.athlete_spot_risk_moderate
    SpotRisk.HIGH -> R.string.athlete_spot_risk_high
    SpotRisk.VERY_HIGH -> R.string.athlete_spot_risk_very_high
    SpotRisk.EXTREME -> R.string.athlete_spot_risk_extreme
}

private fun difficultyRes(difficulty: SpotDifficulty): Int = when (difficulty) {
    SpotDifficulty.BEGINNER -> R.string.athlete_spot_diff_beginner
    SpotDifficulty.EASY -> R.string.athlete_spot_diff_easy
    SpotDifficulty.INTERMEDIATE -> R.string.athlete_spot_diff_intermediate
    SpotDifficulty.ADVANCED -> R.string.athlete_spot_diff_advanced
    SpotDifficulty.EXPERT -> R.string.athlete_spot_diff_expert
}
