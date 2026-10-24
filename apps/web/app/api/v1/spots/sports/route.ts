import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { SPOT_SPORT_OPTIONS } from "@/lib/spots/spot-sports";
import { SPORT_SOURCE_MAPPINGS } from "@/lib/spots/import/osm-sport-mapping";

/** Active spot sports for the map filters, straight from the canonical registry. */
export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json({
    sports: SPOT_SPORT_OPTIONS.map((s) => ({
      id: s.id,
      label: s.label,
      sourceMapping: SPORT_SOURCE_MAPPINGS[s.id]?.status ?? "UNMAPPED"
    }))
  });
}
