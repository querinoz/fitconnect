import { OSM_PROVIDER, type NormalizedSpot } from "./osm-normalize";

/** Minimal query surface shared by `pg` Pool/Client and PGlite. */
export type SqlRunner = (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;

export const IMPORT_CREATOR_ID = "fitconnect-osm-import";

export type ExistingState = Map<string, string | null>; // externalId -> stored hash

export async function loadExisting(run: SqlRunner, externalIds: string[]): Promise<ExistingState> {
  const out: ExistingState = new Map();
  if (externalIds.length === 0) return out;
  const res = await run(
    `SELECT external_id, source_tags->>'_hash' AS h FROM public.training_spots
     WHERE source_provider = $1 AND external_id = ANY($2::text[]) AND merged_into IS NULL`,
    [OSM_PROVIDER, externalIds]
  );
  for (const r of res.rows) out.set(String(r.external_id), (r.h as string | null) ?? null);
  return out;
}

export function classify(spots: NormalizedSpot[], existing: ExistingState) {
  let wouldInsert = 0;
  let wouldUpdate = 0;
  let unchanged = 0;
  for (const s of spots) {
    if (!existing.has(s.externalId)) wouldInsert++;
    else if (existing.get(s.externalId) !== s.hash) wouldUpdate++;
    else unchanged++;
  }
  return { wouldInsert, wouldUpdate, unchanged };
}

/**
 * Idempotent upsert of source-managed columns only. Community columns (rating_avg,
 * review_count, like_count, photo_count), moderation decisions, certification, user edits
 * to description and the spot id are never written here. Rows whose source hash did not
 * change are only touched to bump last_seen_at.
 */
export async function upsertSpots(
  run: SqlRunner,
  spots: NormalizedSpot[],
  ctx: { batchId: string; country: string; retrievedAt: string }
): Promise<{ inserted: number; updated: number; unchanged: number }> {
  let inserted = 0;
  let updated = 0;
  let unchanged = 0;
  for (const s of spots) {
    const tags = { ...s.sourceTags, _hash: s.hash, _inferred: s.inferred.join(","), _spot_type: s.spotType };
    const facilities = {
      osm_spot_type: s.spotType,
      ...(s.fee != null ? { fee: s.fee } : {}),
      ...(s.wheelchair ? { wheelchair: s.wheelchair } : {})
    };
    const sources = [{ url: s.sourceUrl, licence: s.licence, retrieved_at: ctx.retrievedAt, role: "geometry+attributes" }];
    const res = await run(
      `INSERT INTO public.training_spots (
         slug, name, sport_key, description, approx_lat, approx_lng, exact_lat, exact_lng,
         visibility, access_status, difficulty, risk, creator_id, is_secret, moderation_state,
         spot_kind, certification_status, verification_status, exact_location_visibility,
         region, country, surface, opening_hours, facilities, source_url, source_licence, retrieved_at, sources,
         source_provider, external_id, source_tags, import_batch_id, last_seen_at, source_status,
         indoor, difficulty_system, difficulty_value, address, website
       ) VALUES (
         $1, $2, $3, $4, $5, $6, NULL, NULL,
         'PUBLIC', $7, NULL, NULL, '${IMPORT_CREATOR_ID}', false, 'COMMUNITY_VERIFIED',
         'STANDARD', 'COMMUNITY', 'SOURCE_RETRIEVED', 'PUBLIC_APPROXIMATION',
         $8, $9, $10, $11::jsonb, $12::jsonb, $13, $14, $15::timestamptz, $16::jsonb,
         $17, $18, $19::jsonb, $20::uuid, now(), 'ACTIVE',
         $21, $22, $23, $24, $25
       )
       ON CONFLICT (source_provider, external_id) WHERE external_id IS NOT NULL AND merged_into IS NULL
       DO UPDATE SET
         name = EXCLUDED.name,
         sport_key = EXCLUDED.sport_key,
         approx_lat = EXCLUDED.approx_lat,
         approx_lng = EXCLUDED.approx_lng,
         access_status = EXCLUDED.access_status,
         region = COALESCE(EXCLUDED.region, public.training_spots.region),
         country = EXCLUDED.country,
         surface = EXCLUDED.surface,
         opening_hours = EXCLUDED.opening_hours,
         facilities = public.training_spots.facilities || EXCLUDED.facilities,
         source_url = EXCLUDED.source_url,
         source_licence = EXCLUDED.source_licence,
         retrieved_at = EXCLUDED.retrieved_at,
         sources = EXCLUDED.sources,
         source_tags = EXCLUDED.source_tags,
         import_batch_id = EXCLUDED.import_batch_id,
         last_seen_at = now(),
         source_status = 'ACTIVE',
         indoor = EXCLUDED.indoor,
         difficulty_system = EXCLUDED.difficulty_system,
         difficulty_value = EXCLUDED.difficulty_value,
         address = EXCLUDED.address,
         website = EXCLUDED.website,
         updated_at = now()
       WHERE public.training_spots.source_tags->>'_hash' IS DISTINCT FROM EXCLUDED.source_tags->>'_hash'
          OR public.training_spots.source_status IS DISTINCT FROM 'ACTIVE'
       RETURNING id, (xmax = 0) AS inserted`,
      [
        s.slug, s.name, s.primarySport, s.description, s.lat, s.lng,
        s.accessStatus,
        s.city, ctx.country, s.surface,
        s.openingHours ? JSON.stringify({ osm: s.openingHours }) : null,
        JSON.stringify(facilities), s.sourceUrl, s.licence, ctx.retrievedAt, JSON.stringify(sources),
        s.provider, s.externalId, JSON.stringify(tags), ctx.batchId,
        s.indoor, s.difficultySystem, s.difficultyValue, s.address, s.website
      ]
    );
    let spotId: string;
    if (res.rows[0]) {
      spotId = String(res.rows[0].id);
      if (res.rows[0].inserted === true) inserted++;
      else updated++;
    } else {
      const touched = await run(
        `UPDATE public.training_spots SET last_seen_at = now()
         WHERE source_provider = $1 AND external_id = $2 AND merged_into IS NULL RETURNING id`,
        [s.provider, s.externalId]
      );
      spotId = String(touched.rows[0]?.id);
      unchanged++;
    }
    // Source sports: add current ones, drop SOURCE sports the source no longer lists.
    // USER / MODERATOR sports are never removed by an import.
    await run(
      `INSERT INTO public.training_spot_sports (spot_id, sport_key, origin)
       SELECT $1::uuid, unnest($2::text[]), 'SOURCE' ON CONFLICT DO NOTHING`,
      [spotId, s.sports]
    );
    await run(
      `DELETE FROM public.training_spot_sports
       WHERE spot_id = $1::uuid AND origin = 'SOURCE' AND NOT (sport_key = ANY($2::text[]))`,
      [spotId, s.sports]
    );
  }
  return { inserted, updated, unchanged };
}

/**
 * Tombstones: after a complete region run, rows from this provider inside the bbox that were
 * not seen are flagged MISSING_AT_SOURCE. Nothing is deleted and community content stays.
 */
export async function markMissing(
  run: SqlRunner,
  bbox: { south: number; west: number; north: number; east: number },
  seenExternalIds: string[]
): Promise<number> {
  const res = await run(
    `UPDATE public.training_spots SET source_status = 'MISSING_AT_SOURCE', updated_at = now()
     WHERE source_provider = $1 AND merged_into IS NULL AND source_status = 'ACTIVE'
       AND approx_lat BETWEEN $2 AND $3 AND approx_lng BETWEEN $4 AND $5
       AND NOT (external_id = ANY($6::text[]))
     RETURNING id`,
    [OSM_PROVIDER, bbox.south, bbox.north, bbox.west, bbox.east, seenExternalIds]
  );
  return res.rows.length;
}

export async function openBatch(
  run: SqlRunner,
  b: { provider: string; regionKey: string; bbox: number[]; mode: "DRY_RUN" | "APPLY" | "VALIDATE"; licence: string }
): Promise<string> {
  const res = await run(
    `INSERT INTO public.spot_import_batches (provider, region_key, bbox, mode, licence)
     VALUES ($1, $2, $3::double precision[], $4, $5) RETURNING id`,
    [b.provider, b.regionKey, b.bbox, b.mode, b.licence]
  );
  return String(res.rows[0].id);
}

export async function closeBatch(
  run: SqlRunner,
  id: string,
  r: {
    status: "COMPLETED" | "FAILED" | "PARTIAL";
    sourceTimestamp: string | null;
    fetched: number; accepted: number; inserted: number; updated: number; unchanged: number;
    skipped: number; duplicates: number; errors: unknown[]; checkpoint: unknown;
  }
): Promise<void> {
  await run(
    `UPDATE public.spot_import_batches SET status = $2, source_timestamp = $3::timestamptz, finished_at = now(),
       fetched = $4, accepted = $5, inserted = $6, updated = $7, unchanged = $8, skipped = $9, duplicates = $10,
       errors = $11::jsonb, checkpoint = $12::jsonb
     WHERE id = $1::uuid`,
    [id, r.status, r.sourceTimestamp, r.fetched, r.accepted, r.inserted, r.updated, r.unchanged, r.skipped,
     r.duplicates, JSON.stringify(r.errors), JSON.stringify(r.checkpoint)]
  );
}
