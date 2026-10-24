import { NextResponse } from "next/server";
import { communityGate } from "@/lib/spots/route-guards";
import { getCommunity, listPhotos, listReviews } from "@/lib/spots/community";
import { getMapSpotDetail } from "@/lib/spots/map-query";
import { directionsLinks } from "@/lib/spots/directions";

type Ctx = { params: Promise<{ id: string }> };

/** Floating-window payload: public detail + real community state for the signed-in viewer. */
export async function GET(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const g = await communityGate(request, id, { write: false });
  if (!g.ok) return g.response;
  const viewer = g.auth.user.id;
  const [detail, community, reviews, photos] = await Promise.all([
    getMapSpotDetail(id),
    getCommunity(id, viewer),
    listReviews(id, viewer, null),
    listPhotos(id, viewer)
  ]);
  if (!detail) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({
    spot: detail,
    community,
    reviews,
    photos,
    directions: directionsLinks(detail.approxLat, detail.approxLng),
    attribution:
      detail.sourceProvider === "openstreetmap"
        ? { text: "© OpenStreetMap contributors", licence: "ODbL-1.0", url: detail.sourceUrl }
        : detail.sourceUrl
          ? { text: detail.sourceLicence ?? "Fonte", licence: detail.sourceLicence, url: detail.sourceUrl }
          : null
  });
}
