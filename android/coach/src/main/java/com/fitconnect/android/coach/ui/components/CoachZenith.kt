package com.fitconnect.android.coach.ui.components

import androidx.annotation.StringRes
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.coach.R
import com.fitconnect.android.coach.domain.SessionLifecycle
import com.fitconnect.android.designui.zenith.ZenithOnSurface
import com.fitconnect.android.designui.zenith.ZenithSpec
import com.fitconnect.android.designui.zenith.ZenithType
import com.fitconnect.android.designui.zenith.ZenithVolt

private val CardBg = Color(0xFF0F1724)

@StringRes
fun sessionLifecycleRes(l: SessionLifecycle): Int = when (l) {
    SessionLifecycle.UPCOMING -> R.string.coach_lc_upcoming
    SessionLifecycle.LIVE -> R.string.coach_lc_live
    SessionLifecycle.COMPLETED -> R.string.coach_lc_completed
    SessionLifecycle.CANCELLED -> R.string.coach_lc_cancelled
    SessionLifecycle.RESCHEDULED -> R.string.coach_lc_rescheduled
}

fun lifecycleColor(l: SessionLifecycle): Color = when (l) {
    SessionLifecycle.UPCOMING, SessionLifecycle.RESCHEDULED -> Color(0xFF3DD9FF)
    SessionLifecycle.LIVE -> ZenithVolt
    SessionLifecycle.COMPLETED -> Color(0xFF7BE3A0)
    SessionLifecycle.CANCELLED -> Color(0xFFFF8A8A)
}

/** Seeded local-demo analytics must never render as real numbers. */
fun honestPercent(localDemo: Boolean, unavailable: Boolean, v: Int): String? =
    if (localDemo || unavailable || v !in 0..100) null else "$v%"

fun honestEuros(localDemo: Boolean, unavailable: Boolean, cents: Long): String? =
    if (localDemo || unavailable || cents < 0) null else "€${cents / 100}"

@Composable
fun ZCard(modifier: Modifier = Modifier, onClick: (() -> Unit)? = null, content: @Composable () -> Unit) {
    Box(
        modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(CardBg)
            .border(1.dp, ZenithOnSurface.copy(alpha = 0.06f), RoundedCornerShape(16.dp))
            .then(if (onClick != null) Modifier.clickable(role = Role.Button, onClick = onClick) else Modifier).padding(16.dp),
    ) { content() }
}

@Composable
fun ZSection(text: String) {
    Text(text.uppercase(), style = ZenithType.Meta.copy(fontWeight = FontWeight.SemiBold, letterSpacing = 1.sp), color = ZenithSpec.Muted, modifier = Modifier.padding(top = 8.dp))
}

@Composable
fun ZEmpty(text: String, tag: String) = ZCard(Modifier.testTag(tag)) { Text(text, style = ZenithType.Body, color = ZenithSpec.Muted) }

/** 2-column metric tiles; null value renders "Sem dados". */
@Composable
fun ZTileGrid(tiles: List<Triple<String, String?, String>>, onClick: ((Int) -> Unit)? = null) {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        tiles.chunked(2).forEachIndexed { row, pair ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                pair.forEachIndexed { col, (label, value, tag) ->
                    val idx = row * 2 + col
                    Box(
                        Modifier.weight(1f).clip(RoundedCornerShape(14.dp)).background(CardBg)
                            .border(1.dp, ZenithOnSurface.copy(alpha = 0.06f), RoundedCornerShape(14.dp))
                            .then(if (onClick != null) Modifier.clickable(role = Role.Button) { onClick(idx) } else Modifier)
                            .padding(14.dp).testTag(tag),
                    ) {
                        Column {
                            Text(label, style = ZenithType.Meta, color = ZenithSpec.Muted)
                            Spacer(Modifier.height(6.dp))
                            Text(
                                value ?: stringResource(R.string.coach_z_no_data),
                                style = if (value == null) ZenithType.Meta else ZenithType.CardTitle.copy(fontSize = 22.sp),
                                color = if (value == null) ZenithSpec.Muted else ZenithOnSurface,
                            )
                        }
                    }
                }
                if (pair.size == 1) Spacer(Modifier.weight(1f))
            }
        }
    }
}

@Composable
fun ZSessionRow(title: String, meta: String, lifecycle: SessionLifecycle, tag: String, onClick: () -> Unit) {
    ZCard(Modifier.testTag(tag), onClick) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(10.dp).clip(CircleShape).background(lifecycleColor(lifecycle)))
            Spacer(Modifier.size(12.dp))
            Column(Modifier.weight(1f)) {
                Text(title, style = ZenithType.CardTitle, color = ZenithOnSurface)
                Spacer(Modifier.height(2.dp))
                Text(meta, style = ZenithType.Meta, color = ZenithSpec.Muted)
            }
            Text(
                stringResource(sessionLifecycleRes(lifecycle)),
                style = ZenithType.Meta.copy(fontWeight = FontWeight.SemiBold), color = lifecycleColor(lifecycle),
            )
        }
    }
}

@Composable
fun ZMenuRow(title: String, tag: String, onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().clickable(role = Role.Button, onClick = onClick).padding(vertical = 14.dp).testTag(tag),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(title, style = ZenithType.CardTitle, color = ZenithOnSurface, modifier = Modifier.weight(1f))
        Text("›", style = ZenithType.CardTitle, color = ZenithSpec.Muted)
    }
}
