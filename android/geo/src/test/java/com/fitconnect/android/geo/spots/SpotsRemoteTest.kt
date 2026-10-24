package com.fitconnect.android.geo.spots

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class SpotsRemoteTest {
    private val body = """
        {"spots":[
          {"id":"11111111-1111-1111-1111-111111111111","name":"Pavilhão","sportKey":"basketball","sports":["BASKETBALL","VOLLEYBALL"],
           "approxLat":38.71,"approxLng":-9.14,"ratingAvg":null,"reviewCount":0,"likeCount":2,"indoor":true,
           "sourceUrl":"https://www.openstreetmap.org/way/1","sourceLicence":"ODbL-1.0","exactLat":null,"exactLng":null},
          {"id":"bad","name":"Fora","sportKey":"RUNNING","approxLat":999,"approxLng":0},
          {"id":"22222222-2222-2222-2222-222222222222","name":"Muro","sportKey":"CLIMBING","approxLat":38.8,"approxLng":-9.3,"ratingAvg":4.5,"reviewCount":2}
        ]}
    """.trimIndent()

    @Test fun parsesRealSpotsAndDropsInvalidCoordinates() {
        val spots = SpotsJson.parseSpots(body)
        assertEquals(2, spots.size)
        assertEquals(listOf("BASKETBALL", "VOLLEYBALL"), spots[0].sports)
        assertEquals(true, spots[0].indoor)
        assertEquals(listOf("CLIMBING"), spots[1].sports)
    }

    @Test fun noReviewsMeansNullRatingNotZero() {
        val spots = SpotsJson.parseSpots(body)
        assertNull(spots[0].ratingAvg)
        assertEquals(4.5, spots[1].ratingAvg!!, 0.0001)
        val c = SpotsJson.parseCommunity("""{"ratingAvg":0,"reviewCount":0,"likeCount":0,"photoCount":0,"liked":false,"myReview":null}""")
        assertNull(c.ratingAvg)
        assertNull(c.myReview)
    }

    @Test fun emptyOrMissingListStaysEmpty() {
        assertTrue(SpotsJson.parseSpots("{}").isEmpty())
        assertTrue(SpotsJson.parseReviews("""{"reviews":[],"nextCursor":null}""").first.isEmpty())
    }

    @Test fun reviewRulesMirrorServer() {
        assertNull(SpotRules.validateReview(0, null))
        assertNull(SpotRules.validateReview(5, "Bom"))
        assertNull(SpotRules.validateReview(null, "Só comentário"))
        assertEquals("empty_review", SpotRules.validateReview(null, "  "))
        assertEquals("invalid_rating", SpotRules.validateReview(6, null))
        assertEquals("comment_too_long", SpotRules.validateReview(3, "x".repeat(281)))
        assertTrue(SpotRules.reviewBody(4, " ok ").contains("\"comment\":\"ok\""))
    }

    @Test fun directionsAreDestinationOnly() {
        val url = SpotRules.directionsUrl(38.7, -9.1)!!
        assertTrue(url.contains("destination=38.700000%2C-9.100000"))
        assertFalse(url.contains("origin"))
        assertNull(SpotRules.directionsUrl(91.0, 0.0))
    }

    @Test fun spotsPathIsBoundedAndEncoded() {
        val p = SpotRules.spotsPath(BBox(38.6, -9.3, 38.8, -9.0), "CLIMBING", 9999)
        assertTrue(p.startsWith("/api/v1/spots?south=38.60000&west=-9.30000"))
        assertTrue(p.endsWith("&sport=CLIMBING&limit=500"))
        assertFalse(SpotRules.spotsPath(BBox(0.0, 0.0, 1.0, 1.0), "ALL").contains("sport="))
        assertNull(SpotRules.safeId("../../admin"))
    }
}
