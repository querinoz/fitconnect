package com.fitconnect.android.designui.zenith

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import com.fitconnect.android.design.EliteSurfaceColors
import com.fitconnect.android.design.EliteSurfaceDepth
import com.fitconnect.android.designui.theme.toColor

/**
 * Layer 1 of the Zenith depth system: Floor plus soft radial glows (iris top-left, telemetry
 * right, volt bottom). Static, so it costs one draw and never animates.
 */
@Composable
fun ZenithAtmosphere(modifier: Modifier = Modifier) {
    val iris = EliteSurfaceColors.IRIS.toColor()
    val telemetry = EliteSurfaceColors.TELEMETRY.toColor()
    val volt = EliteSurfaceColors.VOLTLINE.toColor()
    Canvas(modifier = modifier.fillMaxSize().testTag("zenith_atmosphere")) {
        val r = size.maxDimension * EliteSurfaceDepth.ATMOSPHERE_GLOW_RADIUS_FRACTION
        fun glow(color: Color, alpha: Float, center: Offset, radius: Float) {
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(color.copy(alpha = alpha), Color.Transparent),
                    center = center,
                    radius = radius,
                ),
                radius = radius,
                center = center,
            )
        }
        glow(iris, EliteSurfaceDepth.ATMOSPHERE_GLOW_IRIS_ALPHA, Offset(size.width * 0.05f, -size.height * 0.04f), r * 0.85f)
        glow(telemetry, EliteSurfaceDepth.ATMOSPHERE_GLOW_TELEMETRY_ALPHA, Offset(size.width * 1.05f, size.height * 0.28f), r * 0.7f)
        glow(volt, EliteSurfaceDepth.ATMOSPHERE_GLOW_VOLT_ALPHA, Offset(size.width * 0.5f, size.height * 1.1f), r * 0.9f)
    }
}
