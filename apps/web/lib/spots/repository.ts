import { pgQuery } from "@/lib/db/pg-pool";
import { getPgPool } from "@/lib/db/pg-pool";
import { ownedDetailCoordinates, type ParsedCreateSpot } from "./create-spot";
import { sportFilterKeys } from "./spot-sports";
import {
  assertValidLatLng,
  toPublicSummary,
  type SpotDetail,
  type SpotKind,
  type SpotQuery,
  type SpotSummary,
} from "./types";

const SPOT_ATTRS = `
  break_type, bottom, best_swell, best_wind, hazards,
  source_url, source_licence, retrieved_at, verification_status, moderation_state,
  ideal_wave_min_m, ideal_wave_max_m, best_swell_deg, best_wind_deg,
  hazard_wave_m, hazard_wind_kmh
`;

function pgCode(err: unknown): string {
  return typeof err === "object" && err !== null && "code" in err
    ? String((err as { code: unknown }).code)
    : "";
}

type SpotRow = {
  id: string;
  name: string;
  slug: string | null;
  sport_key: string;
  description: string;
  approx_lat: number;
  approx_lng: number;
  difficulty: string | null;
  skill_level: string | null;
  spot_kind: string | null;
  certification_status: string | null;
  region: string | null;
  country: string | null;
  surface: string | null;
  best_time: string | null;
  facilities: Record<string, unknown> | null;
  training_types: string[] | null;
  equipment: string[] | null;
  safety_notes: string | null;
  landowner_restriction: boolean | null;
  parking: string | null;
  public_transport: string | null;
  access_status: string | null;
  permission_required: boolean | null;
  access_warning: string | null;
  verified_by: string | null;
  verified_at: Date | string | null;
  rating_avg: number | null;
  review_count: number | null;
  photo_count: number | null;
  distance_m?: number | null;
  creator_id?: string;
  exact_lat?: number | null;
  exact_lng?: number | null;
  is_secret?: boolean | null;
  break_type?: string | null;
  bottom?: string | null;
  best_swell?: string | null;
  best_wind?: string | null;
  hazards?: string | null;
  source_url?: string | null;
  source_licence?: string | null;
  retrieved_at?: Date | string | null;
  verification_status?: string | null;
  moderation_state?: string | null;
  ideal_wave_min_m?: number | null;
  ideal_wave_max_m?: number | null;
  best_swell_deg?: number | null;
  best_wind_deg?: number | null;
  hazard_wave_m?: number | null;
  hazard_wind_kmh?: number | null;
};

function clampLimit(n: number | undefined): number {
  if (!n || !Number.isFinite(n)) return 80;
  return Math.min(Math.max(Math.floor(n), 1), 1000);
}

/**
 * Query public spots for map viewport / radius.
 * Never returns SECRET rows or exact coordinates.
 */
