package com.fitconnect.android.designui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import com.fitconnect.android.designui.theme.EliteBorder
import com.fitconnect.android.designui.theme.EliteElevation
import com.fitconnect.android.designui.theme.EliteGlass
import com.fitconnect.android.designui.theme.EliteMetricTextStyle
import com.fitconnect.android.designui.theme.EliteOpacity
import com.fitconnect.android.designui.theme.EliteRadius
import com.fitconnect.android.designui.theme.EliteSpace
import com.fitconnect.android.designui.theme.toColor
import com.fitconnect.android.designui.zenith.GlassCard
import com.fitconnect.android.designui.zenith.ZenithGlow

enum class EliteCardVariant { Solid, Glass, Metric, Person, Bento }

@Composable
fun EliteCard(
    modifier: Modifier = Modifier,
    variant: EliteCardVariant = EliteCardVariant.Solid,
    fillMaxWidth: Boolean = true,
    onClick: (() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    // Zenith depth (owner decision 24): every variant is glass over the atmosphere, 16dp.
    val cardModifier = if (fillMaxWidth) modifier.fillMaxWidth() else modifier
    GlassCard(
        modifier = cardModifier,
        strong = variant == EliteCardVariant.Metric || variant == EliteCardVariant.Person,
        glow = if (variant == EliteCardVariant.Glass) ZenithGlow.Iris else null,
        cornerRadius = EliteRadius.Card,
        onClick = onClick,
        content = content,
    )
}

@Composable
fun EliteMetricCard(
    label: String,
    value: String,
    modifier: Modifier = Modifier,
    fillMaxWidth: Boolean = true,
    accent: Color = MaterialTheme.colorScheme.primary,
) {
    EliteCard(modifier = modifier, variant = EliteCardVariant.Metric, fillMaxWidth = fillMaxWidth) {
        Text(
            text = label.uppercase(),
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
        )
        Text(
            text = value,
            style = EliteMetricTextStyle,
            color = accent,
            modifier = Modifier.padding(top = EliteSpace.Xs),
        )
    }
}

/** Person shell — Athlete/Coach cards reuse this layout; no feature data here. */
@Composable
fun ElitePersonCard(
    title: String,
    subtitle: String,
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
) {
    EliteCard(modifier = modifier, variant = EliteCardVariant.Person, onClick = onClick) {
        Text(title, style = MaterialTheme.typography.titleMedium)
        Text(
            subtitle,
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(top = EliteSpace.Xs),
        )
    }
}
