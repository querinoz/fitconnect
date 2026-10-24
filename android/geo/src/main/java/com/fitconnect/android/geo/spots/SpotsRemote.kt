package com.fitconnect.android.geo.spots

import com.fitconnect.android.foundation.common.AppError
import com.fitconnect.android.foundation.common.AppResult
import com.fitconnect.android.foundation.network.ApiClient
import org.json.JSONArray
import org.json.JSONObject
import java.net.URLEncoder
import java.util.Locale

/**
 * Real spots from the FitConnect API (`/api/v1/spots…`). Public DTOs only carry the public
 * (approximate) coordinate; Secret Spot exact coordinates never reach the client.
 * Nothing here invents spots, ratings or comments: empty/failed responses stay empty.
 */
data class MapSpot(
    val id: String,
    val name: String,
    val sportKey: String,
    val sports: List<String>,
    val lat: Double,
    val lng: Double,
    val region: String?,
    /** Null when the spot has no reviews (UI shows "Sem avaliações", never 0). */
    val ratingAvg: Double?,
    val reviewCount: Int,
    val likeCount: Int,
    val indoor: Boolean?,
    val difficultyValue: String?,
    val accessStatus: String?,
    val sourceUrl: String?,
    val sourceLicence: String?,
    val distanceM: Double?,
)

data class SpotReview(val id: String, val rating: Int?, val comment: String?, val createdAt: String, val mine: Boolean)

data class SpotCommunity(
    val ratingAvg: Double?,
    val reviewCount: Int,
    val likeCount: Int,
    val photoCount: Int,
    val liked: Boolean,
    val myReview: SpotReview?,
)

data class BBox(val south: Double, val west: Double, val north: Double, val east: Double) {
    fun contains(lat: Double, lng: Double) = lat in south..north && lng in west..east
}

object SpotsJson {
    private fun JSONObject.strOrNull(k: String): String? = if (isNull(k) || !has(k)) null else optString(k).ifBlank { null }
    private fun JSONObject.dblOrNull(k: String): Double? = if (isNull(k) || !has(k)) null else optDouble(k).takeUnless { it.isNaN() }
    private fun JSONObject.boolOrNull(k: String): Boolean? = if (isNull(k) || !has(k)) null else optBoolean(k)

    fun parseSpots(body: String): List<MapSpot> {
        val arr = JSONObject(body).optJSONArray("spots") ?: return emptyList()
        return buildList {
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                val lat = o.dblOrNull("approxLat") ?: continue
                val lng = o.dblOrNull("approxLng") ?: continue
                if (lat !in -90.0..90.0 || lng !in -180.0..180.0) continue
                val sport = o.optString("sportKey").uppercase(Locale.ROOT)
                val sports = o.optJSONArray("sports")?.let { a -> (0 until a.length()).map { a.optString(it) }.filter { it.isNotBlank() } }
                    ?.ifEmpty { null } ?: listOf(sport)
                val reviews = o.optInt("reviewCount", 0)
                add(
                    MapSpot(
                        id = o.getString("id"),
                        name = o.optString("name").trim(),
                        sportKey = sport,
                        sports = sports,
                        lat = lat,
                        lng = lng,
                        region = o.strOrNull("region"),
                        ratingAvg = if (reviews > 0) o.dblOrNull("ratingAvg") else null,
                        reviewCount = reviews,
                        likeCount = o.optInt("likeCount", 0),
                        indoor = o.boolOrNull("indoor"),
                        difficultyValue = o.strOrNull("difficultyValue"),
                        accessStatus = o.strOrNull("accessStatus"),
                        sourceUrl = o.strOrNull("sourceUrl"),
                        sourceLicence = o.strOrNull("sourceLicence"),
                        distanceM = o.dblOrNull("distanceM"),
                    ),
                )
            }
        }
    }

    fun parseReview(o: JSONObject?): SpotReview? = o?.let {
        SpotReview(
            id = it.optString("id"),
            rating = if (it.isNull("rating")) null else it.optInt("rating"),
            comment = it.strOrNull("comment"),
            createdAt = it.optString("createdAt"),
            mine = it.optBoolean("mine"),
        )
    }

    fun parseCommunity(body: String): SpotCommunity {
        val o = JSONObject(body).let { it.optJSONObject("community") ?: it }
        val count = o.optInt("reviewCount", 0)
        return SpotCommunity(
            ratingAvg = if (count > 0) o.dblOrNull("ratingAvg") else null,
            reviewCount = count,
            likeCount = o.optInt("likeCount", 0),
            photoCount = o.optInt("photoCount", 0),
            liked = o.optBoolean("liked", false),
            myReview = parseReview(o.optJSONObject("myReview")),
        )
    }

    fun parseReviews(body: String): Pair<List<SpotReview>, String?> {
        val o = JSONObject(body)
        val arr = o.optJSONArray("reviews") ?: JSONArray()
        val list = (0 until arr.length()).mapNotNull { parseReview(arr.optJSONObject(it)) }
        return list to o.strOrNull("nextCursor")
    }
}