export async function queryPublicSpots(q: SpotQuery): Promise<{
  spots: SpotSummary[];
  source: "postgres" | "unavailable" | "empty";
  exactCoordinates: "never";
  secretSpots: "never_auto_exposed";
}> {
  const pool = getPgPool();
  if (!pool) {
    // No direct Postgres (e.g. local APP_ENV=demo without DATABASE_URL): read the public,
    // coarse-coordinate view through the tier-selected Supabase client (RLS-public, read-only).
    const viaRest = await queryPublicSpotsViaSupabase(q);
    if (viaRest) return viaRest;
    return {
      spots: [],
      source: "unavailable",
      exactCoordinates: "never",
      secretSpots: "never_auto_exposed",
    };
  }

  const limit = clampLimit(q.limit);
  const params: unknown[] = [];
  const where: string[] = ["1=1"];

  if (q.west != null && q.south != null && q.east != null && q.north != null) {
    if (
      !assertValidLatLng(q.south, q.west) ||
      !assertValidLatLng(q.north, q.east)
    ) {
      return {
        spots: [],
        source: "empty",
        exactCoordinates: "never",
        secretSpots: "never_auto_exposed",
      };
    }
    params.push(q.south, q.north, q.west, q.east);
    const i = params.length;
    where.push(
      `approx_lat BETWEEN $${i - 3} AND $${i - 2} AND approx_lng BETWEEN $${i - 1} AND $${i}`
    );
  }

  if (q.lat != null && q.lng != null && q.radiusM != null && q.radiusM > 0) {
    if (!assertValidLatLng(q.lat, q.lng)) {
      return {
        spots: [],
        source: "empty",
        exactCoordinates: "never",
        secretSpots: "never_auto_exposed",
      };
    }
    params.push(q.lat, q.lng, q.radiusM);
    const i = params.length;
    where.push(
      `public.fc_haversine_m(approx_lat, approx_lng, $${i - 2}, $${i - 1}) <= $${i}`
    );
  }

  if (q.sport) {
    const keys = sportFilterKeys(q.sport);
    params.push(keys);
    where.push(`upper(sport_key) = ANY($${params.length}::text[])`);
  }
  if (q.kind && q.kind !== "ALL") {
    params.push(q.kind);
    where.push(`spot_kind = $${params.length}`);
  }
  if (q.certification && q.certification !== "ALL") {
    params.push(q.certification);
    where.push(`certification_status = $${params.length}`);
  }
  if (q.skill && q.skill !== "ALL") {
    params.push(q.skill);
    where.push(`skill_level = $${params.length}`);
  }

  const distanceSelect =
    q.lat != null && q.lng != null && assertValidLatLng(q.lat, q.lng)
      ? (() => {
          params.push(q.lat, q.lng);
          const i = params.length;
          return `public.fc_haversine_m(approx_lat, approx_lng, $${i - 1}, $${i}) AS distance_m`;
        })()
      : "NULL::double precision AS distance_m";

  params.push(limit);
  const sql = `
    SELECT
      id, name, slug, sport_key, description,
      approx_lat, approx_lng, difficulty, skill_level, spot_kind,
      certification_status, region, country, surface, best_time,
      facilities, training_types, equipment, safety_notes,
      landowner_restriction, parking, public_transport, access_status,
      permission_required, access_warning, verified_by, verified_at,
      rating_avg, review_count, photo_count,
      ${SPOT_ATTRS},
      ${distanceSelect}
    FROM public.training_spots_public
    WHERE ${where.join(" AND ")}
    ORDER BY ${q.lat != null ? "distance_m ASC NULLS LAST," : ""} updated_at DESC
    LIMIT $${params.length}
  `;

  try {
    const rows = await pgQuery<SpotRow>(sql, params);
    return {
      spots: rows.map(toPublicSummary),
      source: rows.length ? "postgres" : "empty",
      exactCoordinates: "never",
      secretSpots: "never_auto_exposed",
    };
  } catch {
    // fc_haversine_m may be missing if 037 not applied — fall back without distance.
    try {
      const fallback = await pgQuery<SpotRow>(
        `SELECT id, name, slug, sport_key, description,
                approx_lat, approx_lng, difficulty, skill_level, spot_kind,
                certification_status, region, country, surface, best_time,
                facilities, training_types, equipment, safety_notes,
                landowner_restriction, parking, public_transport, access_status,
                permission_required, access_warning, verified_by, verified_at,
                rating_avg, review_count, photo_count,
                NULL::double precision AS distance_m
         FROM public.training_spots_public
         ORDER BY updated_at DESC
         LIMIT $1`,
        [limit]
      );
      let spots = fallback.map(toPublicSummary);
      if (q.sport) {
        const keys = new Set(sportFilterKeys(q.sport));
        spots = spots.filter((x) => keys.has(x.sportKey.toUpperCase()));
      }
      if (q.kind && q.kind !== "ALL") {
        spots = spots.filter((x) => x.spotKind === q.kind);
      }
      return {
        spots,
        source: spots.length ? "postgres" : "empty",
        exactCoordinates: "never",
        secretSpots: "never_auto_exposed",
      };
    } catch {
      return {
        spots: [],
        source: "unavailable",
        exactCoordinates: "never",
        secretSpots: "never_auto_exposed",
      };
    }
  }
}

/**
 * Detail: public surface by default. Exact coords only if viewer owns the row
 * (queried from base table with creator_id match — never from public view).
 */
