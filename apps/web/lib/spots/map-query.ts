import { pgQuery } from "@/lib/db/pg-pool";
import { sportFilterKeys } from "./spot-sports";
import { assertValidLatLng, toPublicSummary, type SpotQuery, type SpotSummary } from "./types";

/** Extra filters added with migration 044. Every value is validated before it reaches SQL. */
export type MapSpotQuery = SpotQuery & {
  q?: string;
  indoor?: "INDOOR" | "OUTDOOR" | "ALL";
  minRating?: number;
  spotType?: string;
  access?: "PUBLIC" | "ALL";
  offset?: number;
};

export const MAP_QUERY_MAX_LIMIT = 500;

export type MapSpotExtras = {
  sports: string[];
  indoor: boolean | null;
  likeCount: number;
  spotType: string | null;
  sourceProvider: string | null;
  sourceStatus: string | null;
  difficultySystem: string | null;
  difficultyValue: string | null;
  address: string | null;
  website: string | null;
  accessStatus: string | null;
  surface: string | null;
  lastSeenAt: string | null;
};

export type MapSpot = SpotSummary & MapSpotExtras;

export class SchemaNotReadyError extends Error {}

function iso(v: unknown): string | null {
  if (v == null) return null;
  return v instanceof Date ? v.toISOString() : String(v);
}

type Row = Parameters<typeof toPublicSummary>[0] & {
  sports: string[] | null;
  indoor: boolean | null;
  like_count: number | null;
  spot_type: string | null;
  source_provider: string | null;
  source_status: string | null;
  difficulty_system: string | null;
  difficulty_value: string | null;
  address: string | null;
  website: string | null;
  access_status: string | null;
  surface: string | null;
  last_seen_at: Date | string | null;
};

export function rowToMapSpot(r: Row): MapSpot {
  return {
    ...toPublicSummary(r),
    sports: r.sports && r.sports.length ? r.sports : [r.sport_key.toUpperCase()],
    indoor: r.indoor ?? null,
    likeCount: r.like_count ?? 0,
    spotType: r.spot_type ?? null,
    sourceProvider: r.source_provider ?? null,
    sourceStatus: r.source_status ?? null,
    difficultySystem: r.difficulty_system ?? null,
    difficultyValue: r.difficulty_value ?? null,
    address: r.address ?? null,
    website: r.website ?? null,
    accessStatus: r.access_status ?? null,
    surface: r.surface ?? null,
    lastSeenAt: iso(r.last_seen_at)
  };
}

const COLS = `
  p.id, p.name, p.slug, p.sport_key, p.description, p.approx_lat, p.approx_lng, p.difficulty,
  p.skill_level, p.spot_kind, p.certification_status, p.region, p.country, p.surface,
  p.rating_avg, p.review_count, p.permission_required, p.access_warning, p.verified_at,
  p.break_type, p.bottom, p.best_swell, p.best_wind, p.hazards, p.source_url, p.source_licence,
  p.retrieved_at, p.verification_status, p.moderation_state, p.ideal_wave_min_m, p.ideal_wave_max_m,
  p.best_swell_deg, p.best_wind_deg, p.hazard_wave_m, p.hazard_wind_kmh,
  p.indoor, p.like_count, p.source_provider, p.source_status, p.difficulty_system, p.difficulty_value,
  p.address, p.website, p.access_status, p.last_seen_at,
  p.facilities->>'osm_spot_type' AS spot_type,
  (SELECT array_agg(ss.sport_key ORDER BY ss.sport_key) FROM public.training_spot_sports ss WHERE ss.spot_id = p.id) AS sports`;

