import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { loadSpotConditions } from "@/lib/spots/conditions";
import { EMPTY_IDEALS, type SpotIdeals } from "@/lib/spots/condition-rules";
import { getSpotDetail } from "@/lib/spots/repository";
import { assertValidLatLng } from "@/lib/spots/types";

export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  let lat = num(url.searchParams.get("lat"));
  let lng = num(url.searchParams.get("lng"));
  let ideals: SpotIdeals = EMPTY_IDEALS;

  if (id) {
    const spot = await getSpotDetail(id, auth.user.id);
    if (!spot) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    lat = spot.approxLat;
    lng = spot.approxLng;
    ideals = {
      idealWaveMinM: spot.idealWaveMinM,
      idealWaveMaxM: spot.idealWaveMaxM,
      bestSwellDeg: spot.bestSwellDeg,
      bestWindDeg: spot.bestWindDeg,
      hazardWaveM: spot.hazardWaveM,
      hazardWindKmh: spot.hazardWindKmh
    };
  }

  if (lat == null || lng == null || !assertValidLatLng(lat, lng)) {
    return NextResponse.json({ error: "invalid_coordinates" }, { status: 400 });
  }

  const conditions = await loadSpotConditions({ lat, lng, ideals });
  return NextResponse.json({
    conditions,
    source: "open-meteo",
    note: "Wave and wind come from Open-Meteo. A quality label needs sourced ideals on the spot. Stale or missing forecasts are UNAVAILABLE."
  });
}

function num(value: string | null): number | null {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
