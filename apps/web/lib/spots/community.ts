import { createHash } from "node:crypto";
import { pgQuery } from "@/lib/db/pg-pool";
import { getPublicMapSpot } from "./map-query";
import { sanitizeImage, type SanitizeError } from "./image-sanitize";

/**
 * Community content for public spots. Every write takes the user id from the verified
 * session (requireAuth), never from the request body. Tables are server-only (044).
 */

export const COMMENT_MAX = 280;
export const REVIEWS_PAGE = 10;
export const PHOTOS_PER_USER_PER_SPOT = 6;
export const PHOTOS_PER_SPOT = 60;
export const REPORT_REASONS = ["INCORRECT_INFO", "CORRECTION", "CLOSED", "DUPLICATE", "INAPPROPRIATE", "SAFETY"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export type ReviewInput = { rating: number | null; comment: string | null };

/** Validate a review body. Whole stars 0-5; comment up to 280 chars; plain text only. */
export function parseReviewInput(body: unknown): { ok: true; value: ReviewInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "invalid_body" };
  const b = body as Record<string, unknown>;
  let rating: number | null = null;
  if (b.rating !== undefined && b.rating !== null) {
    if (typeof b.rating !== "number" || !Number.isInteger(b.rating) || b.rating < 0 || b.rating > 5) {
      return { ok: false, error: "rating_out_of_range" };
    }
    rating = b.rating;
  }
  let comment: string | null = null;
  if (b.comment !== undefined && b.comment !== null) {
    if (typeof b.comment !== "string") return { ok: false, error: "invalid_comment" };
    // Strip control characters; output is rendered as text, never as HTML.
    const c = b.comment.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
    if ([...c].length > COMMENT_MAX) return { ok: false, error: "comment_too_long" };
    comment = c.length ? c : null;
  }
  if (rating === null && comment === null) return { ok: false, error: "empty_review" };
  return { ok: true, value: { rating, comment } };
}

export function parseReportInput(body: unknown): { ok: true; reason: ReportReason; note: string | null } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "invalid_body" };
  const b = body as Record<string, unknown>;
  if (typeof b.reason !== "string" || !(REPORT_REASONS as readonly string[]).includes(b.reason)) return { ok: false, error: "invalid_reason" };
  let note: string | null = null;
  if (b.note != null) {
    if (typeof b.note !== "string") return { ok: false, error: "invalid_note" };
    note = b.note.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, 500) || null;
  }
  return { ok: true, reason: b.reason as ReportReason, note };
}

export type PublicReview = {
  id: string;
  rating: number | null;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
  mine: boolean;
};

function iso(v: unknown): string {
  return v instanceof Date ? v.toISOString() : String(v);
}

/** Spot must be publicly visible for community actions. */
export async function assertPublicSpot(spotId: string): Promise<boolean> {
  return (await getPublicMapSpot(spotId)) !== null;
}

export async function getCommunity(spotId: string, viewerId: string | null) {
  const [counts] = await pgQuery<{ rating_avg: number | null; review_count: number; like_count: number; photo_count: number }>(
    `SELECT rating_avg, review_count, like_count, photo_count FROM public.training_spots WHERE id = $1`,
    [spotId]
  );
  const liked = viewerId
    ? (await pgQuery<{ n: number }>(`SELECT count(*)::int AS n FROM public.training_spot_likes WHERE spot_id = $1 AND user_id = $2`, [spotId, viewerId]))[0]?.n === 1
    : false;
  const mine = viewerId
    ? (await pgQuery<{ id: string; rating: number | null; comment: string | null; created_at: Date; updated_at: Date }>(
        `SELECT id, rating, comment, created_at, updated_at FROM public.training_spot_reviews WHERE spot_id = $1 AND user_id = $2 AND moderation_state <> 'REMOVED'`,
        [spotId, viewerId]
      ))[0] ?? null
    : null;
  return {
    ratingAvg: counts?.review_count ? counts.rating_avg : null,
    reviewCount: counts?.review_count ?? 0,
    likeCount: counts?.like_count ?? 0,
    photoCount: counts?.photo_count ?? 0,
    liked,
    myReview: mine
      ? { id: mine.id, rating: mine.rating, comment: mine.comment, createdAt: iso(mine.created_at), updatedAt: iso(mine.updated_at), mine: true }
      : null
  };
}