/** Build the viewport query. Exported for tests (pure: no I/O). */
export function buildMapQuery(q: MapSpotQuery): { sql: string; params: unknown[] } | null {
  const params: unknown[] = [];
  const where: string[] = ["1=1"];
  const push = (v: unknown) => {
    params.push(v);
    return `$${params.length}`;
  };
  if (q.west != null && q.south != null && q.east != null && q.north != null) {
    if (!assertValidLatLng(q.south, q.west) || !assertValidLatLng(q.north, q.east)) return null;
    where.push(`p.approx_lat BETWEEN ${push(q.south)} AND ${push(q.north)}`);
    if (q.west <= q.east) where.push(`p.approx_lng BETWEEN ${push(q.west)} AND ${push(q.east)}`);
    else where.push(`(p.approx_lng >= ${push(q.west)} OR p.approx_lng <= ${push(q.east)})`);
  }
  if (q.sport) {
    const keys = push(sportFilterKeys(q.sport));
    where.push(
      `(upper(p.sport_key) = ANY(${keys}::text[]) OR EXISTS (SELECT 1 FROM public.training_spot_sports s2 WHERE s2.spot_id = p.id AND s2.sport_key = ANY(${keys}::text[])))`
    );
  }
  if (q.kind && q.kind !== "ALL") where.push(`p.spot_kind = ${push(q.kind)}`);
  if (q.certification && q.certification !== "ALL") where.push(`p.certification_status = ${push(q.certification)}`);
  if (q.skill && q.skill !== "ALL") where.push(`p.skill_level = ${push(q.skill)}`);
  if (q.indoor === "INDOOR") where.push(`p.indoor IS TRUE`);
  if (q.indoor === "OUTDOOR") where.push(`p.indoor IS FALSE`);
  if (q.minRating != null && q.minRating > 0) where.push(`p.review_count > 0 AND p.rating_avg >= ${push(Math.min(5, q.minRating))}`);
  if (q.spotType) where.push(`p.facilities->>'osm_spot_type' = ${push(q.spotType)}`);
  if (q.access === "PUBLIC") where.push(`p.access_status = 'PUBLIC'`);
  if (q.q && q.q.trim().length >= 2) {
    const like = push(`%${q.q.trim().slice(0, 80).replace(/[\\%_]/g, (m) => `\\${m}`)}%`);
    where.push(`(p.name ILIKE ${like} OR p.address ILIKE ${like} OR p.region ILIKE ${like})`);
  }
  const limit = Math.min(Math.max(Math.floor(q.limit ?? 300), 1), MAP_QUERY_MAX_LIMIT);
  const offset = Math.min(Math.max(Math.floor(q.offset ?? 0), 0), 10_000);
  let order = "p.review_count DESC, p.name ASC";
  if (q.lat != null && q.lng != null && assertValidLatLng(q.lat, q.lng)) {
    order = `public.fc_haversine_m(p.approx_lat, p.approx_lng, ${push(q.lat)}, ${push(q.lng)}) ASC`;
  }
  const sql = `SELECT ${COLS} FROM public.training_spots_public p WHERE ${where.join(" AND ")}
    ORDER BY ${order}, p.id LIMIT ${push(limit + 1)} OFFSET ${push(offset)}`;
  return { sql, params };
}

export async function queryMapSpots(q: MapSpotQuery): Promise<{ spots: MapSpot[]; hasMore: boolean; nextOffset: number | null }> {
  const built = buildMapQuery(q);
  if (!built) return { spots: [], hasMore: false, nextOffset: null };
  const limit = Math.min(Math.max(Math.floor(q.limit ?? 300), 1), MAP_QUERY_MAX_LIMIT);
  let rows: Row[];
  try {
    rows = await pgQuery<Row>(built.sql, built.params);
  } catch (err) {
    const code = typeof err === "object" && err && "code" in err ? String((err as { code: unknown }).code) : "";
    if (code === "42703" || code === "42P01") throw new SchemaNotReadyError("migration 044 not applied");
    throw err;
  }
  const hasMore = rows.length > limit;
  const page = rows.slice(0, limit).map(rowToMapSpot);
  return { spots: page, hasMore, nextOffset: hasMore ? (q.offset ?? 0) + limit : null };
}

/** Public spot row (for community actions) or null when the spot is not on the public surface. */
export async function getPublicMapSpot(id: string): Promise<MapSpot | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = await pgQuery<Row & { opening_hours: unknown; facilities: unknown }>(
    `SELECT ${COLS}, p.opening_hours, p.facilities FROM public.training_spots_public p WHERE p.id = $1 LIMIT 1`,
    [id]
  );
  return rows[0] ? rowToMapSpot(rows[0]) : null;
}

/** Detail extras (opening hours, facilities) for the floating window. */
export async function getMapSpotDetail(id: string): Promise<(MapSpot & { openingHours: string | null; facilities: Record<string, unknown>; description: string }) | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = await pgQuery<Row & { opening_hours: { osm?: string } | null; facilities: Record<string, unknown> | null; description: string | null }>(
    `SELECT ${COLS}, p.opening_hours, p.facilities FROM public.training_spots_public p WHERE p.id = $1 LIMIT 1`,
    [id]
  );
  const r = rows[0];
  if (!r) return null;
  return {
    ...rowToMapSpot(r),
    openingHours: typeof r.opening_hours?.osm === "string" ? r.opening_hours.osm : null,
    facilities: r.facilities ?? {},
    description: r.description ?? ""
  };
}
