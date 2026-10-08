package com.fitconnect.android.designui.zenith

import androidx.annotation.DrawableRes
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.designui.R
import com.fitconnect.android.designui.components.EliteLocalImage
import com.fitconnect.android.designui.components.EliteLocalImageExists
import com.fitconnect.android.designui.theme.EliteInter
import com.fitconnect.android.designui.theme.toColor

/** Canva type ramp (compact): body 13-14sp, caps labels 10-11sp. */
object ZenithType {
    val ScreenTitle = TextStyle(fontFamily = EliteInter, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 1.2.sp)
    val ScreenTitleLarge = TextStyle(fontFamily = EliteInter, fontSize = 17.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
    val CardTitle = TextStyle(fontFamily = EliteInter, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
    val Name = TextStyle(fontFamily = EliteInter, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
    val Body = TextStyle(fontFamily = EliteInter, fontSize = 13.sp, fontWeight = FontWeight.Normal, lineHeight = 18.sp)
    val Meta = TextStyle(fontFamily = EliteInter, fontSize = 11.sp, fontWeight = FontWeight.Normal)
    val Label = TextStyle(fontFamily = EliteInter, fontSize = 10.sp, fontWeight = FontWeight.Medium, letterSpacing = 0.8.sp)
    val StatValue = TextStyle(fontFamily = EliteInter, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
    val Button = TextStyle(fontFamily = EliteInter, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
}

val ZenithOnSurface: Color get() = EliteSurfaceColors.ON_SURFACE.toColor()
val ZenithVolt: Color get() = EliteSurfaceColors.VOLTLINE.toColor()

/** Section header: caps label left, optional caps action right ("VER TUDO", "Editar"). */
@Composable
fun ZenithSectionHeader(
    title: String,
    modifier: Modifier = Modifier,
    action: String? = null,
    actionColor: Color = ZenithSpec.Muted,
    onAction: (() -> Unit)? = null,
) {
    Row(modifier = modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Text(title.uppercase(), style = ZenithType.Label, color = ZenithSpec.Muted, modifier = Modifier.weight(1f))
        if (action != null) {
            Text(
                action,
                style = ZenithType.Label,
                color = actionColor,
                modifier = Modifier
                    .then(if (onAction != null) Modifier.clickable(role = Role.Button, onClick = onAction) else Modifier)
                    .padding(vertical = 6.dp),
            )
        }
    }
}

/** Canva card: dark translucent glass, 16dp radius, 16dp padding. */
@Composable
fun ZenithCard(
    modifier: Modifier = Modifier,
    contentPadding: PaddingValues = PaddingValues(ZenithSpec.CardPadding),
    onClick: (() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    GlassCard(modifier = modifier, contentPadding = contentPadding, onClick = onClick, content = content)
}

/** Full-width Voltline pill (Canva "Start Workout"). */
@Composable
fun ZenithPrimaryButton(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    @DrawableRes icon: Int? = R.drawable.ph_play_fill,
    height: Dp = 46.dp,
) {
    Row(
        modifier = modifier
            .height(height)
            .clip(RoundedCornerShape(50))
            .background(ZenithVolt)
            .clickable(role = Role.Button, onClick = onClick)
            .padding(horizontal = 18.dp),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (icon != null) {
            Icon(painterResource(icon), contentDescription = null, tint = EliteSurfaceColors.FLOOR.toColor(), modifier = Modifier.size(14.dp))
            Spacer(Modifier.width(6.dp))
        }
        Text(label, style = ZenithType.Button, color = EliteSurfaceColors.FLOOR.toColor(), maxLines = 1)
    }
}

/** Small outlined pill ("Mudar desporto", "Edit"). */
@Composable
fun ZenithPill(label: String, onClick: () -> Unit, modifier: Modifier = Modifier, color: Color = ZenithOnSurface) {
    Text(
        label,
        style = ZenithType.Meta.copy(fontWeight = FontWeight.Medium),
        color = color,
        modifier = modifier
            .clip(RoundedCornerShape(50))
            .background(Color.White.copy(alpha = 0.06f))
            .border(1.dp, ZenithSpec.CardRimFaint, RoundedCornerShape(50))
            .clickable(role = Role.Button, onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 6.dp),
    )
}

/** Small round icon button (bell, people, filter, bookmark). */
@Composable
fun ZenithIconButton(
    @DrawableRes icon: Int,
    contentDescription: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    tint: Color = ZenithOnSurface,
    size: Dp = 40.dp,
    iconSize: Dp = 22.dp,
    badge: Int? = null,
) {
    Box(
        modifier = modifier
            .size(size)
            .clip(CircleShape)
            .clickable(role = Role.Button, onClick = onClick)
            .semantics { this.contentDescription = contentDescription },
        contentAlignment = Alignment.Center,
    ) {
        Icon(painterResource(icon), contentDescription = null, tint = tint, modifier = Modifier.size(iconSize))
        if (badge != null && badge > 0) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 6.dp, end = 6.dp)
                    .size(14.dp)
                    .clip(CircleShape)
                    .background(ZenithVolt),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    if (badge > 9) "9+" else badge.toString(),
                    style = ZenithType.Label.copy(fontSize = 8.sp, fontWeight = FontWeight.Bold, letterSpacing = 0.sp),
                    color = EliteSurfaceColors.FLOOR.toColor(),
                )
            }
        }
    }
}

/** Value + unit + caption (Canva activity stats: "21.4 km / Distance"). */
@Composable
fun ZenithStat(value: String, unit: String?, label: String, modifier: Modifier = Modifier, valueSize: TextUnit = 18.sp) {
    Column(modifier = modifier) {
        Row(verticalAlignment = Alignment.Bottom) {
            Text(value, style = ZenithType.StatValue.copy(fontSize = valueSize), color = ZenithOnSurface)
            if (!unit.isNullOrBlank()) {
                Spacer(Modifier.width(3.dp))
                Text(unit, style = ZenithType.Meta, color = ZenithOnSurface, modifier = Modifier.padding(bottom = 2.dp))
            }
        }
        Text(label, style = ZenithType.Meta, color = ZenithSpec.Muted)
    }
}

/** Vertical bar sparkline (Canva Voltline bars). Values are normalised to the tallest bar. */
@Composable
fun ZenithBarSparkline(
    values: List<Float>,
    modifier: Modifier = Modifier,
    color: Color = ZenithVolt,
    fadeFirst: Boolean = true,
) {
    if (values.isEmpty()) return
    val max = values.maxOrNull()?.takeIf { it > 0f } ?: 1f
    Canvas(modifier = modifier.testTag("zenith_sparkline")) {
        val n = values.size
        val gap = size.width * 0.35f / n
        val bw = (size.width - gap * (n - 1)) / n
        values.forEachIndexed { i, v ->
            val h = (v / max).coerceIn(0.06f, 1f) * size.height
            val alpha = if (fadeFirst) 0.35f + 0.65f * (i + 1) / n else 1f
            drawRoundRect(
                color = color.copy(alpha = alpha),
                topLeft = Offset(i * (bw + gap), size.height - h),
                size = Size(bw, h),
                cornerRadius = CornerRadius(bw / 3f, bw / 3f),
            )
        }
    }
}

/** Round avatar: local image by name when present, else initials on a dark disc. */
@Composable
fun ZenithAvatar(
    name: String,
    imageName: String?,
    modifier: Modifier = Modifier,
    size: Dp = 36.dp,
    ring: Color? = null,
) {
    val ringMod = if (ring != null) Modifier.border(2.dp, ring, CircleShape).padding(3.dp) else Modifier
    Box(modifier = modifier.size(size).then(ringMod).clip(CircleShape).background(ZenithSpec.CardFillRaised), contentAlignment = Alignment.Center) {
        if (!imageName.isNullOrBlank() && EliteLocalImageExists(imageName)) {
            EliteLocalImage(name = imageName, contentDescription = name, modifier = Modifier.size(size))
        } else {
            Text(
                name.split(" ").mapNotNull { it.firstOrNull()?.uppercaseChar() }.take(2).joinToString(""),
                style = ZenithType.Meta.copy(fontWeight = FontWeight.SemiBold),
                color = ZenithOnSurface,
            )
        }
    }
}

/** Single line meta row: small icon + text ("Trail Run • 2h ago"). */
@Composable
fun ZenithMetaLine(@DrawableRes icon: Int?, text: String, modifier: Modifier = Modifier, color: Color = ZenithSpec.Muted) {
    Row(modifier = modifier, verticalAlignment = Alignment.CenterVertically) {
        if (icon != null) {
            Icon(painterResource(icon), contentDescription = null, tint = color, modifier = Modifier.size(13.dp))
            Spacer(Modifier.width(4.dp))
        }
        Text(text, style = ZenithType.Meta, color = color, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

/** Row helper with Canva gutters. */
@Composable
fun ZenithRow(modifier: Modifier = Modifier, content: @Composable RowScope.() -> Unit) {
    Row(modifier = modifier.fillMaxWidth().padding(horizontal = ZenithSpec.Gutter), verticalAlignment = Alignment.CenterVertically, content = content)
}

/** Phosphor icon for a sport id (Canva sport glyphs). Unknown sports get the pulse glyph. */
@DrawableRes
fun zenithSportIcon(sportId: String?): Int = when (sportId?.lowercase()) {
    "running", "run", "trail_run", "trail", "trail_running" -> R.drawable.ph_person_simple_run
    "cycling", "ride", "bike", "mtb" -> R.drawable.ph_bicycle
    "swimming", "swim" -> R.drawable.ph_person_simple_swim
    "strength", "gym", "crossfit", "hyrox", "general_fitness" -> R.drawable.ph_barbell
    "hike", "hiking", "walk", "walking" -> R.drawable.ph_person_simple_hike
    "ski", "skiing" -> R.drawable.ph_person_simple_ski
    "snowboard" -> R.drawable.ph_person_simple_snowboard
    "surf", "surfing", "sup" -> R.drawable.ph_waves
    "sailing", "kitesurf", "windsurf" -> R.drawable.ph_sailboat
    "rowing", "kayak" -> R.drawable.ph_boat
    "football", "soccer" -> R.drawable.ph_soccer_ball
    "basketball" -> R.drawable.ph_basketball
    "tennis", "padel" -> R.drawable.ph_tennis_ball
    "volleyball" -> R.drawable.ph_volleyball
    "golf" -> R.drawable.ph_golf
    "yoga", "pilates", "taijiquan" -> R.drawable.ph_person_simple_tai_chi
    "boxing", "muay_thai", "kickboxing", "mma", "martial_arts" -> R.drawable.ph_boxing_glove
    "climbing", "bouldering", "mountaineering" -> R.drawable.ph_mountains
    else -> R.drawable.ph_pulse
}
