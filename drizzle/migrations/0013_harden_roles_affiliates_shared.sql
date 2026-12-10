CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
      AND (_user_id = auth.uid() OR auth.role() = 'service_role')
  )
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_grant_super_admin ON auth.users;
DROP TRIGGER IF EXISTS on_auth_user_confirmed_grant_super_admin ON auth.users;
REVOKE EXECUTE ON FUNCTION public.grant_super_admin_for_owner_email() FROM PUBLIC, anon, authenticated;
COMMENT ON FUNCTION public.grant_super_admin_for_owner_email() IS 'DEPRECATED: super admin is no longer granted by email on sign-up';

CREATE OR REPLACE FUNCTION public.is_shared_expense_member(_expense_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT EXISTS (SELECT 1 FROM public.shared_expenses WHERE id = _expense_id AND created_by = auth.uid())
      OR EXISTS (SELECT 1 FROM public.shared_expense_participants
                 WHERE expense_id = _expense_id AND user_id = auth.uid() AND status <> 'declined')
$$;

DROP POLICY IF EXISTS "creator adds participants" ON public.shared_expense_participants;
REVOKE INSERT ON public.shared_expense_participants FROM anon, authenticated;

DROP POLICY IF EXISTS "Authenticated can view active promo codes" ON public.promo_codes;
CREATE POLICY "Super admins view promo codes" ON public.promo_codes
  FOR SELECT TO authenticated USING (private.is_super_admin(auth.uid()));

DROP POLICY IF EXISTS "Users create own affiliate account" ON public.affiliates;
REVOKE INSERT, UPDATE ON public.affiliates FROM anon, authenticated;
GRANT UPDATE (display_name, payout_email, payout_notes) ON public.affiliates TO authenticated;

CREATE OR REPLACE FUNCTION public.enforce_kid_members_limit()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF (SELECT count(*) FROM public.kid_members WHERE user_id = NEW.user_id) >= 3 THEN
    RAISE EXCEPTION 'Profile limit reached' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.enforce_kid_members_limit() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS kid_members_limit ON public.kid_members;
CREATE TRIGGER kid_members_limit BEFORE INSERT ON public.kid_members
  FOR EACH ROW EXECUTE FUNCTION public.enforce_kid_members_limit();