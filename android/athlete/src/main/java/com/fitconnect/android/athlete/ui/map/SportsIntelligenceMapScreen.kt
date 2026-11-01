package com.fitconnect.android.athlete.ui.map

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fitconnect.android.athlete.R
import com.fitconnect.android.athlete.ui.i18n.AthleteCopy
import com.fitconnect.android.design.EliteSurfaceColors
import androidx.compose.foundation.Canvas
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.graphics.drawscope.Stroke
import com.fitconnect.android.athlete.ui.LocalAthleteContainer
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.geo.spots.BBox
import com.fitconnect.android.geo.spots.MapSpot
import com.fitconnect.android.geo.spots.SpotRules
import com.fitconnect.android.geo.spots.SpotsRemote
import com.fitconnect.android.designui.theme.toColor
import com.fitconnect.android.designui.zenith.ZenithOnSurface
import com.fitconnect.android.designui.zenith.ZenithSpec
import com.fitconnect.android.designui.zenith.ZenithType
import com.fitconnect.android.designui.zenith.ZenithVolt
import com.fitconnect.android.designui.zenith.zenithGlass
import com.fitconnect.android.designui.zenith.zenithSportIcon
import com.fitconnect.android.designui.R as DesignR

/** Sport filter ids (match the API); icons and labels are presentation only. */
internal val MapSportFilters = listOf("ALL", "RUN", "RIDE", "SWIM", "HIKE", "STRENGTH")

/** Quick-chip ids -> API sport ids (SPOT_SPORT_OPTIONS). */
internal fun apiSportFor(chip: String): String? = when (chip) {
    "RUN" -> "RUNNING"
    "RIDE" -> "CYCLING"
    "SWIM" -> "SWIMMING"
    "HIKE" -> "HIKING"
    "STRENGTH" -> "STRENGTH"
    else -> null
}

/** Default viewport: Lisboa e arredores (no device location is read here). */
internal val DefaultMapBox = BBox(south = 38.60, west = -9.35, north = 38.84, east = -9.05)

/** Level filter ids (match the API). */
internal val MapLevelFilters = listOf("ALL", "MASTER", "SECRET", "BEGINNER", "AMATEUR", "PRO")

/**
 * Sports Intelligence Map — Zenith 11/12: real spots from /api/v1/spots (public coordinates
 * only), drawn on the dark canvas; tapping a pin opens the floating spot sheet (SpotFloatingSheet).
 * Sports Intelligence Map — Canva 01 map screen: search + filters, sport icon chips, level chips,
 * dark map, bottom spot sheet. Real spots only: with no spot source the sheet is an honest empty
 * state and no pins are drawn. Secret spots never expose exact coordinates (see SpotBottomSheet).
 */