export async function setLike(spotId: string, userId: string, on: boolean): Promise<{ liked: boolean; likeCount: number }> {
  if (on) {
    await pgQuery(`INSERT INTO public.training_spot_likes (spot_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [spotId, userId]);
  } else {
    await pgQuery(`DELETE FROM public.training_spot_likes WHERE spot_id = $1 AND user_id = $2`, [spotId, userId]);
  }
  const [r] = await pgQuery<{ like_count: number }>(`SELECT like_count FROM public.training_spots WHERE id = $1`, [spotId]);
  return { liked: on, likeCount: r?.like_count ?? 0 };
}

export async function upsertReview(spotId: string, userId: string, input: ReviewInput): Promise<PublicReview | null> {
  const rows = await pgQuery<{ id: string; rating: number | null; comment: string | null; created_at: Date; updated_at: Date }>(
    `INSERT INTO public.training_spot_reviews (spot_id, user_id, rating, comment)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (spot_id, user_id) DO UPDATE SET rating = EXCLUDED.rating, comment = EXCLUDED.comment,
       updated_at = now(), moderation_state = CASE WHEN public.training_spot_reviews.moderation_state = 'REMOVED' THEN 'REMOVED' ELSE 'VISIBLE' END
     RETURNING id, rating, comment, created_at, updated_at`,
    [spotId, userId, input.rating, input.comment]
  );
  const r = rows[0];
  return r ? { id: r.id, rating: r.rating, comment: r.comment, createdAt: iso(r.created_at), updatedAt: iso(r.updated_at), mine: true } : null;
}

export async function deleteReview(spotId: string, userId: string): Promise<boolean> {
  const rows = await pgQuery<{ id: string }>(`DELETE FROM public.training_spot_reviews WHERE spot_id = $1 AND user_id = $2 RETURNING id`, [spotId, userId]);
  return rows.length > 0;
}

/** Newest first, keyset pagination on (created_at, id). Author ids are never returned. */
export async function listReviews(spotId: string, viewerId: string | null, cursor: string | null) {
  const params: unknown[] = [spotId, viewerId ?? "", REVIEWS_PAGE + 1];
  let cursorSql = "";
  if (cursor) {
    const [ts, id] = cursor.split("|");
    if (ts && id && !Number.isNaN(Date.parse(ts)) && /^[0-9a-f-]{36}$/i.test(id)) {
      params.push(ts, id);
      cursorSql = ` AND (created_at, id) < ($4::timestamptz, $5::uuid)`;
    }
  }
  const rows = await pgQuery<{ id: string; rating: number | null; comment: string | null; created_at: Date; updated_at: Date; mine: boolean }>(
    `SELECT id, rating, comment, created_at, updated_at, (user_id = $2) AS mine
     FROM public.training_spot_reviews
     WHERE spot_id = $1 AND moderation_state = 'VISIBLE'${cursorSql}
     ORDER BY created_at DESC, id DESC LIMIT $3`,
    params
  );
  const page = rows.slice(0, REVIEWS_PAGE);
  const last = page[page.length - 1];
  return {
    reviews: page.map((r) => ({ id: r.id, rating: r.rating, comment: r.comment, createdAt: iso(r.created_at), updatedAt: iso(r.updated_at), mine: r.mine })),
    nextCursor: rows.length > REVIEWS_PAGE && last ? `${iso(last.created_at)}|${last.id}` : null
  };
}

export async function reportSpot(spotId: string, userId: string, reason: ReportReason, note: string | null): Promise<boolean> {
  const rows = await pgQuery<{ id: string }>(
    `INSERT INTO public.training_spot_reports (spot_id, reporter_id, reason, note) VALUES ($1, $2, $3, $4) RETURNING id`,
    [spotId, userId, reason, note]
  );
  return rows.length > 0;
}

export type PhotoMeta = { id: string; width: number; height: number; createdAt: string; mine: boolean; url: string };

export async function listPhotos(spotId: string, viewerId: string | null): Promise<PhotoMeta[]> {
  const rows = await pgQuery<{ id: string; width: number; height: number; created_at: Date; mine: boolean }>(
    `SELECT id, width, height, created_at, (user_id = $2) AS mine FROM public.training_spot_photos
     WHERE spot_id = $1 AND moderation_state = 'VISIBLE' AND deleted_at IS NULL
     ORDER BY created_at DESC LIMIT 24`,
    [spotId, viewerId ?? ""]
  );
  return rows.map((r) => ({ id: r.id, width: r.width, height: r.height, createdAt: iso(r.created_at), mine: r.mine, url: `/api/v1/spots/photos/${r.id}` }));
}

export async function addPhoto(
  spotId: string,
  userId: string,
  raw: Uint8Array
): Promise<{ ok: true; photo: PhotoMeta } | { ok: false; error: SanitizeError | "limit_reached" | "duplicate" }> {
  const s = sanitizeImage(raw);
  if (!s.ok) return s;
  const [counts] = await pgQuery<{ mine: number; total: number }>(
    `SELECT count(*) FILTER (WHERE user_id = $2)::int AS mine, count(*)::int AS total
     FROM public.training_spot_photos WHERE spot_id = $1 AND deleted_at IS NULL`,
    [spotId, userId]
  );
  if ((counts?.mine ?? 0) >= PHOTOS_PER_USER_PER_SPOT || (counts?.total ?? 0) >= PHOTOS_PER_SPOT) return { ok: false, error: "limit_reached" };
  const sha = createHash("sha256").update(s.image.bytes).digest("hex");
  try {
    const rows = await pgQuery<{ id: string; created_at: Date }>(
      `INSERT INTO public.training_spot_photos (spot_id, user_id, mime, width, height, byte_size, sha256, data)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, created_at`,
      [spotId, userId, s.image.mime, s.image.width, s.image.height, s.image.bytes.length, sha, Buffer.from(s.image.bytes)]
    );
    const r = rows[0];
    return { ok: true, photo: { id: r.id, width: s.image.width, height: s.image.height, createdAt: iso(r.created_at), mine: true, url: `/api/v1/spots/photos/${r.id}` } };
  } catch (err) {
    const code = typeof err === "object" && err && "code" in err ? String((err as { code: unknown }).code) : "";
    if (code === "23505") return { ok: false, error: "duplicate" };
    throw err;
  }
}

export async function getPhotoBytes(photoId: string): Promise<{ mime: string; data: Buffer } | null> {
  if (!/^[0-9a-f-]{36}$/i.test(photoId)) return null;
  const rows = await pgQuery<{ mime: string; data: Buffer; spot_id: string }>(
    `SELECT ph.mime, ph.data, ph.spot_id FROM public.training_spot_photos ph
     JOIN public.training_spots_public p ON p.id = ph.spot_id
     WHERE ph.id = $1 AND ph.moderation_state = 'VISIBLE' AND ph.deleted_at IS NULL`,
    [photoId]
  );
  return rows[0] ? { mime: rows[0].mime, data: rows[0].data } : null;
}

/** Soft delete; only the author can remove their photo. */
export async function deletePhoto(photoId: string, userId: string): Promise<boolean> {
  if (!/^[0-9a-f-]{36}$/i.test(photoId)) return false;
  const rows = await pgQuery<{ id: string }>(
    `UPDATE public.training_spot_photos SET deleted_at = now(), data = '\\x'::bytea
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL RETURNING id`,
    [photoId, userId]
  );
  return rows.length > 0;
}
