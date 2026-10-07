import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { parseCreateSpot } from "@/lib/spots/create-spot";
import {
  createTrainingSpot,
  getSpotDetail,
  listOwnSpots,
  queryPublicSpots,
} from "@/lib/spots/repository";
import {
  parseCertification,
  parseSkillLevel,
  parseSpotKind,
} from "@/lib/spots/types";

export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (id) {
    const detail = await getSpotDetail(id, auth.user.id);
    if (!detail) {
      return NextResponse.json(
        { error: "not_found", note: "Secret/private spots are never exposed without ownership." },
        { status: 404 }
      );
    }
    return NextResponse.json({
      spot: detail,
      exactCoordinates: detail.exactCoordinates,
    });
  }

  const kind = parseSpotKind(url.searchParams.get("kind"));
  const skill = parseSkillLevel(url.searchParams.get("skill"));
  const certification = parseCertification(url.searchParams.get("certification"));
  if (kind === null || skill === null || certification === null) {
    return NextResponse.json({ error: "invalid_filter" }, { status: 400 });
  }

  const west = num(url.searchParams.get("west"));
  const south = num(url.searchParams.get("south"));
  const east = num(url.searchParams.get("east"));
  const north = num(url.searchParams.get("north"));
  const lat = num(url.searchParams.get("lat"));
  const lng = num(url.searchParams.get("lng"));
  const radiusM = num(url.searchParams.get("radiusM"));
  const sport = url.searchParams.get("sport") ?? undefined;
  const limit = num(url.searchParams.get("limit")) ?? undefined;

  const result = await queryPublicSpots({
    west: west ?? undefined,
    south: south ?? undefined,
    east: east ?? undefined,
    north: north ?? undefined,
    lat: lat ?? undefined,
    lng: lng ?? undefined,
    radiusM: radiusM ?? undefined,
    sport,
    kind,
    skill,
    certification,
    limit,
  });

  const seen = new Set(result.spots.map((spot) => spot.id));
  const own = await listOwnSpots(auth.user.id, sport);
  const spots = [...result.spots];
  for (const spot of own) {
    if (!seen.has(spot.id)) spots.push(spot);
  }

  return NextResponse.json({
    ...result,
    spots,
    note: "Public spots never expose exact coordinates. Secret spots never appear on the shared map. Pending submissions stay off the public list.",
  });
}

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const parsed = parseCreateSpot(b);
  if (!parsed.ok) {
    return NextResponse.json(
      {
        error: parsed.error,
        note:
          parsed.error === "master_requires_verification"
            ? "MASTER cannot be self-asserted."
            : undefined,
      },
      { status: parsed.status }
    );
  }

  const spot = await createTrainingSpot(parsed, auth.user.id);

  if (!spot) {
    return NextResponse.json({ error: "create_failed", source: "unavailable" }, { status: 503 });
  }
  return NextResponse.json({ spot }, { status: 201 });
}

function num(v: string | null): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
