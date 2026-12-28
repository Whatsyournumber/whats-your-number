DROP POLICY "Super admins manage social pieces" ON public.social_pieces;
CREATE POLICY "Super admins manage social pieces" ON public.social_pieces FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'super_admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'super_admin')));