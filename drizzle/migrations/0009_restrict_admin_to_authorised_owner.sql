CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $$
  SELECT CASE
    WHEN _role = 'admin'::public.app_role THEN EXISTS (
      SELECT 1
      FROM public.user_roles AS ur
      JOIN auth.users AS u ON u.id = ur.user_id
      WHERE ur.user_id = _user_id
        AND ur.role = 'admin'::public.app_role
        AND lower(u.email) = 'vaishnavip26ucc@jkkn.ac.in'
    )
    ELSE EXISTS (
      SELECT 1
      FROM public.user_roles AS ur
      WHERE ur.user_id = _user_id
        AND ur.role = _role
    )
  END;
$$;

CREATE OR REPLACE FUNCTION public.prevent_unauthorised_admin_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'auth'
AS $$
DECLARE
  role_email text;
BEGIN
  IF NEW.role = 'admin'::public.app_role THEN
    SELECT lower(email) INTO role_email FROM auth.users WHERE id = NEW.user_id;
    IF role_email IS DISTINCT FROM 'vaishnavip26ucc@jkkn.ac.in' THEN
      RAISE EXCEPTION 'Only the authorised Clippora owner can hold the admin role';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_authorised_admin_role ON public.user_roles;
CREATE TRIGGER enforce_authorised_admin_role
BEFORE INSERT OR UPDATE OF user_id, role ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_unauthorised_admin_role();