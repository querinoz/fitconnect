import { NextResponse } from "next/server";
import { communityGate } from "@/lib/spots/route-guards";
import { getPublicMapSpot } from "@/lib/spots/map-query";
import { WEBCAM_RELEVANT_SPORTS, webcamProviderFromEnv } from "@/lib/spots/webcams";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Nearby webcams (server-side key). Fresh lookup per request because image tokens expire.
 * Never fails the spot card: missing key / no results / provider errors return a status.
 */
export async function GET(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const g = await communityGate(request, id, { write: false });
  if (!g.ok) return g.response;
  const spot = await getPublicMapSpot(id);
  if (!spot) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (spot.indoor === true || !spot.sports.some((s) => WEBCAM_RELEVANT_SPORTS.has(s))) {
    return NextResponse.json({ status: "NOT_RELEVANT", webcams: [], provider: null });
  }
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 6000);
  try {
    const result = await webcamProviderFromEnv().nearby(spot.approxLat, spot.approxLng, 15, ac.signal);
    return NextResponse.json(result, { headers: { "cache-control": "private, max-age=300" } });
  } finally {
    clearTimeout(timer);
  }
}
