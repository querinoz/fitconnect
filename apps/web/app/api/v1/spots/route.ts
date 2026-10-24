import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { parseCreateSpot } from "@/lib/spots/create-spot";
import {
  createTrainingSpot,
  getSpotDetail,
  listOwnSpots,
  queryPublicSpots,
} from "@/lib/spots/repository";
import { queryMapSpots, SchemaNotReadyError } from "@/lib/spots/map-query";
import { getPgPool } from "@/lib/db/pg-pool";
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

  const indoorRaw = (url.searchParams.get("indoor") ?? "ALL").toUpperCase();
  const indoor = indoorRaw === "INDOOR" || indoorRaw === "OUTDOOR" ? indoorRaw : "ALL";
  const minRating = num(url.searchParams.get("minRating"));
  const offset = num(url.searchParams.get("offset"));
  const q = url.searchParams.get("q") ?? undefined;
  const spotType = url.searchParams.get("type") ?? undefined;
  if ((minRating != null && (minRating < 0 || minRating > 5)) || (spotType && !/^[A-Z_]{2,32}$/.test(spotType))) {
    return NextResponse.json({ error: "invalid_filter" }, { status: 400 });
  }

  // 044 surface: multi-sport, indoor/outdoor, real ratings, search, pagination.
  if (getPgPool()) {
  try {
    const page = await queryMapSpots({
      west: west ?? undefined,
      south: south ?? undefined,
      east: east ?? undefined,
      north: north ?? undefined,
      lat: lat ?? undefined,
      lng: lng ?? undefined,
      sport,
      kind,
      skill,
      certification,
      limit,
      q,
      indoor,
      minRating: minRating ?? undefined,
      spotType,
      access: url.searchParams.get("access") === "PUBLIC" ? "PUBLIC" : "ALL",
      offset: offset ?? undefined
    });
    const seenIds = new Set(page.spots.map((spot) => spot.id));
    const ownSpots = await listOwnSpots(auth.user.id, sport);
    const merged: Array<(typeof page.spots)[number] | (typeof ownSpots)[number]> = [...page.spots];
    for (const spot of ownSpots) if (!seenIds.has(spot.id)) merged.push(spot);
    return NextResponse.json({
      spots: merged,
      source: page.spots.length || ownSpots.length ? "postgres" : "empty",
      hasMore: page.hasMore,
      nextOffset: page.nextOffset,
      exactCoordinates: "never",
      secretSpots: "never_auto_exposed",
      attribution: "Spot data © OpenStreetMap contributors (ODbL) where marked; community content © FitConnect users",
      note: "Public spots never expose exact coordinates. Secret spots never appear on the shared map. Pending submissions stay off the public list."
    });
  } catch (err) {
    // Pre-044 schema or a transient failure: the legacy query below answers (or reports "unavailable").
    void (err instanceof SchemaNotReadyError);
  }
  }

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
