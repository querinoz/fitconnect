-- 044_spots_community_and_import.sql
-- Sports map: provenance for repeatable imports, multi-sport spots, and community content
-- (likes, 0-5 reviews with short comments, photos) plus import batch bookkeeping.
--
-- Rules kept:
--   * training_spots stays the only spots table (no second spots DB).
--   * Exact coordinates and creator_id stay withheld from anon/authenticated (039/042 grants).
--   * Community tables follow the 021 server-only pattern: RLS ENABLED + FORCED with no client
--     policy and no client grants. Writes go through authenticated server routes that take the
--     user id from the verified Firebase token, never from the request body.
--   * rating_avg / review_count / like_count / photo_count are computed by triggers from real
--     rows only. Imported spots start with no rating (NULL) and zero counts.
--   * Does not modify 016 or any historical migration. Rollback: supabase/rollbacks/044_*.sql
--   * Written for local replay only. Not applied to any hosted database by the agent.

-- 1. Provenance + facts the importer manages -------------------------------------------------
ALTER TABLE public.training_spots
  ADD COLUMN IF NOT EXISTS source_provider text,
  ADD COLUMN IF NOT EXISTS external_id text,
  ADD COLUMN IF NOT EXISTS source_tags jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS import_batch_id uuid,
  ADD COLUMN IF NOT EXISTS last_seen_at timestamptz,
  ADD COLUMN IF NOT EXISTS source_status text,
  ADD COLUMN IF NOT EXISTS merged_into uuid REFERENCES public.training_spots(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS indoor boolean,
  ADD COLUMN IF NOT EXISTS difficulty_system text,
  ADD COLUMN IF NOT EXISTS difficulty_value text,
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS website text,
  ADD COLUMN IF NOT EXISTS like_count int NOT NULL DEFAULT 0;

ALTER TABLE public.training_spots DROP CONSTRAINT IF EXISTS training_spots_source_status_chk;
ALTER TABLE public.training_spots ADD CONSTRAINT training_spots_source_status_chk
  CHECK (source_status IS NULL OR source_status IN ('ACTIVE', 'MISSING_AT_SOURCE'));

ALTER TABLE public.training_spots DROP CONSTRAINT IF EXISTS training_spots_approx_coords_chk;
ALTER TABLE public.training_spots ADD CONSTRAINT training_spots_approx_coords_chk
  CHECK (approx_lat BETWEEN -90 AND 90 AND approx_lng BETWEEN -180 AND 180) NOT VALID;

ALTER TABLE public.training_spots DROP CONSTRAINT IF EXISTS training_spots_external_pair_chk;
ALTER TABLE public.training_spots ADD CONSTRAINT training_spots_external_pair_chk
  CHECK ((external_id IS NULL) OR (source_provider IS NOT NULL));

ALTER TABLE public.training_spots DROP CONSTRAINT IF EXISTS training_spots_difficulty_pair_chk;
ALTER TABLE public.training_spots ADD CONSTRAINT training_spots_difficulty_pair_chk
  CHECK ((difficulty_value IS NULL) OR (difficulty_system IS NOT NULL));

-- Backfill 042 OSM seed rows: provider + external id parsed from their OSM source_url.
UPDATE public.training_spots
SET source_provider = 'openstreetmap',
    external_id = substring(source_url FROM 'openstreetmap\.org/((?:node|way|relation)/[0-9]+)'),
    source_status = COALESCE(source_status, 'ACTIVE'),
    last_seen_at = COALESCE(last_seen_at, retrieved_at)
WHERE creator_id = 'fitconnect-osm-seed'
  AND source_provider IS NULL
  AND source_url ~ 'openstreetmap\.org/(node|way|relation)/[0-9]+';

-- 2. Spot <-> sport (one place, several sports) ----------------------------------------------
CREATE TABLE IF NOT EXISTS public.training_spot_sports (
  spot_id uuid NOT NULL REFERENCES public.training_spots(id) ON DELETE CASCADE,
  sport_key text NOT NULL CHECK (sport_key = upper(sport_key) AND length(sport_key) BETWEEN 2 AND 40),
  origin text NOT NULL DEFAULT 'SOURCE' CHECK (origin IN ('SOURCE', 'USER', 'MODERATOR')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (spot_id, sport_key)
);
CREATE INDEX IF NOT EXISTS training_spot_sports_sport_idx ON public.training_spot_sports (sport_key, spot_id);

-- 042 stored one row per OSM element x sport. Keep the oldest row per element as canonical,
-- attach every sport to it, and archive the per-sport copies (merged_into keeps the trail).
-- Nothing is deleted; the rollback restores them.
WITH ranked AS (
  SELECT id, external_id,
         first_value(id) OVER (PARTITION BY source_provider, external_id ORDER BY created_at, slug, id) AS canonical_id
  FROM public.training_spots
  WHERE source_provider = 'openstreetmap' AND external_id IS NOT NULL AND merged_into IS NULL
)
INSERT INTO public.training_spot_sports (spot_id, sport_key, origin)
SELECT r.canonical_id, upper(s.sport_key), 'SOURCE'
FROM ranked r JOIN public.training_spots s ON s.id = r.id
ON CONFLICT DO NOTHING;

WITH ranked AS (
  SELECT id,
         first_value(id) OVER (PARTITION BY source_provider, external_id ORDER BY created_at, slug, id) AS canonical_id
  FROM public.training_spots
  WHERE source_provider = 'openstreetmap' AND external_id IS NOT NULL AND merged_into IS NULL
)
UPDATE public.training_spots t
SET merged_into = r.canonical_id,
    moderation_state = 'ARCHIVED'
FROM ranked r
WHERE t.id = r.id AND r.id <> r.canonical_id;

-- Every other spot carries its primary sport in the relation too.
INSERT INTO public.training_spot_sports (spot_id, sport_key, origin)
SELECT id, upper(sport_key), CASE WHEN source_provider IS NULL THEN 'USER' ELSE 'SOURCE' END
FROM public.training_spots
WHERE merged_into IS NULL
ON CONFLICT DO NOTHING;

CREATE UNIQUE INDEX IF NOT EXISTS training_spots_provider_external_uidx
  ON public.training_spots (source_provider, external_id)
  WHERE external_id IS NOT NULL AND merged_into IS NULL;
CREATE INDEX IF NOT EXISTS training_spots_lat_lng_idx ON public.training_spots (approx_lat, approx_lng)
  WHERE merged_into IS NULL;

-- 3. Community tables (server-only) ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.training_spot_likes (
  spot_id uuid NOT NULL REFERENCES public.training_spots(id) ON DELETE CASCADE,
  user_id text NOT NULL CHECK (length(user_id) BETWEEN 1 AND 128),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (spot_id, user_id)
);
CREATE INDEX IF NOT EXISTS training_spot_likes_user_idx ON public.training_spot_likes (user_id);

-- One active review per user and spot. Whole stars 0-5 (product decision: integer steps).
CREATE TABLE IF NOT EXISTS public.training_spot_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  spot_id uuid NOT NULL REFERENCES public.training_spots(id) ON DELETE CASCADE,
  user_id text NOT NULL CHECK (length(user_id) BETWEEN 1 AND 128),
  rating smallint CHECK (rating IS NULL OR rating BETWEEN 0 AND 5),
  comment text CHECK (comment IS NULL OR char_length(comment) BETWEEN 1 AND 280),
  moderation_state text NOT NULL DEFAULT 'VISIBLE' CHECK (moderation_state IN ('VISIBLE', 'HIDDEN', 'REMOVED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT training_spot_reviews_has_content CHECK (rating IS NOT NULL OR comment IS NOT NULL),
  CONSTRAINT training_spot_reviews_one_per_user UNIQUE (spot_id, user_id)
);
CREATE INDEX IF NOT EXISTS training_spot_reviews_spot_idx ON public.training_spot_reviews (spot_id, created_at DESC);

-- Photo bytes live in Postgres (the project's existing storage); re-encoded/EXIF-stripped server-side.
CREATE TABLE IF NOT EXISTS public.training_spot_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  spot_id uuid NOT NULL REFERENCES public.training_spots(id) ON DELETE CASCADE,
  user_id text NOT NULL CHECK (length(user_id) BETWEEN 1 AND 128),
  mime text NOT NULL CHECK (mime IN ('image/jpeg', 'image/png', 'image/webp')),
  width int NOT NULL CHECK (width BETWEEN 1 AND 8000),
  height int NOT NULL CHECK (height BETWEEN 1 AND 8000),
  byte_size int NOT NULL CHECK (byte_size BETWEEN 1 AND 5242880),
  sha256 text NOT NULL,
  data bytea NOT NULL,
  licence text NOT NULL DEFAULT 'USER_UPLOAD_FITCONNECT_TERMS',
  moderation_state text NOT NULL DEFAULT 'VISIBLE' CHECK (moderation_state IN ('VISIBLE', 'HIDDEN', 'REMOVED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
CREATE INDEX IF NOT EXISTS training_spot_photos_spot_idx ON public.training_spot_photos (spot_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS training_spot_photos_dedupe_uidx
  ON public.training_spot_photos (spot_id, sha256) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS public.spot_import_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  region_key text NOT NULL,
  bbox double precision[] NOT NULL CHECK (array_length(bbox, 1) = 4),
  mode text NOT NULL CHECK (mode IN ('DRY_RUN', 'APPLY', 'VALIDATE')),
  status text NOT NULL DEFAULT 'RUNNING' CHECK (status IN ('RUNNING', 'COMPLETED', 'FAILED', 'PARTIAL')),
  licence text NOT NULL,
  source_timestamp timestamptz,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  fetched int NOT NULL DEFAULT 0,
  accepted int NOT NULL DEFAULT 0,
  inserted int NOT NULL DEFAULT 0,
  updated int NOT NULL DEFAULT 0,
  unchanged int NOT NULL DEFAULT 0,
  skipped int NOT NULL DEFAULT 0,
  duplicates int NOT NULL DEFAULT 0,
  errors jsonb NOT NULL DEFAULT '[]'::jsonb,
  checkpoint jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS spot_import_batches_region_idx ON public.spot_import_batches (provider, region_key, started_at DESC);

DO $rls$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['training_spot_sports', 'training_spot_likes', 'training_spot_reviews',
                           'training_spot_photos', 'spot_import_batches'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', t);
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', t);
    END IF;
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
      EXECUTE format('REVOKE ALL ON TABLE public.%I FROM authenticated', t);
    END IF;
  END LOOP;
END
$rls$;

-- 4. Aggregates from real rows only -----------------------------------------------------------
CREATE OR REPLACE FUNCTION public.training_spots_refresh_community_counts(p_spot uuid)
RETURNS void
LANGUAGE sql
SET search_path = public
AS $$
  UPDATE public.training_spots s
  SET rating_avg = (SELECT round(avg(r.rating)::numeric, 2)::double precision
                    FROM public.training_spot_reviews r
                    WHERE r.spot_id = p_spot AND r.moderation_state = 'VISIBLE' AND r.rating IS NOT NULL),
      review_count = (SELECT count(*) FROM public.training_spot_reviews r
                      WHERE r.spot_id = p_spot AND r.moderation_state = 'VISIBLE' AND r.rating IS NOT NULL),
      like_count = (SELECT count(*) FROM public.training_spot_likes l WHERE l.spot_id = p_spot),
      photo_count = (SELECT count(*) FROM public.training_spot_photos p
                     WHERE p.spot_id = p_spot AND p.moderation_state = 'VISIBLE' AND p.deleted_at IS NULL)
  WHERE s.id = p_spot;
$$;

CREATE OR REPLACE FUNCTION public.training_spot_community_trigger()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    PERFORM public.training_spots_refresh_community_counts(OLD.spot_id);
  END IF;
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    PERFORM public.training_spots_refresh_community_counts(NEW.spot_id);
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS training_spot_reviews_counts ON public.training_spot_reviews;
CREATE TRIGGER training_spot_reviews_counts AFTER INSERT OR UPDATE OR DELETE ON public.training_spot_reviews
  FOR EACH ROW EXECUTE FUNCTION public.training_spot_community_trigger();
DROP TRIGGER IF EXISTS training_spot_likes_counts ON public.training_spot_likes;
CREATE TRIGGER training_spot_likes_counts AFTER INSERT OR DELETE ON public.training_spot_likes
  FOR EACH ROW EXECUTE FUNCTION public.training_spot_community_trigger();
DROP TRIGGER IF EXISTS training_spot_photos_counts ON public.training_spot_photos;
CREATE TRIGGER training_spot_photos_counts AFTER INSERT OR UPDATE OR DELETE ON public.training_spot_photos
  FOR EACH ROW EXECUTE FUNCTION public.training_spot_community_trigger();

-- like_count is server-computed, like rating_avg (038 guard covers the others).
CREATE OR REPLACE FUNCTION public.training_spots_guard_like_count()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') THEN
    IF (TG_OP = 'INSERT' AND (NEW.like_count <> 0 OR NEW.source_provider IS NOT NULL OR NEW.merged_into IS NOT NULL))
       OR (TG_OP = 'UPDATE' AND (NEW.like_count IS DISTINCT FROM OLD.like_count
                                 OR NEW.photo_count IS DISTINCT FROM OLD.photo_count
                                 OR NEW.source_provider IS DISTINCT FROM OLD.source_provider
                                 OR NEW.external_id IS DISTINCT FROM OLD.external_id
                                 OR NEW.merged_into IS DISTINCT FROM OLD.merged_into)) THEN
      RAISE EXCEPTION 'training_spots: community counts and provenance are server-assigned' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS training_spots_guard_like_count ON public.training_spots;
CREATE TRIGGER training_spots_guard_like_count BEFORE INSERT OR UPDATE ON public.training_spots
  FOR EACH ROW EXECUTE FUNCTION public.training_spots_guard_like_count();

-- 5. Public surface: same predicate as 042 plus merged rows excluded; new safe columns ---------
DROP VIEW IF EXISTS public.training_spots_public;
CREATE VIEW public.training_spots_public AS
SELECT
  id, name, slug, sport_key, description,
  NULL::double precision AS exact_lat,
  NULL::double precision AS exact_lng,
  approx_lat, approx_lng, blur_radius_m, visibility, access_status, difficulty, skill_level,
  spot_kind, certification_status, risk, risk_confidence, reports_count, last_verified_at,
  verified_by, verified_at, is_secret, moderation_state, region, country, surface, equipment,
  training_types, facilities, weather_sensitivity, best_time, crowd_level, parking,
  public_transport, safety_notes, permission_required, access_warning, landowner_restriction,
  opening_hours, rating_avg, review_count, photo_count, exact_location_visibility,
  source_url, source_licence, retrieved_at, verification_status, sources,
  break_type, bottom, best_swell, best_wind, hazards,
  ideal_wave_min_m, ideal_wave_max_m, best_swell_deg, best_wind_deg, hazard_wave_m, hazard_wind_kmh,
  source_provider, external_id, last_seen_at, source_status, indoor,
  difficulty_system, difficulty_value, address, website, like_count,
  created_at, updated_at
FROM public.training_spots
WHERE visibility IN ('PUBLIC', 'APPROXIMATE')
  AND moderation_state IN ('COMMUNITY_VERIFIED', 'VERIFIED')
  AND is_secret IS NOT TRUE
  AND spot_kind <> 'SECRET'
  AND merged_into IS NULL;

ALTER VIEW public.training_spots_public SET (security_invoker = true);

DO $grants$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('GRANT SELECT ON public.training_spots_public TO %I', r);
      EXECUTE format('GRANT SELECT (source_provider, external_id, last_seen_at, source_status, indoor,
        difficulty_system, difficulty_value, address, website, like_count, merged_into)
        ON public.training_spots TO %I', r);
    END IF;
  END LOOP;
END
$grants$;

COMMENT ON VIEW public.training_spots_public IS
  'Moderated public spots (security_invoker). Secrets and merged per-sport copies never appear. exact coordinates always null.';
COMMENT ON TABLE public.training_spot_sports IS 'Sports practised at a spot. Primary sport is also training_spots.sport_key.';
COMMENT ON TABLE public.training_spot_reviews IS 'One review per user and spot: rating 0-5 whole stars and/or a comment of up to 280 characters. Server-only.';
COMMENT ON TABLE public.training_spot_photos IS 'User photos, re-encoded without EXIF/GPS metadata by the server. Server-only.';
COMMENT ON TABLE public.spot_import_batches IS 'Per region/provider import runs with real counts. Server/worker only.';
