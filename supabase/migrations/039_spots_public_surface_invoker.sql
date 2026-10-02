-- 039_spots_public_surface_invoker.sql
-- The public spot surface without a SECURITY DEFINER view.
--
-- WHY. 033/034/037 publish `training_spots_public` as an ordinary view. In PostgreSQL an
-- ordinary view runs with its OWNER's privileges, so every anon read bypassed the RLS on
-- `training_spots`. The WHERE clause of the view was the only thing keeping secret and
-- private rows out. Supabase's linter reports that pattern as ERROR 0010
-- (security_definer_view), which would undo the "linter ERROR 8 -> 0" closure recorded for
-- P0-SEC (024). It also left `authenticated` with a table-wide SELECT grant from 021, so a
-- client JWT could read `exact_lat` / `exact_lng` straight from the base table for any row
-- the (then) approximate-read policy exposed.
--
-- AFTER THIS MIGRATION
--   * The view is `security_invoker`: readers are subject to the base table's RLS + grants.
--   * anon / authenticated hold column-level SELECT on every column EXCEPT exact_lat,
--     exact_lng and creator_id. Exact coordinates and creator identity are server-only
--     (the app reads owner coordinates through the server's database role).
--   * A named public-read policy admits only public / approximate, moderated, non-secret rows
--     -- the same predicate the view uses, now enforced by RLS instead of by convention.
--   * Owner INSERT / UPDATE policies (021, 037) and the certification guard (038) are unchanged.
-- Server paths (postgres / service_role) are unaffected. Does not modify migration 016.

ALTER VIEW public.training_spots_public SET (security_invoker = true);

DO $$
DECLARE
  cols text := 'id, name, slug, sport_key, description, approx_lat, approx_lng, blur_radius_m,
    visibility, access_status, difficulty, skill_level, spot_kind, certification_status, risk,
    risk_confidence, reports_count, last_verified_at, verified_by, verified_at, is_secret,
    moderation_state, region, country, surface, equipment, training_types, facilities,
    weather_sensitivity, best_time, crowd_level, parking, public_transport, safety_notes,
    permission_required, access_warning, landowner_restriction, opening_hours, rating_avg,
    review_count, photo_count, exact_location_visibility, created_at, updated_at';
  r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE SELECT ON public.training_spots FROM %I', r);
      EXECUTE format('GRANT SELECT (%s) ON public.training_spots TO %I', cols, r);
    END IF;
  END LOOP;
END $$;

DROP POLICY IF EXISTS training_spots_select_public ON public.training_spots;
CREATE POLICY training_spots_select_public
  ON public.training_spots
  FOR SELECT
  USING (
    visibility IN ('PUBLIC', 'APPROXIMATE')
    AND moderation_state IN ('PENDING_REVIEW', 'COMMUNITY_VERIFIED', 'VERIFIED')
    AND is_secret IS NOT TRUE
    AND spot_kind <> 'SECRET'
  );

COMMENT ON VIEW public.training_spots_public IS
  'Sports Intelligence public surface (security_invoker). Secrets never appear; exact_lat/exact_lng always null; creator_id not exposed.';
COMMENT ON POLICY training_spots_select_public ON public.training_spots IS
  'Public/approximate, moderated, non-secret rows only. Column grants withhold exact coordinates and creator_id.';