object SpotRules {
    const val COMMENT_MAX = 280

    /** Mirrors the server: whole stars 0..5 and/or a comment up to 280 chars; at least one. */
    fun validateReview(rating: Int?, comment: String?): String? {
        val c = comment?.trim().orEmpty()
        if (rating == null && c.isEmpty()) return "empty_review"
        if (rating != null && rating !in 0..5) return "invalid_rating"
        if (c.length > COMMENT_MAX) return "comment_too_long"
        return null
    }

    fun reviewBody(rating: Int?, comment: String?): String = JSONObject().apply {
        put("rating", rating ?: JSONObject.NULL)
        put("comment", comment?.trim()?.ifEmpty { null } ?: JSONObject.NULL)
    }.toString()

    /** Destination-only Google Maps universal link; the user's origin is never sent. */
    fun directionsUrl(lat: Double, lng: Double, mode: String = "walking"): String? {
        if (lat !in -90.0..90.0 || lng !in -180.0..180.0) return null
        val dest = URLEncoder.encode(String.format(Locale.ROOT, "%.6f,%.6f", lat, lng), "UTF-8")
        return "https://www.google.com/maps/dir/?api=1&destination=$dest&travelmode=$mode"
    }

    fun spotsPath(box: BBox, sport: String?, limit: Int = 300): String {
        val sb = StringBuilder("/api/v1/spots?")
        sb.append(String.format(Locale.ROOT, "south=%.5f&west=%.5f&north=%.5f&east=%.5f", box.south, box.west, box.north, box.east))
        if (!sport.isNullOrBlank() && sport != "ALL") sb.append("&sport=").append(URLEncoder.encode(sport, "UTF-8"))
        sb.append("&limit=").append(limit.coerceIn(1, 500))
        return sb.toString()
    }

    private val UUID = Regex("^[0-9a-fA-F-]{36}$")
    fun safeId(id: String): String? = id.takeIf { UUID.matches(it) }
}

class SpotsRemote(private val api: () -> ApiClient) {
    suspend fun spots(box: BBox, sport: String?): AppResult<List<MapSpot>> =
        when (val r = api().get(SpotRules.spotsPath(box, sport))) {
            is AppResult.Err -> r
            is AppResult.Ok -> runCatching { AppResult.Ok(SpotsJson.parseSpots(r.value)) }
                .getOrElse { AppResult.Err(AppError.Unexpected("spots_parse")) }
        }

    suspend fun community(id: String): AppResult<SpotCommunity> {
        val sid = SpotRules.safeId(id) ?: return AppResult.Err(AppError.Unexpected("bad_id"))
        return when (val r = api().get("/api/v1/spots/$sid/community")) {
            is AppResult.Err -> r
            is AppResult.Ok -> AppResult.Ok(SpotsJson.parseCommunity(r.value))
        }
    }

    suspend fun reviews(id: String): AppResult<List<SpotReview>> {
        val sid = SpotRules.safeId(id) ?: return AppResult.Err(AppError.Unexpected("bad_id"))
        return when (val r = api().get("/api/v1/spots/$sid/reviews")) {
            is AppResult.Err -> r
            is AppResult.Ok -> AppResult.Ok(SpotsJson.parseReviews(r.value).first)
        }
    }

    suspend fun setLike(id: String, on: Boolean): AppResult<Unit> {
        val sid = SpotRules.safeId(id) ?: return AppResult.Err(AppError.Unexpected("bad_id"))
        val r = if (on) api().post("/api/v1/spots/$sid/like", "{}") else api().delete("/api/v1/spots/$sid/like")
        return when (r) { is AppResult.Err -> r; is AppResult.Ok -> AppResult.Ok(Unit) }
    }

    suspend fun saveReview(id: String, rating: Int?, comment: String?): AppResult<SpotCommunity> {
        val sid = SpotRules.safeId(id) ?: return AppResult.Err(AppError.Unexpected("bad_id"))
        SpotRules.validateReview(rating, comment)?.let { return AppResult.Err(AppError.Unexpected(it)) }
        return when (val r = api().put("/api/v1/spots/$sid/review", SpotRules.reviewBody(rating, comment))) {
            is AppResult.Err -> r
            is AppResult.Ok -> AppResult.Ok(SpotsJson.parseCommunity(r.value))
        }
    }
}
