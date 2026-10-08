package com.fitconnect.android.designui.zenith

import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.design.EliteSurfaceDepth
import com.fitconnect.android.designui.theme.toColor
import dev.chrisbanes.haze.HazeState
import dev.chrisbanes.haze.HazeStyle
import dev.chrisbanes.haze.HazeTint
import dev.chrisbanes.haze.hazeEffect
import dev.chrisbanes.haze.hazeSource
import dev.chrisbanes.haze.rememberHazeState

/**
 * Real backdrop blur for Zenith chrome (bottom bar, sheets). Haze uses RenderEffect blur on
 * API 31+ and falls back to a tinted translucent scrim below 31. Feature modules only see this
 * wrapper, never the library.
 */
@Stable
class ZenithBackdropState internal constructor(internal val haze: HazeState)

@Composable
fun rememberZenithBackdrop(): ZenithBackdropState = ZenithBackdropState(rememberHazeState())

/** Marks the content that glass chrome blurs (atmosphere + screen). */
fun Modifier.zenithBackdropSource(state: ZenithBackdropState): Modifier = hazeSource(state.haze)

/** Frosted chrome over the source: blur + chrome tint; scrim fallback below API 31. */
fun Modifier.zenithBackdropGlass(
    state: ZenithBackdropState?,
    blurRadius: Dp = EliteSurfaceDepth.BLUR_CHROME.dp,
): Modifier {
    if (state == null) return this
    val chrome = EliteSurfaceColors.GLASS_CHROME.toColor()
    val scrim = EliteSurfaceColors.GLASS_SCRIM.toColor()
    return hazeEffect(
        state = state.haze,
        style = HazeStyle(
            backgroundColor = EliteSurfaceColors.FLOOR.toColor(),
            tints = listOf(HazeTint(chrome)),
            blurRadius = blurRadius,
            noiseFactor = 0f,
            fallbackTint = HazeTint(scrim),
        ),
    )
}

internal val GlassTopRim = Color.White.copy(alpha = EliteSurfaceDepth.GLASS_STROKE_TOP_ALPHA)
