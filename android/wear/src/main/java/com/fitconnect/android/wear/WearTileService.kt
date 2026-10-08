package com.fitconnect.android.wear

import androidx.wear.protolayout.ActionBuilders
import androidx.wear.protolayout.ColorBuilders.argb
import androidx.wear.protolayout.DimensionBuilders.dp
import androidx.wear.protolayout.DimensionBuilders.expand
import androidx.wear.protolayout.LayoutElementBuilders
import androidx.wear.protolayout.ModifiersBuilders
import androidx.wear.protolayout.ResourceBuilders
import androidx.wear.protolayout.TimelineBuilders
import androidx.wear.tiles.RequestBuilders
import androidx.wear.tiles.TileBuilders
import androidx.wear.tiles.TileService
import com.fitconnect.android.capture.LiveActivityPhase
import com.fitconnect.android.design.EliteSurfaceColors
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture

/**
 * Elite Readiness tile. Timeline is chosen at request time: loading, empty,
 * error, readiness from [WearRuntime.resolveReadiness] (default Unavailable —
 * never a silent LOCAL_DEMO 88), or session-active.
 */
class WearTileService : TileService() {
    override fun onTileRequest(requestParams: RequestBuilders.TileRequest): ListenableFuture<TileBuilders.Tile> {
        return Futures.immediateFuture(buildTile())
    }

    override fun onTileResourcesRequest(
        requestParams: RequestBuilders.ResourcesRequest,
    ): ListenableFuture<ResourceBuilders.Resources> {
        return Futures.immediateFuture(
            ResourceBuilders.Resources.Builder().setVersion(RESOURCES_VERSION).build(),
        )
    }

    private fun buildTile(): TileBuilders.Tile {
        val engine = WearRuntime.engine
        val phase = engine?.state?.value?.phase
        val copy = WearCopy.current()
        val layout = when {
            engine == null -> emptyLayout(copy)
            phase == LiveActivityPhase.RUNNING || phase == LiveActivityPhase.PAUSED ->
                sessionLayout(engine.state.value, copy)
            WearRuntime.lastBlockCode != null -> errorLayout(WearRuntime.lastBlockCode ?: "ERROR", copy)
            else -> readinessLayout(WearRuntime.resolveReadiness().toPresentation(copy), copy)
        }
        val freshness = if (phase == LiveActivityPhase.RUNNING) 15_000L else 3_600_000L
        return TileBuilders.Tile.Builder()
            .setResourcesVersion(RESOURCES_VERSION)
            .setFreshnessIntervalMillis(freshness)
            .setTileTimeline(
                TimelineBuilders.Timeline.Builder()
                    .addTimelineEntry(
                        TimelineBuilders.TimelineEntry.Builder()
                            .setLayout(
                                LayoutElementBuilders.Layout.Builder().setRoot(layout).build(),
                            )
                            .build(),
                    )
                    .build(),
            )
            .build()
    }

    private fun readinessLayout(presentation: ReadinessPresentation, copy: WearStrings) = metricColumn(
        kicker = copy.readiness,
        value = presentation.value,
        footnote = presentation.footnote,
        kickerColor = EliteSurfaceColors.CONNECT,
        valueColor = EliteSurfaceColors.VOLTLINE,
    )

    private fun sessionLayout(
        snap: com.fitconnect.android.capture.LiveActivitySnapshot,
        copy: WearStrings,
    ) = metricColumn(
        kicker = if (snap.phase == LiveActivityPhase.PAUSED) copy.paused else copy.active,
        value = formatElapsed(snap.elapsedMs),
        footnote = if (
            snap.hrBpm != null &&
            snap.sourceKind != com.fitconnect.shared.source.DataSourceKind.LOCAL_DEMO
        ) {
            "${copy.hr} ${snap.hrBpm}"
        } else {
            copy.sessionNoHr
        },
        kickerColor = EliteSurfaceColors.TELEMETRY,
        valueColor = EliteSurfaceColors.VOLTLINE,
    )

    private fun formatElapsed(elapsedMs: Long): String {
        val totalSec = (elapsedMs / 1000L).coerceAtLeast(0L)
        val m = totalSec / 60L
        val s = totalSec % 60L
        return "${m}:${s.toString().padStart(2, '0')}"
    }

    private fun emptyLayout(copy: WearStrings) = metricColumn(
        kicker = "FITCONNECT",
        value = "—",
        footnote = copy.openApp,
        kickerColor = EliteSurfaceColors.CONNECT,
        valueColor = EliteSurfaceColors.ON_SURFACE,
    )

    private fun errorLayout(code: String, copy: WearStrings) = metricColumn(
        kicker = copy.blocked,
        value = code,
        footnote = copy.ownership,
        kickerColor = EliteSurfaceColors.ALERT,
        valueColor = EliteSurfaceColors.ALERT,
    )

    private fun metricColumn(
        kicker: String,
        value: String,
        footnote: String,
        kickerColor: Long,
        valueColor: Long,
    ): LayoutElementBuilders.LayoutElement {
        val clickable = ModifiersBuilders.Clickable.Builder()
            .setId("open_app")
            .setOnClick(
                ActionBuilders.LaunchAction.Builder()
                    .setAndroidActivity(
                        ActionBuilders.AndroidActivity.Builder()
                            .setPackageName(packageName)
                            .setClassName(WearMainActivity::class.java.name)
                            .build(),
                    )
                    .build(),
            )
            .build()
        // Round-screen safe: content centred both ways inside a padded box so captions
        // never touch the bezel (Canva 02 tile; was top-left aligned and clipped).
        val column = LayoutElementBuilders.Column.Builder()
            .setWidth(expand())
            .setHorizontalAlignment(LayoutElementBuilders.HORIZONTAL_ALIGN_CENTER)
            .addContent(text(kicker, kickerColor, caption = true))
            .addContent(LayoutElementBuilders.Spacer.Builder().setHeight(dp(4f)).build())
            .addContent(text(value, valueColor, caption = false))
            .addContent(LayoutElementBuilders.Spacer.Builder().setHeight(dp(4f)).build())
            .addContent(text(footnote, EliteSurfaceColors.ON_SURFACE_MUTED, caption = true))
            .build()
        val padded = ModifiersBuilders.Modifiers.Builder()
                        .setClickable(clickable)
            .setPadding(
                ModifiersBuilders.Padding.Builder()
                    .setStart(dp(TILE_SIDE_PADDING_DP))
                    .setEnd(dp(TILE_SIDE_PADDING_DP))
                    .build(),
            )
            .build()
        return LayoutElementBuilders.Box.Builder()
            .setWidth(expand())
            .setHeight(expand())
            .setHorizontalAlignment(LayoutElementBuilders.HORIZONTAL_ALIGN_CENTER)
            .setVerticalAlignment(LayoutElementBuilders.VERTICAL_ALIGN_CENTER)
            .setModifiers(padded)
            .addContent(column)
            .build()
    }

    private fun text(value: String, color: Long, caption: Boolean): LayoutElementBuilders.Text {
        val size = LayoutElementBuilders.FontStyle.Builder()
            .setColor(argb(color.toInt()))
            .setSize(androidx.wear.protolayout.DimensionBuilders.sp(if (caption) 12f else 36f))
            .build()
        return LayoutElementBuilders.Text.Builder()
            .setText(value)
            .setFontStyle(size)
            .setMaxLines(if (caption) 2 else 1)
            .setMultilineAlignment(LayoutElementBuilders.TEXT_ALIGN_CENTER)
            .build()
    }

    companion object {
        private const val RESOURCES_VERSION = "1"
        private const val TILE_SIDE_PADDING_DP = 24f
    }
}