export async function getSpotDetail(
  spotId: string,
  viewerId: string | null
): Promise<SpotDetail | null> {
  let publicRows: SpotRow[] = [];
  try {
    publicRows = await pgQuery<SpotRow>(
      `SELECT id, name, slug, sport_key, description,
              approx_lat, approx_lng, difficulty, skill_level, spot_kind,
              certification_status, region, country, surface, best_time,
              facilities, training_types, equipment, safety_notes,
              landowner_restriction, parking, public_transport, access_status,
              permission_required, access_warning, verified_by, verified_at,
              rating_avg, review_count, photo_count,
              ${SPOT_ATTRS}
       FROM public.training_spots_public
       WHERE id = $1
       LIMIT 1`,
      [spotId]
    );
  } catch (err) {
    if (pgCode(err) !== "42703") throw err;
    publicRows = await pgQuery<SpotRow>(
      `SELECT id, name, slug, sport_key, description,
              approx_lat, approx_lng, difficulty, skill_level, spot_kind,
              certification_status, region, country, surface, best_time,
              facilities, training_types, equipment, safety_notes,
              landowner_restriction, parking, public_transport, access_status,
              permission_required, access_warning, verified_by, verified_at,
              rating_avg, review_count, photo_count
       FROM public.training_spots_public
       WHERE id = $1
       LIMIT 1`,
      [spotId]
    );
  }

  if (publicRows[0]) {
    const summary = toPublicSummary({ ...publicRows[0], distance_m: null });
    return {
      ...summary,
      description: publicRows[0].description ?? "",
      surface: publicRows[0].surface,
      bestTime: publicRows[0].best_time,
      facilities: publicRows[0].facilities ?? {},
      trainingTypes: publicRows[0].training_types ?? [],
      equipment: publicRows[0].equipment ?? [],
      safetyNotes: publicRows[0].safety_notes,
      landownerRestriction: publicRows[0].landowner_restriction ?? false,
      parking: publicRows[0].parking,
      publicTransport: publicRows[0].public_transport,
      accessStatus: publicRows[0].access_status,
      verifiedBy: publicRows[0].verified_by,
      photoCount: publicRows[0].photo_count ?? 0,
      exactLatAuthorized: null,
      exactLngAuthorized: null,
      exactCoordinates: "never",
    };
  }

  // Owner-only path for private/secret — never expose to strangers.
  if (!viewerId) return null;
  const owned = await pgQuery<SpotRow>(
    `SELECT id, name, slug, sport_key, description,
            approx_lat, approx_lng, exact_lat, exact_lng,
            difficulty, skill_level, spot_kind, certification_status,
            region, country, surface, best_time, facilities, training_types,
            equipment, safety_notes, landowner_restriction, parking,
            public_transport, access_status, permission_required, access_warning,
            verified_by, verified_at, rating_avg, review_count, photo_count,
            creator_id, is_secret
     FROM public.training_spots
     WHERE id = $1 AND creator_id = $2
     LIMIT 1`,
    [spotId, viewerId]
  );
  const row = owned[0];
  if (!row) return null;

  const summary = toPublicSummary({ ...row, distance_m: null });
  const isSecret = row.is_secret === true || row.spot_kind === "SECRET";
  const coords = ownedDetailCoordinates(row);
  return {
    ...summary,
    spotKind: (row.spot_kind as SpotKind) || (isSecret ? "SECRET" : "STANDARD"),
    description: row.description ?? "",
    surface: row.surface,
    bestTime: row.best_time,
    facilities: row.facilities ?? {},
    trainingTypes: row.training_types ?? [],
    equipment: row.equipment ?? [],
    safetyNotes: row.safety_notes,
    landownerRestriction: row.landowner_restriction ?? false,
    parking: row.parking,
    publicTransport: row.public_transport,
    accessStatus: row.access_status,
    verifiedBy: row.verified_by,
    photoCount: row.photo_count ?? 0,
    exactLatAuthorized: coords.exactLatAuthorized,
    exactLngAuthorized: coords.exactLngAuthorized,
    exactCoordinates: coords.exactCoordinates,
  };
}

/** Owner's own spots, including pending and secret. Exact coordinates are never selected. */
export async function listOwnSpots(viewerId: string, sport?: string): Promise<SpotSummary[]> {
  const params: unknown[] = [viewerId];
  let sportSql = "";
  if (sport) {
    params.push(sportFilterKeys(sport));
    sportSql = ` AND upper(sport_key) = ANY($${params.length}::text[])`;
  }
  const rows = await pgQuery<SpotRow>(
    `SELECT id, name, slug, sport_key, description,
            approx_lat, approx_lng, difficulty, skill_level, spot_kind,
            certification_status, region, country, surface, best_time,
            facilities, training_types, equipment, safety_notes,
            landowner_restriction, parking, public_transport, access_status,
            permission_required, access_warning, verified_by, verified_at,
            rating_avg, review_count, photo_count, moderation_state, is_secret
     FROM public.training_spots
     WHERE creator_id = $1${sportSql}
     ORDER BY updated_at DESC
     LIMIT 100`,
    params
  );
  return rows.map((row) => toPublicSummary({ ...row, distance_m: null }));
}

/**
 * Insert a user spot. Moderation stays PENDING_REVIEW. MASTER is never granted.
 * Secret pins are stored in exact_lat/exact_lng and are not part of the returned DTO.
 * Difficulty and risk stay null unless a later sourced update sets them.
 */
