DROP POLICY "Customers record and view their own activity" ON public.customer_activity;
DROP POLICY "Admins view shopping activity" ON public.customer_activity;
CREATE POLICY "Customers and admins view activity" ON public.customer_activity FOR SELECT TO authenticated USING ((select auth.uid()) = user_id OR (select public.has_role((select auth.uid()), 'admin')));