package com.fitconnect.android.athlete.ui.community

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Checkbox
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import com.fitconnect.android.athlete.R
import com.fitconnect.android.community.distribution.DistributionPlatform
import com.fitconnect.android.community.domain.PostKind
import com.fitconnect.android.community.domain.ShareConsent
import com.fitconnect.android.designui.components.EliteBottomSheet
import com.fitconnect.android.designui.components.EliteButton
import com.fitconnect.android.designui.components.EliteButtonVariant
import com.fitconnect.android.designui.components.EliteChip
import com.fitconnect.android.designui.components.EliteFlowRow
import com.fitconnect.android.designui.components.EliteTextField
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.athlete.ui.i18n.AthleteCopy

/**
 * First-class CREATE sheet: post types + privacy consent + distribution targets.
 * Does not auto-enable sensitive fields.
 */
@Composable
fun CreatePostSheet(
    open: Boolean,
    onDismiss: () -> Unit,
    onPublish: (kind: PostKind, text: String, consent: ShareConsent, platforms: List<DistributionPlatform>) -> Unit,
) {
    if (!open) return
    var kind by remember { mutableStateOf(PostKind.TEXT) }
    var text by remember { mutableStateOf("") }
    var consent by remember { mutableStateOf(ShareConsent()) }
    var platforms by remember {
        mutableStateOf(setOf(DistributionPlatform.FITCONNECT))
    }

    EliteBottomSheet(
        title = stringResource(R.string.athlete_create_post_title),
        onDismiss = onDismiss,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .testTag("create_post_sheet"),
            verticalArrangement = Arrangement.spacedBy(EliteSpace.Sm),
        ) {
            Text(
                stringResource(R.string.athlete_create_post_intro),
                style = MaterialTheme.typography.bodySmall,
            )

            Text(stringResource(R.string.athlete_create_post_type), style = MaterialTheme.typography.labelMedium)
            EliteFlowRow {
                listOf(
                    PostKind.TEXT,
                    PostKind.TRAINING,
                    PostKind.ACHIEVEMENT,
                    PostKind.SPOT,
                    PostKind.MUSIC,
                    PostKind.PERFORMANCE,
                ).forEach { k ->
                    EliteChip(
                        label = AthleteCopy.postKind(k),
                        selected = kind == k,
                        contentDescription = stringResource(R.string.athlete_create_post_type_a11y, AthleteCopy.postKind(k)),
                        onClick = { kind = k },
                    )
                }
            }

            EliteTextField(
                value = text,
                onValueChange = { text = it },
                label = stringResource(R.string.athlete_create_post_text),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("create_post_text"),
            )

            Text(stringResource(R.string.athlete_create_post_privacy), style = MaterialTheme.typography.labelMedium)
            ConsentRow(stringResource(R.string.athlete_create_post_consent_training), consent.shareTraining) { consent = consent.copy(shareTraining = it) }
            ConsentRow(stringResource(R.string.athlete_create_post_consent_sport), consent.shareSport) { consent = consent.copy(shareSport = it) }
            ConsentRow(stringResource(R.string.athlete_create_post_consent_approx_location), consent.shareApproximateLocation) {
                consent = consent.copy(shareApproximateLocation = it)
            }
            ConsentRow(stringResource(R.string.athlete_create_post_consent_exact_location), consent.shareExactLocation) {
                consent = consent.copy(shareExactLocation = it)
            }
            ConsentRow(stringResource(R.string.athlete_create_post_consent_music), consent.shareMusic) { consent = consent.copy(shareMusic = it) }
            ConsentRow("HRV", consent.shareHrv) { consent = consent.copy(shareHrv = it) }
            ConsentRow(stringResource(R.string.athlete_create_post_consent_route), consent.shareRoute) { consent = consent.copy(shareRoute = it) }

            Text(stringResource(R.string.athlete_create_post_publish_to), style = MaterialTheme.typography.labelMedium)
            listOf(
                DistributionPlatform.FITCONNECT,
                DistributionPlatform.INSTAGRAM,
                DistributionPlatform.FACEBOOK,
                DistributionPlatform.LINKEDIN,
                DistributionPlatform.X,
            ).forEach { p ->
                ConsentRow(p.name, platforms.contains(p)) {
                    platforms = if (it) platforms + p else platforms - p
                }
            }

            EliteButton(
                label = stringResource(R.string.athlete_create_post_publish),
                onClick = {
                    onPublish(
                        kind,
                        text,
                        consent,
                        platforms.toList().ifEmpty { listOf(DistributionPlatform.FITCONNECT) },
                    )
                    onDismiss()
                },
                variant = EliteButtonVariant.Primary,
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("create_post_publish"),
            )
        }
    }
}

@Composable
private fun ConsentRow(label: String, checked: Boolean, onChecked: (Boolean) -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Checkbox(checked = checked, onCheckedChange = onChecked)
        Text(label, style = MaterialTheme.typography.bodyMedium)
    }
}
