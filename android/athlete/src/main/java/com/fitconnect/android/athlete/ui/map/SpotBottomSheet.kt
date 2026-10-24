package com.fitconnect.android.athlete.ui.map

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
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

/**
 * Zenith 11/12 floating spot sheet backed by the real community endpoints. Rating shows
 * "Sem avaliações" when there are none (never a fake 0), difficulty "Não classificado" when the
 * source has no scale. Directions open the maps app with the destination only.
 */
@Composable
fun SpotFloatingSheet(
    spot: com.fitconnect.android.geo.spots.MapSpot,
    remote: com.fitconnect.android.geo.spots.SpotsRemote,
    onClose: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val copy = MapCopy.current()
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    var community by androidx.compose.runtime.remember(spot.id) { androidx.compose.runtime.mutableStateOf<com.fitconnect.android.geo.spots.SpotCommunity?>(null) }
    var reviews by androidx.compose.runtime.remember(spot.id) { androidx.compose.runtime.mutableStateOf<List<com.fitconnect.android.geo.spots.SpotReview>>(emptyList()) }
    var myRating by androidx.compose.runtime.remember(spot.id) { androidx.compose.runtime.mutableStateOf<Int?>(null) }
    var myComment by androidx.compose.runtime.remember(spot.id) { androidx.compose.runtime.mutableStateOf("") }
    var status by androidx.compose.runtime.remember(spot.id) { androidx.compose.runtime.mutableStateOf<String?>(null) }
    var expanded by androidx.compose.runtime.remember(spot.id) { androidx.compose.runtime.mutableStateOf(false) }

    androidx.compose.runtime.LaunchedEffect(spot.id) {
        (remote.community(spot.id) as? com.fitconnect.android.foundation.common.AppResult.Ok)?.value?.let { c ->
            community = c
            myRating = c.myReview?.rating
            myComment = c.myReview?.comment.orEmpty()
        }
        (remote.reviews(spot.id) as? com.fitconnect.android.foundation.common.AppResult.Ok)?.value?.let { reviews = it }
    }

    val rating = community?.ratingAvg ?: spot.ratingAvg
    val reviewCount = community?.reviewCount ?: spot.reviewCount
    val volt = com.fitconnect.android.designui.zenith.ZenithVolt
    val muted = com.fitconnect.android.designui.zenith.ZenithSpec.Muted
    val onSurface = com.fitconnect.android.designui.zenith.ZenithOnSurface
    val rim = com.fitconnect.android.designui.zenith.ZenithSpec.CardRimFaint
    val shape = androidx.compose.foundation.shape.RoundedCornerShape(24.dp)

    androidx.compose.foundation.layout.Column(
        modifier = modifier
            .fillMaxWidth()
            .padding(10.dp)
            .background(androidx.compose.ui.graphics.Color(0xFF0B111C), shape)
            .border(1.dp, androidx.compose.ui.graphics.Color(0xFF26384D), shape)
            .heightIn(max = if (expanded) 620.dp else 420.dp)
            .verticalScroll(androidx.compose.foundation.rememberScrollState())
            .padding(start = 18.dp, end = 18.dp, top = 10.dp, bottom = 18.dp)
            .testTag("spot_floating_sheet"),
    ) {
        Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            Text(
                if (expanded) "⌄" else "⌃",
                color = muted,
                modifier = Modifier.clickable { expanded = !expanded }.padding(8.dp).testTag("spot_sheet_expand"),
            )
            androidx.compose.foundation.layout.Spacer(Modifier.weight(1f))
            Text(
                "✕",
                color = muted,
                modifier = Modifier
                    .clickable(onClickLabel = copy.close, onClick = onClose)
                    .padding(8.dp)
                    .testTag("spot_sheet_close"),
            )
        }
        androidx.compose.foundation.layout.Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(if (expanded) 140.dp else 96.dp)
                .border(1.dp, androidx.compose.ui.graphics.Color(0xFF1A293B), androidx.compose.foundation.shape.RoundedCornerShape(16.dp)),
            contentAlignment = androidx.compose.ui.Alignment.Center,
        ) { Text(copy.noPhotos, color = muted, style = MaterialTheme.typography.labelMedium) }
        androidx.compose.foundation.layout.Spacer(Modifier.height(12.dp))
        Text(spot.name, color = onSurface, style = MaterialTheme.typography.titleLarge, modifier = Modifier.testTag("spot_sheet_name"))
        androidx.compose.foundation.layout.Spacer(Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            spot.sports.take(4).forEach { id ->
                Text(
                    copy.sport(id),
                    color = onSurface,
                    style = MaterialTheme.typography.labelMedium,
                    modifier = Modifier
                        .border(1.dp, rim, androidx.compose.foundation.shape.RoundedCornerShape(50))
                        .padding(horizontal = 10.dp, vertical = 4.dp),
                )
            }
            spot.indoor?.let {
                Text(if (it) copy.indoor else copy.outdoor, color = muted, style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(horizontal = 6.dp, vertical = 4.dp))
            }
        }
        androidx.compose.foundation.layout.Spacer(Modifier.height(12.dp))
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .border(1.dp, rim, androidx.compose.foundation.shape.RoundedCornerShape(16.dp))
                .padding(vertical = 10.dp),
        ) {
            StatCell(
                value = rating?.let { String.format(java.util.Locale.ROOT, "%.1f", it) } ?: "—",
                label = if (rating != null) "$reviewCount" else copy.noReviews,
                highlight = rating != null,
                tag = "spot_sheet_rating",
                modifier = Modifier.weight(1f),
            )
            StatCell(
                value = spot.distanceM?.let { if (it < 1000) "${it.toInt()} m" else String.format(java.util.Locale.ROOT, "%.1f km", it / 1000) } ?: "—",
                label = copy.distance,
                modifier = Modifier.weight(1f),
            )
            StatCell(value = spot.difficultyValue ?: "—", label = if (spot.difficultyValue != null) copy.difficulty else copy.notRated, modifier = Modifier.weight(1f))
        }
        androidx.compose.foundation.layout.Spacer(Modifier.height(12.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            Text(
                copy.directions,
                color = androidx.compose.ui.graphics.Color(0xFF070B14),
                style = MaterialTheme.typography.labelLarge,
                modifier = Modifier
                    .weight(1f)
                    .background(volt, androidx.compose.foundation.shape.RoundedCornerShape(50))
                    .clickable {
                        com.fitconnect.android.geo.spots.SpotRules.directionsUrl(spot.lat, spot.lng)?.let { url ->
                            runCatching {
                                context.startActivity(
                                    android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url))
                                        .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK),
                                )
                            }
                        }
                    }
                    .padding(vertical = 14.dp)
                    .testTag("spot_sheet_directions"),
                textAlign = androidx.compose.ui.text.style.TextAlign.Center,
            )
            val liked = community?.liked == true
            Text(
                (if (liked) "♥ " else "♡ ") + (community?.likeCount ?: spot.likeCount),
                color = if (liked) volt else onSurface,
                style = MaterialTheme.typography.labelLarge,
                modifier = Modifier
                    .border(1.dp, rim, androidx.compose.foundation.shape.RoundedCornerShape(50))
                    .clickable(onClickLabel = copy.like) {
                        scope.launch {
                            if (remote.setLike(spot.id, !liked) is com.fitconnect.android.foundation.common.AppResult.Ok) {
                                (remote.community(spot.id) as? com.fitconnect.android.foundation.common.AppResult.Ok)?.value?.let { community = it }
                            }
                        }
                    }
                    .padding(horizontal = 16.dp, vertical = 14.dp)
                    .testTag("spot_sheet_like"),
            )
        }
        androidx.compose.foundation.layout.Spacer(Modifier.height(16.dp))
        Text(copy.webcam, color = muted, style = MaterialTheme.typography.labelMedium, modifier = Modifier.testTag("spot_sheet_webcam"))
        androidx.compose.foundation.layout.Spacer(Modifier.height(16.dp))
        Text(copy.yourRating.uppercase(), color = muted, style = MaterialTheme.typography.labelSmall)
        Text(copy.ratingHint, color = muted, style = MaterialTheme.typography.labelSmall)
        Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically, modifier = Modifier.testTag("spot_sheet_stars")) {
            (0..5).forEach { n ->
                val on = myRating != null && n <= myRating!! && n > 0
                Text(
                    if (n == 0) "0" else if (on) "★" else "☆",
                    color = if (on || (n == 0 && myRating == 0)) volt else muted,
                    style = MaterialTheme.typography.titleLarge,
                    modifier = Modifier.clickable { myRating = n }.padding(6.dp),
                )
            }
        }
        androidx.compose.material3.OutlinedTextField(
            value = myComment,
            onValueChange = { myComment = it.take(com.fitconnect.android.geo.spots.SpotRules.COMMENT_MAX) },
            placeholder = { Text(copy.commentHint) },
            modifier = Modifier.fillMaxWidth().testTag("spot_sheet_comment"),
            supportingText = { Text("${myComment.length}/${com.fitconnect.android.geo.spots.SpotRules.COMMENT_MAX}") },
        )
        Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            Text(
                copy.save,
                color = onSurface,
                modifier = Modifier
                    .background(androidx.compose.ui.graphics.Color.White.copy(alpha = 0.1f), androidx.compose.foundation.shape.RoundedCornerShape(50))
                    .clickable(enabled = com.fitconnect.android.geo.spots.SpotRules.validateReview(myRating, myComment) == null) {
                        scope.launch {
                            status = when (val r = remote.saveReview(spot.id, myRating, myComment)) {
                                is com.fitconnect.android.foundation.common.AppResult.Ok -> {
                                    community = r.value
                                    (remote.reviews(spot.id) as? com.fitconnect.android.foundation.common.AppResult.Ok)?.value?.let { reviews = it }
                                    copy.saved
                                }
                                is com.fitconnect.android.foundation.common.AppResult.Err -> copy.saveError
                            }
                        }
                    }
                    .padding(horizontal = 20.dp, vertical = 12.dp)
                    .testTag("spot_sheet_save"),
            )
            status?.let { Text(it, color = muted, style = MaterialTheme.typography.labelMedium, modifier = Modifier.padding(start = 12.dp)) }
        }
        androidx.compose.foundation.layout.Spacer(Modifier.height(16.dp))
        Text(copy.comments.uppercase(), color = muted, style = MaterialTheme.typography.labelSmall)
        if (reviews.none { !it.comment.isNullOrBlank() }) {
            Text(copy.noComments, color = muted, style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(top = 6.dp).testTag("spot_sheet_no_comments"))
        } else {
            reviews.filter { !it.comment.isNullOrBlank() }.forEach { r ->
                Text(
                    (r.rating?.let { "★$it  " } ?: "") + r.comment.orEmpty(),
                    color = onSurface,
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(top = 6.dp),
                )
            }
        }
        androidx.compose.foundation.layout.Spacer(Modifier.height(16.dp))
        Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            Text(MapCopy(true).attribution, color = muted, style = MaterialTheme.typography.labelSmall, modifier = Modifier.weight(1f))
            spot.sourceUrl?.takeIf { it.startsWith("https://") }?.let { url ->
                Text(
                    copy.source,
                    color = com.fitconnect.android.designui.zenith.ZenithSpec.Muted,
                    style = MaterialTheme.typography.labelMedium,
                    modifier = Modifier
                        .clickable {
                            runCatching {
                                context.startActivity(
                                    android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url))
                                        .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK),
                                )
                            }
                        }
                        .padding(8.dp)
                        .testTag("spot_sheet_source"),
                )
            }
        }
    }
}

@Composable
private fun StatCell(value: String, label: String, modifier: Modifier = Modifier, highlight: Boolean = false, tag: String? = null) {
    androidx.compose.foundation.layout.Column(
        modifier = modifier.then(if (tag != null) Modifier.testTag(tag) else Modifier),
        horizontalAlignment = androidx.compose.ui.Alignment.CenterHorizontally,
    ) {
        Text(
            value,
            color = if (highlight) com.fitconnect.android.designui.zenith.ZenithVolt else com.fitconnect.android.designui.zenith.ZenithSpec.Muted,
            style = MaterialTheme.typography.titleMedium,
        )
        Text(label, color = com.fitconnect.android.designui.zenith.ZenithSpec.Muted, style = MaterialTheme.typography.labelSmall, maxLines = 1)
    }
}
