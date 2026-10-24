-- Rollback for 044_spots_community_and_import.sql (local use; review before any hosted run).
-- Restores the 042 public view and the per-sport rows archived by 044. Community tables are
-- dropped: export them first if they hold user content.
BEGIN;
DROP TRIGGER IF EXISTS training_spots_guard_like_count ON public.training_spots;
DROP FUNCTION IF EXISTS public.training_spots_guard_like_count();
DROP TABLE IF EXISTS public.training_spot_reviews, public.training_spot_likes,
  public.training_spot_photos, public.spot_import_batches, public.training_spot_sports CASCADE;
DROP FUNCTION IF EXISTS public.training_spot_community_trigger();
DROP FUNCTION IF EXISTS public.training_spots_refresh_community_counts(uuid);

DROP INDEX IF EXISTS public.training_spots_provider_external_uidx;
DROP INDEX IF EXISTS public.training_spots_lat_lng_idx;

UPDATE public.training_spots SET moderation_state = 'COMMUNITY_VERIFIED', merged_into = NULL
WHERE merged_into IS NOT NULL AND creator_id = 'fitconnect-osm-seed';

DROP VIEW IF EXISTS public.training_spots_public;
CREATE VIEW public.training_spots_public AS
SELECT id, name, slug, sport_key, description,
  NULL::double precision AS exact_lat, NULL::double precision AS exact_lng,
  approx_lat, approx_lng, blur_radius_m, visibility, access_status, difficulty, skill_level,
  spot_kind, certification_status, risk, risk_confidence, reports_count, last_verified_at,
  verified_by, verified_at, is_secret, moderation_state, region, country, surface, equipment,
  training_types, facilities, weather_sensitivity, best_time, crowd_level, parking,
  public_transport, safety_notes, permission_required, access_warning, landowner_restriction,
  opening_hours, rating_avg, review_count, photo_count, exact_location_visibility,
  source_url, source_licence, retrieved_at, verification_status, sources,
  break_type, bottom, best_swell, best_wind, hazards,
  ideal_wave_min_m, ideal_wave_max_m, best_swell_deg, best_wind_deg, hazard_wave_m, hazard_wind_kmh,
  created_at, updated_at
FROM public.training_spots
WHERE visibility IN ('PUBLIC', 'APPROXIMATE')
  AND moderation_state IN ('COMMUNITY_VERIFIED', 'VERIFIED')
  AND is_secret IS NOT TRUE AND spot_kind <> 'SECRET';
ALTER VIEW public.training_spots_public SET (security_invoker = true);
GRANT SELECT ON public.training_spots_public TO anon, authenticated;

ALTER TABLE public.training_spots
  DROP CONSTRAINT IF EXISTS training_spots_source_status_chk,
  DROP CONSTRAINT IF EXISTS training_spots_approx_coords_chk,
  DROP CONSTRAINT IF EXISTS training_spots_external_pair_chk,
  DROP CONSTRAINT IF EXISTS training_spots_difficulty_pair_chk,
  DROP COLUMN IF EXISTS source_provider, DROP COLUMN IF EXISTS external_id,
  DROP COLUMN IF EXISTS source_tags, DROP COLUMN IF EXISTS import_batch_id,
  DROP COLUMN IF EXISTS last_seen_at, DROP COLUMN IF EXISTS source_status,
  DROP COLUMN IF EXISTS merged_into, DROP COLUMN IF EXISTS indoor,
  DROP COLUMN IF EXISTS difficulty_system, DROP COLUMN IF EXISTS difficulty_value,
  DROP COLUMN IF EXISTS address, DROP COLUMN IF EXISTS website, DROP COLUMN IF EXISTS like_count;
COMMIT;
