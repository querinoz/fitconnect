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
    val ctx = androidx.compose.ui.platform.LocalContext.current
    var centerLat by remember { mutableStateOf((DefaultMapBox.south + DefaultMapBox.north) / 2) }
    var centerLng by remember { mutableStateOf((DefaultMapBox.west + DefaultMapBox.east) / 2) }
    var radiusKm by remember { mutableStateOf(10f) }
    var hasFix by remember { mutableStateOf(false) }
    fun readLocation() {
        val ok = androidx.core.content.ContextCompat.checkSelfPermission(ctx, android.Manifest.permission.ACCESS_FINE_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED ||
            androidx.core.content.ContextCompat.checkSelfPermission(ctx, android.Manifest.permission.ACCESS_COARSE_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED
        if (!ok) return
        val lm = ctx.getSystemService(android.content.Context.LOCATION_SERVICE) as android.location.LocationManager
        @Suppress("MissingPermission")
        val loc = runCatching { lm.getProviders(true).mapNotNull { lm.getLastKnownLocation(it) }.maxByOrNull { it.time } }.getOrNull()
        if (loc != null) { centerLat = loc.latitude; centerLng = loc.longitude; hasFix = true }
        else runCatching {
            @Suppress("MissingPermission")
            lm.getProviders(true).filter { it != android.location.LocationManager.PASSIVE_PROVIDER }.forEach { p ->
                @Suppress("MissingPermission")
                lm.requestSingleUpdate(p, { l -> centerLat = l.latitude; centerLng = l.longitude; hasFix = true }, android.os.Looper.getMainLooper())
            }
        }
    }
    val permLauncher = androidx.activity.compose.rememberLauncherForActivityResult(
        androidx.activity.result.contract.ActivityResultContracts.RequestMultiplePermissions(),
    ) { readLocation() }
    LaunchedEffect(Unit) {
        readLocation()
        if (!hasFix) permLauncher.launch(arrayOf(android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION))
    }
    val radiusBox = remember(centerLat, centerLng, radiusKm) { radiusBBox(centerLat, centerLng, radiusKm.toDouble()) }

    LaunchedEffect(kindFilter, skillFilter, radiusBox) {
        loadState = "LOADING"
        if (container.platform.sessionStore.snapshot().isLocalDemo) {
            spots = emptyList(); loadState = "DEMO"; return@LaunchedEffect
        }
        var path = SpotRules.spotsPath(radiusBox, apiSportFor(kindFilter), 300)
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
    val visible = remember(spots, query, centerLat, centerLng, radiusKm) {
        val q = query.trim()
        val inR = spots.filter { distanceKm(centerLat, centerLng, it.lat, it.lng) <= radiusKm }
        if (q.length < 2) inR else inR.filter { it.name.contains(q, ignoreCase = true) }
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
            south = radiusBox.south, west = radiusBox.west, north = radiusBox.north, east = radiusBox.east,
            modifier = Modifier.fillMaxSize(),
            onTap = { tap ->
                val pr = projector
                if (pr != null) {
                    val hit = visible.minByOrNull { s -> val p = pr(s.lat, s.lng); (p.x - tap.x) * (p.x - tap.x) + (p.y - tap.y) * (p.y - tap.y) }
                    if (hit != null) {
                        val p = pr(hit.lat, hit.lng)
                        val d2 = (p.x - tap.x) * (p.x - tap.x) + (p.y - tap.y) * (p.y - tap.y)
                        val tol = 28f * ctx.resources.displayMetrics.density
                        if (d2 < tol * tol) selected = hit
                    }
                }
            },
            onProjector = { projector = it },
        )
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .testTag("map_canvas")
        ) {
            if (projector == null) drawRect(Color(0xFF0A0F18))
            val step = 48.dp.toPx()
            val line = Color.White.copy(alpha = 0.035f)
            var x = if (projector != null) size.width else 0f
            while (x < size.width) { drawLine(line, Offset(x, 0f), Offset(x, size.height), 1f); x += step }
            var y = if (projector != null) size.height else 0f
            while (y < size.height) { drawLine(line, Offset(0f, y), Offset(size.width, y), 1f); y += step }
            projector?.let { pr ->
                val cpt = pr(centerLat, centerLng)
                val edge = pr(centerLat + radiusKm / 111.0, centerLng)
                val rad = kotlin.math.abs(cpt.y - edge.y)
                drawCircle(pinColor.copy(alpha = 0.08f), radius = rad, center = cpt)
                drawCircle(pinColor.copy(alpha = 0.6f), radius = rad, center = cpt, style = Stroke(width = 1.5.dp.toPx()))
                drawCircle(Color(0xFF4FA3FF), radius = 7.dp.toPx(), center = cpt)
                drawCircle(Color.White, radius = 7.dp.toPx(), center = cpt, style = Stroke(width = 2.dp.toPx()))
            }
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
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = ZenithSpec.Gutter - 6.dp, vertical = 6.dp).zenithGlass(shape = RoundedCornerShape(18.dp)).padding(horizontal = 12.dp).testTag("map_radius"),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    stringResource(R.string.athlete_map_radius_km, radiusKm.toInt()),
                    style = ZenithType.Meta.copy(fontSize = 13.sp, fontWeight = FontWeight.Medium),
                    color = ZenithOnSurface,
                    modifier = Modifier.width(78.dp),
                )
                androidx.compose.material3.Slider(
                    value = radiusKm,
                    onValueChange = { radiusKm = it.coerceIn(1f, 50f) },
                    valueRange = 1f..50f,
                    modifier = Modifier.weight(1f).testTag("map_radius_slider"),
                    colors = androidx.compose.material3.SliderDefaults.colors(thumbColor = ZenithVolt, activeTrackColor = ZenithVolt),
                )
                Text(
                    if (hasFix) "\uD83D\uDCCD Eu" else "\uD83D\uDCCD GPS",
                    style = ZenithType.Meta.copy(fontSize = 12.sp),
                    color = if (hasFix) ZenithVolt else ZenithSpec.Muted,
                    modifier = Modifier.clip(RoundedCornerShape(50)).clickable {
                        readLocation()
                        if (!hasFix) permLauncher.launch(arrayOf(android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION))
                    }.padding(horizontal = 10.dp, vertical = 8.dp).testTag("map_locate_me"),
                )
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


/** Square bbox around a center that contains a circle of [km]. */
internal fun radiusBBox(lat: Double, lng: Double, km: Double): BBox {
    val dLat = km / 111.0
    val dLng = km / (111.0 * kotlin.math.cos(Math.toRadians(lat)).coerceAtLeast(0.01))
    return BBox(south = lat - dLat, west = lng - dLng, north = lat + dLat, east = lng + dLng)
}

/** Haversine distance in km. */
internal fun distanceKm(lat1: Double, lng1: Double, lat2: Double, lng2: Double): Double {
    val r = 6371.0
    val dLat = Math.toRadians(lat2 - lat1); val dLng = Math.toRadians(lng2 - lng1)
    val a = kotlin.math.sin(dLat / 2).let { it * it } + kotlin.math.cos(Math.toRadians(lat1)) * kotlin.math.cos(Math.toRadians(lat2)) * kotlin.math.sin(dLng / 2).let { it * it }
    return 2 * r * kotlin.math.asin(kotlin.math.sqrt(a))
}