export async function createTrainingSpot(
  input: Extract<ParsedCreateSpot, { ok: true }>,
  creatorId: string
): Promise<SpotSummary | null> {
  if (!assertValidLatLng(input.approxLat, input.approxLng)) return null;
  const rows = await pgQuery<SpotRow>(
    `INSERT INTO public.training_spots (
       name, sport_key, description, approx_lat, approx_lng,
       exact_lat, exact_lng, visibility, access_status, difficulty,
       risk, creator_id, is_secret, spot_kind, certification_status, skill_level,
       exact_location_visibility, moderation_state
     ) VALUES (
       $1, $2, $3, $4, $5,
       $6, $7,
       $8, 'UNKNOWN', NULL,
       NULL, $9, $10, $11, 'UNVERIFIED', $12,
       $13, 'PENDING_REVIEW'
     )
     RETURNING id, name, slug, sport_key, description,
               approx_lat, approx_lng, difficulty, skill_level, spot_kind,
               certification_status, region, country, surface, best_time,
               facilities, training_types, equipment, safety_notes,
               landowner_restriction, parking, public_transport, access_status,
               permission_required, access_warning, verified_by, verified_at,
               rating_avg, review_count, photo_count, moderation_state`,
    [
      input.name,
      input.sportKey,
      input.description,
      input.approxLat,
      input.approxLng,
      input.exactLat,
      input.exactLng,
      input.dbVisibility,
      creatorId,
      input.isSecret,
      input.spotKind,
      input.skillLevel,
      input.isSecret ? "OWNER_ONLY" : "PUBLIC_APPROXIMATION",
    ]
  );
  const row = rows[0];
  if (!row) return null;
  await applyCreateDetails(row.id, input);
  const summary = toPublicSummary({ ...row, distance_m: null });
  return { ...summary, exactLat: null, exactLng: null, moderationState: "PENDING_REVIEW" };
}

/**
 * Optional submission details from migration 044 (sports relation, indoor, access, type,
 * self-reported difficulty). Skipped quietly when 044 is not applied yet so creation keeps working.
 */
async function applyCreateDetails(spotId: string, input: Extract<ParsedCreateSpot, { ok: true }>): Promise<void> {
  try {
    await pgQuery(
      `UPDATE public.training_spots SET
         indoor = $2, access_status = $3,
         difficulty_system = CASE WHEN $4::text IS NULL THEN NULL ELSE 'community_reported' END,
         difficulty_value = $4,
         facilities = facilities || CASE WHEN $5::text IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('osm_spot_type', $5::text, 'spot_type_origin', 'user') END
       WHERE id = $1`,
      [spotId, input.indoor, input.accessStatus, input.difficultyValue, input.spotType]
    );
    await pgQuery(
      `INSERT INTO public.training_spot_sports (spot_id, sport_key, origin)
       SELECT $1::uuid, unnest($2::text[]), 'USER' ON CONFLICT DO NOTHING`,
      [spotId, [input.sportKey, ...input.extraSports]]
    );
  } catch (err) {
    const code = pgCode(err);
    if (code !== "42703" && code !== "42P01") throw err;
  }
}

/** Future AI hook — never invent recommendations. */
export function spotIntelligenceUnavailable(reason: string) {
  return {
    status: "NOT_AVAILABLE" as const,
    reason,
    recommendations: [] as SpotSummary[],
  };
}

/** Supabase REST fallback for [queryPublicSpots] when no pg pool is configured. Returns null on any failure. */
async function queryPublicSpotsViaSupabase(q: SpotQuery): Promise<{
  spots: SpotSummary[];
  source: "postgres" | "unavailable" | "empty";
  exactCoordinates: "never";
  secretSpots: "never_auto_exposed";
} | null> {
  const { createSupabaseAdminClient } = await import("@/lib/db/supabase-admin");
  const client = createSupabaseAdminClient();
  if (!client) return null;
  try {
    let query = client
      .from("training_spots_public")
      .select(
        "id, name, slug, sport_key, description, approx_lat, approx_lng, difficulty, skill_level, spot_kind, certification_status, region, country, surface, best_time, facilities, training_types, equipment, safety_notes, landowner_restriction, parking, public_transport, access_status, permission_required, access_warning, verified_by, verified_at, rating_avg, review_count, photo_count, updated_at"
      )
      .order("updated_at", { ascending: false })
      .limit(clampLimit(q.limit));
    if (q.west != null && q.south != null && q.east != null && q.north != null) {
      query = query.gte("approx_lat", q.south).lte("approx_lat", q.north).gte("approx_lng", q.west).lte("approx_lng", q.east);
    }
    if (q.kind && q.kind !== "ALL") query = query.eq("spot_kind", q.kind);
    const { data, error } = await query;
    if (error || !data) return null;
    let spots = (data as unknown as SpotRow[]).map((r) => toPublicSummary({ ...r, distance_m: null } as SpotRow));
    if (q.sport) {
      const keys = new Set(sportFilterKeys(q.sport));
      spots = spots.filter((x) => keys.has(x.sportKey.toUpperCase()));
    }
    return { spots, source: spots.length ? "postgres" : "empty", exactCoordinates: "never", secretSpots: "never_auto_exposed" };
  } catch {
    return null;
  }
}