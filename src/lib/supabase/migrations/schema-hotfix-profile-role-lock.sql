-- Hotfix: stop users from changing their own role.
--
-- The policy "Users can update own profile" lets a user update their own row
-- with no column restriction, so a client could set role = 'admin' and gain
-- every admin policy (is_admin() reads profiles.role).
--
-- This trigger rejects any change to profiles.role unless the caller is an
-- admin or the service role (server-side scripts).
--
-- Run once against the live database. Review before running.

CREATE OR REPLACE FUNCTION public.prevent_profile_role_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    -- Service role (server-side) may change roles.
    IF current_setting('request.jwt.claim.role', true) = 'service_role' THEN
      RETURN NEW;
    END IF;
    IF NOT public.is_admin() THEN
      RAISE EXCEPTION 'Only an admin can change a profile role';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_role_lock ON public.profiles;

CREATE TRIGGER profiles_role_lock
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_role_change();
