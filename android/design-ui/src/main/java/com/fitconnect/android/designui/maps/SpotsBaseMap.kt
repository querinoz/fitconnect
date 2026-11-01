package com.fitconnect.android.designui.maps

import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import com.fitconnect.android.design.EliteSurfaceColors
import org.maplibre.android.MapLibre
import org.maplibre.android.camera.CameraUpdateFactory
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.geometry.LatLngBounds
import org.maplibre.android.maps.MapLibreMapOptions
import org.maplibre.android.maps.MapView
import org.maplibre.android.maps.Style

/**
 * Static MapLibre basemap (OpenFreeMap dark, keyless) fitted to a bbox. Pan/pinch-zoom enabled; taps are forwarded via [onTap] so the
 * caller keeps its own pin overlay + tap handling; [onProjector] hands back a lat/lng -> pixel
 * projection once the style is loaded and the camera is fitted (null on failure -> caller keeps canvas).
 */
@Composable
fun SpotsBaseMap(
    south: Double,
    west: Double,
    north: Double,
    east: Double,
    modifier: Modifier = Modifier,
    onTap: (Offset) -> Unit = {},
    onProjector: (((Double, Double) -> Offset)?) -> Unit,
) {
    val boundsKey = listOf(south, west, north, east)
    var mapRef by remember { mutableStateOf<org.maplibre.android.maps.MapLibreMap?>(null) }
    androidx.compose.runtime.LaunchedEffect(boundsKey, mapRef) {
        val m = mapRef ?: return@LaunchedEffect
        val b = LatLngBounds.Builder().include(LatLng(south, west)).include(LatLng(north, east)).build()
        m.animateCamera(CameraUpdateFactory.newLatLngBounds(b, 24), 600)
    }
    val lifecycleOwner = LocalLifecycleOwner.current
    var mapView by remember { mutableStateOf<MapView?>(null) }
    // Tab/nav transitions detach+reattach the view right after first composition, which disconnects
    // the TextureView before MapLibre posts onMapReady (map never initialises). Mount after it settles.
    var settled by remember { mutableStateOf(false) }
    androidx.compose.runtime.LaunchedEffect(Unit) { kotlinx.coroutines.delay(700); settled = true }
    if (settled) AndroidView(
        modifier = modifier.testTag("map_basemap"),
        factory = { ctx ->
            runCatching { MapLibre.getInstance(ctx.applicationContext) }
            val options = MapLibreMapOptions.createFromAttributes(ctx)
                .foregroundLoadColor((EliteSurfaceColors.FLOOR and 0xFFFFFFFFL).toInt())
                .textureMode(true)
            MapView(ctx, options).also { view ->
                mapView = view
                view.onCreate(null)
                view.addOnDidFailLoadingMapListener { msg -> android.util.Log.w("SpotsBaseMap", "style failed: $msg"); onProjector(null) }
                view.addOnDidFinishLoadingStyleListener { android.util.Log.i("SpotsBaseMap", "style loaded") }
                android.util.Log.i("SpotsBaseMap", "mapview created")
                view.getMapAsync { map ->
                    android.util.Log.i("SpotsBaseMap", "map ready")
                    map.uiSettings.setAllGesturesEnabled(true)
                    map.uiSettings.isRotateGesturesEnabled = false
                    map.uiSettings.isTiltGesturesEnabled = false
                    map.addOnMapClickListener { ll -> val p = map.projection.toScreenLocation(ll); onTap(Offset(p.x, p.y)); false }
                    map.uiSettings.isAttributionEnabled = true
                    map.uiSettings.isLogoEnabled = false
                    map.setStyle(Style.Builder().fromUri(FitConnectMapStyles.OPENFREEMAP_DARK)) {
                        val bounds = LatLngBounds.Builder()
                            .include(LatLng(south, west))
                            .include(LatLng(north, east))
                            .build()
                        android.util.Log.i("SpotsBaseMap", "setStyle callback")
                        fun publish() {
                            onProjector { lat, lng ->
                                val p = map.projection.toScreenLocation(LatLng(lat, lng))
                                Offset(p.x, p.y)
                            }
                        }
                        map.addOnCameraIdleListener { publish() }
                        map.addOnCameraMoveListener { publish() }
                        mapRef = map
                        view.post {
                            map.moveCamera(CameraUpdateFactory.newLatLngBounds(bounds, 0))
                            publish()
                        }
                    }
                }
            }
        },
    )
    DisposableEffect(lifecycleOwner, mapView) {
        val view = mapView ?: return@DisposableEffect onDispose { }
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_START -> view.onStart()
                Lifecycle.Event.ON_RESUME -> view.onResume()
                Lifecycle.Event.ON_PAUSE -> view.onPause()
                Lifecycle.Event.ON_STOP -> view.onStop()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        android.util.Log.i("SpotsBaseMap", "lifecycle start")
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
        }
    }
    // Destroy only when the composable leaves composition; lifecycle-owner swaps (nav transitions)
    // must not tear the MapView down, or getMapAsync never fires and tiles never render.
    DisposableEffect(mapView) {
        val view = mapView ?: return@DisposableEffect onDispose { }
        onDispose { view.onPause(); view.onStop(); view.onDestroy() }
    }
}