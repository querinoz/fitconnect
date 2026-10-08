package com.fitconnect.android.designui.zenith

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.designui.theme.toColor

/**
 * Layer 1 of the Zenith depth system: plain Floor #070B14, exactly like the Canva frames.
 * No gradient glows and no logo/honeycomb pattern (removed 2026-10-08 after the Canva fidelity
 * review): depth comes from the cards, the bar and the orb, not from the background.
 */
@Composable
fun ZenithAtmosphere(modifier: Modifier = Modifier) {
    Box(modifier = modifier.fillMaxSize().background(EliteSurfaceColors.FLOOR.toColor()).testTag("zenith_atmosphere"))
}
