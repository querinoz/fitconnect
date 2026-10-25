-- Rollback for 045: restore the 044 public view predicate (MISSING_AT_SOURCE rows visible again).
CREATE OR REPLACE VIEW public.training_spots_public AS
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
COMMENT ON VIEW public.training_spots_public IS
  'Moderated public spots (security_invoker). Secrets and merged per-sport copies never appear. exact coordinates always null.';
