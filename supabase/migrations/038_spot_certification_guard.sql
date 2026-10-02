-- 038: spot certification is server-assigned — owners cannot self-certify.
-- Closes a gap left by 021/037: the owner INSERT policy only checked creator_id, and the owner
-- UPDATE policy did not constrain spot_kind / moderation_state / verification fields, so a
-- client JWT could create or promote its own spot to MASTER / VERIFIED.
-- RLS policies cannot compare OLD vs NEW, so the guard is a trigger that applies only to
-- client roles (anon / authenticated). postgres / service_role (server paths) are unaffected.
-- Does not modify migration 016.

CREATE OR REPLACE FUNCTION public.training_spots_guard_certification()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.certification_status IS DISTINCT FROM 'UNVERIFIED'
       OR NEW.spot_kind = 'MASTER'
       OR NEW.moderation_state IS DISTINCT FROM 'PENDING_REVIEW'
       OR NEW.verified_by IS NOT NULL
       OR NEW.verified_at IS NOT NULL
       OR NEW.rating_avg IS NOT NULL
       OR NEW.review_count <> 0 THEN
      RAISE EXCEPTION 'training_spots: certification fields are server-assigned'
        USING ERRCODE = '42501';
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.certification_status IS DISTINCT FROM OLD.certification_status
       OR NEW.moderation_state IS DISTINCT FROM OLD.moderation_state
       OR NEW.verified_by IS DISTINCT FROM OLD.verified_by
       OR NEW.verified_at IS DISTINCT FROM OLD.verified_at
       OR NEW.rating_avg IS DISTINCT FROM OLD.rating_avg
       OR NEW.review_count IS DISTINCT FROM OLD.review_count
       OR (NEW.spot_kind IS DISTINCT FROM OLD.spot_kind
           AND (NEW.spot_kind = 'MASTER' OR OLD.spot_kind = 'MASTER')) THEN
      RAISE EXCEPTION 'training_spots: certification fields are server-assigned'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS training_spots_guard_certification ON public.training_spots;
CREATE TRIGGER training_spots_guard_certification
  BEFORE INSERT OR UPDATE ON public.training_spots
  FOR EACH ROW EXECUTE FUNCTION public.training_spots_guard_certification();

COMMENT ON FUNCTION public.training_spots_guard_certification IS
  'Client roles cannot set or change MASTER kind, certification, moderation or rating fields.';