@Composable
fun SportsIntelligenceMapScreen(
    modifier: Modifier = Modifier,
    onOpenRoutes: () -> Unit = {},
) {
    var query by remember { mutableStateOf("") }
    var kindFilter by remember { mutableStateOf("ALL") }
    var skillFilter by remember { mutableStateOf("ALL") }
    val floor = EliteSurfaceColors.FLOOR.toColor()
    val container = LocalAthleteContainer.current
    val remote = remember(container) { SpotsRemote { container.platform.apiClient } }
    var spots by remember { mutableStateOf<List<MapSpot>>(emptyList()) }
    var loadState by remember { mutableStateOf("LOADING") }
    var selected by remember { mutableStateOf<MapSpot?>(null) }
    val copy = MapCopy.current()

    LaunchedEffect(kindFilter, skillFilter) {
        loadState = "LOADING"
        if (container.platform.sessionStore.snapshot().isLocalDemo) {
            spots = emptyList(); loadState = "DEMO"; return@LaunchedEffect
        }
        var path = SpotRules.spotsPath(DefaultMapBox, apiSportFor(kindFilter), 300)
        when (skillFilter) {
            "MASTER", "SECRET" -> path += "&kind=$skillFilter"
            "BEGINNER", "AMATEUR" -> path += "&skill=$skillFilter"
            "PRO" -> path += "&skill=PROFESSIONAL"
        }
        when (val r = container.platform.apiClient.get(path)) {
            is AppResult.Ok -> {
                spots = runCatching { com.fitconnect.android.geo.spots.SpotsJson.parseSpots(r.value) }.getOrDefault(emptyList())
                loadState = if (spots.isEmpty()) "EMPTY" else "OK"
            }
            is AppResult.Err -> { spots = emptyList(); loadState = "ERROR" }
        }
    }
    val visible = remember(spots, query) {
        val q = query.trim()
        if (q.length < 2) spots else spots.filter { it.name.contains(q, ignoreCase = true) }
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(floor)
            .testTag("sports_intelligence_map"),
    ) {
        // Dark map canvas. No spot source yet, so no geography or pins are drawn (never invented).
        val pinColor = ZenithVolt
        var projector by remember { mutableStateOf<((Double, Double) -> Offset)?>(null) }
        com.fitconnect.android.designui.maps.SpotsBaseMap(
            south = DefaultMapBox.south, west = DefaultMapBox.west, north = DefaultMapBox.north, east = DefaultMapBox.east,
            modifier = Modifier.fillMaxSize(),
            onProjector = { projector = it },
        )
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .testTag("map_canvas")
                .pointerInput(visible) {
                    detectTapGestures { tap ->
                        val w = size.width.toFloat(); val h = size.height.toFloat()
                        val hit = visible.minByOrNull { s ->
                            val p = (projector?.invoke(s.lat, s.lng) ?: project(s, w, h)); (p.x - tap.x) * (p.x - tap.x) + (p.y - tap.y) * (p.y - tap.y)
                        }
                        if (hit != null) {
                            val p = projector?.invoke(hit.lat, hit.lng) ?: project(hit, w, h)
                            val d2 = (p.x - tap.x) * (p.x - tap.x) + (p.y - tap.y) * (p.y - tap.y)
                            if (d2 < (28.dp.toPx() * 28.dp.toPx())) selected = hit
                        }
                    }
                },
        ) {
            if (projector == null) drawRect(Color(0xFF0A0F18))
            val step = 48.dp.toPx()
            val line = Color.White.copy(alpha = 0.035f)
            var x = if (projector != null) size.width else 0f
            while (x < size.width) { drawLine(line, Offset(x, 0f), Offset(x, size.height), 1f); x += step }
            var y = if (projector != null) size.height else 0f
            while (y < size.height) { drawLine(line, Offset(0f, y), Offset(size.width, y), 1f); y += step }
            val r = 5.dp.toPx()
            visible.forEach { s ->
                val p = projector?.invoke(s.lat, s.lng) ?: project(s, size.width, size.height)
                val isSel = selected?.id == s.id
                drawCircle(if (isSel) Color.White else pinColor, radius = if (isSel) r * 1.6f else r, center = p)
                drawCircle(Color(0xFF070B14), radius = if (isSel) r * 1.6f else r, center = p, style = Stroke(width = 1.5.dp.toPx()))
            }
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(Brush.verticalGradient(0f to floor, 0.75f to floor.copy(alpha = 0.92f), 1f to Color.Transparent))
                .padding(bottom = 14.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth().padding(start = ZenithSpec.Gutter - 6.dp, end = ZenithSpec.Gutter - 6.dp, top = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                        .zenithGlass(shape = RoundedCornerShape(24.dp))
                        .padding(horizontal = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(painterResource(DesignR.drawable.ph_magnifying_glass), contentDescription = null, tint = ZenithSpec.Muted, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(10.dp))
                    Box(modifier = Modifier.weight(1f)) {
                        if (query.isEmpty()) {
                            Text(stringResource(R.string.athlete_map_search), style = ZenithType.Body.copy(fontSize = 14.sp), color = ZenithSpec.Muted, maxLines = 1)
                        }
                        BasicTextField(
                            value = query,
                            onValueChange = { query = it },
                            singleLine = true,
                            textStyle = ZenithType.Body.copy(fontSize = 14.sp, color = ZenithOnSurface),
                            cursorBrush = SolidColor(ZenithVolt),
                            modifier = Modifier.fillMaxWidth().testTag("map_search"),
                        )
                    }
                }
                Spacer(Modifier.width(10.dp))
                val filtersLabel = stringResource(R.string.athlete_map_filters)
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .zenithGlass(shape = CircleShape)
                        .clickable(role = Role.Button) { kindFilter = "ALL"; skillFilter = "ALL"; query = "" }
                        .semantics { contentDescription = filtersLabel }
                        .testTag("map_filters"),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(painterResource(DesignR.drawable.ph_sliders_horizontal), contentDescription = null, tint = ZenithOnSurface, modifier = Modifier.size(22.dp))
                }
            }
            Spacer(Modifier.height(14.dp))
            Row(
                modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = ZenithSpec.Gutter - 6.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                MapSportFilters.forEach { sport ->
                    val selected = kindFilter == sport
                    val label = if (sport == "ALL") stringResource(R.string.athlete_map_all_sports) else AthleteCopy.sport(sport)
                    Box(
                        modifier = Modifier
                            .size(width = if (sport == "ALL") 66.dp else 56.dp, height = 50.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .then(
                                if (selected) Modifier.background(ZenithVolt)
                                else Modifier.background(ZenithSpec.CardFill).border(1.dp, ZenithSpec.CardRimFaint, RoundedCornerShape(14.dp)),
                            )
                            .clickable(role = Role.Tab) { kindFilter = sport }
                            .semantics { contentDescription = label; this.selected = selected }
                            .testTag("map_sport_$sport"),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (sport == "ALL") {
                            Text(
                                label,
                                style = ZenithType.Meta.copy(fontSize = 11.sp, fontWeight = FontWeight.SemiBold, lineHeight = 13.sp),
                                color = if (selected) floor else ZenithOnSurface,
                                textAlign = TextAlign.Center,
                                maxLines = 2,
                            )
                        } else {
                            Icon(
                                painterResource(zenithSportIcon(sport.lowercase())),
                                contentDescription = null,
                                tint = if (selected) floor else ZenithOnSurface,
                                modifier = Modifier.size(24.dp),
                            )
                        }
                    }
                }
            }
            Spacer(Modifier.height(12.dp))
            Row(
                modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = ZenithSpec.Gutter - 6.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                MapLevelFilters.forEach { skill ->
                    val selected = skillFilter == skill
                    Text(
                        skillLabel(skill),
                        style = ZenithType.Meta.copy(fontSize = 13.sp, fontWeight = FontWeight.Medium),
                        color = if (selected) floor else ZenithOnSurface,
                        modifier = Modifier
                            .clip(RoundedCornerShape(50))
                            .then(
                                if (selected) Modifier.background(ZenithVolt)
                                else Modifier.background(ZenithSpec.CardFill).border(1.dp, ZenithSpec.CardRimFaint, RoundedCornerShape(50)),
                            )
                            .clickable(role = Role.Tab) { skillFilter = skill }
                            .semantics { this.selected = selected }
                            .padding(horizontal = 16.dp, vertical = 8.dp)
                            .testTag("map_level_$skill"),
                    )
                }
            }
        }

        val sel = selected
        if (sel != null) {
            SpotFloatingSheet(
                spot = sel,
                remote = remote,
                onClose = { selected = null },
                modifier = Modifier.align(Alignment.BottomCenter),
            )
        } else {
            Column(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .padding(horizontal = 10.dp, vertical = 10.dp)
                    .zenithGlass(shape = RoundedCornerShape(24.dp), strong = true)
                    .padding(start = 18.dp, end = 18.dp, top = 10.dp, bottom = 18.dp)
                    .testTag("map_spot_sheet"),
            ) {
                Box(
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .size(width = 36.dp, height = 4.dp)
                        .clip(RoundedCornerShape(2.dp))
                        .background(ZenithSpec.CardRim),
                )
                Spacer(Modifier.height(14.dp))
                val featured = visible.firstOrNull()
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier.size(width = 72.dp, height = 88.dp).clip(RoundedCornerShape(14.dp)).background(Color.White.copy(alpha = 0.05f)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(painterResource(DesignR.drawable.ph_map_pin), contentDescription = null, tint = ZenithSpec.Muted, modifier = Modifier.size(28.dp))
                    }
                    Spacer(Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        if (featured != null) {
                            Text(
                                featured.name,
                                style = ZenithType.CardTitle.copy(fontSize = 18.sp),
                                color = ZenithOnSurface,
                                maxLines = 2,
                                modifier = Modifier.clickable { selected = featured }.testTag("map_featured_spot"),
                            )
                            Spacer(Modifier.height(4.dp))
                            Text(
                                featured.sports.map { copy.sport(it) }.joinToString(" · ") + (featured.region?.let { " · $it" } ?: ""),
                                style = ZenithType.Meta.copy(fontSize = 12.sp),
                                color = ZenithSpec.Muted,
                            )
                            Spacer(Modifier.height(2.dp))
                            Text(
                                featured.ratingAvg?.let { String.format(java.util.Locale.ROOT, "%.1f ★ · %d", it, featured.reviewCount) } ?: copy.noReviews,
                                style = ZenithType.Meta.copy(fontSize = 12.sp),
                                color = ZenithSpec.Muted,
                            )
                            Spacer(Modifier.height(4.dp))
                            Text(copy.spotsCount(visible.size), style = ZenithType.Meta.copy(fontSize = 11.sp), color = ZenithSpec.Muted, modifier = Modifier.testTag("map_spots_count"))
                        } else {
                            Text(
                                when (loadState) {
                                    "LOADING" -> copy.loading
                                    "ERROR" -> copy.loadError
                                    "DEMO" -> stringResource(R.string.athlete_map_demo_title)
                                    else -> stringResource(R.string.athlete_map_empty_title)
                                },
                                style = ZenithType.CardTitle.copy(fontSize = 18.sp),
                                color = ZenithOnSurface,
                                modifier = Modifier.testTag("map_spots_empty"),
                            )
                            Spacer(Modifier.height(6.dp))
                            Text(stringResource(R.string.athlete_map_empty_body), style = ZenithType.Body, color = ZenithSpec.Muted)
                        }
                    }
                }
                Spacer(Modifier.height(14.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(copy.attribution, style = ZenithType.Meta.copy(fontSize = 11.sp), color = ZenithSpec.Muted, modifier = Modifier.weight(1f))
                    Spacer(Modifier.width(12.dp))
                    val routesLabel = stringResource(R.string.athlete_map_explore_routes)
                    Box(
                        modifier = Modifier
                            .size(52.dp)
                            .clip(CircleShape)
                            .background(ZenithVolt)
                            .clickable(role = Role.Button, onClick = onOpenRoutes)
                            .semantics { contentDescription = routesLabel }
                            .testTag("map_open_routes"),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(painterResource(DesignR.drawable.ph_navigation_arrow), contentDescription = null, tint = floor, modifier = Modifier.size(22.dp))
                    }
                }
            }
        }
    }
}

/** Equirectangular projection of the public coordinate into the default viewport. */
internal fun project(s: MapSpot, w: Float, h: Float): Offset {
    val b = DefaultMapBox
    val x = ((s.lng - b.west) / (b.east - b.west)).toFloat() * w
    val y = ((b.north - s.lat) / (b.north - b.south)).toFloat() * h
    return Offset(x, y)
}

/** Filter ids stay in English (they match the API); only the chip label is localized. */
@Composable
private fun skillLabel(skill: String): String = when (skill) {
    "ALL" -> stringResource(R.string.athlete_map_all)
    "MASTER" -> stringResource(R.string.athlete_map_skill_master)
    "SECRET" -> stringResource(R.string.athlete_map_skill_secret)
    "BEGINNER" -> stringResource(R.string.athlete_map_skill_beginner)
    "AMATEUR" -> stringResource(R.string.athlete_map_skill_amateur)
    "PRO" -> stringResource(R.string.athlete_map_skill_pro)
    else -> skill.lowercase().replaceFirstChar { it.titlecase() }
}
