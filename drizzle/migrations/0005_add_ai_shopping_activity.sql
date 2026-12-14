CREATE TABLE public.customer_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('product_view', 'search')),
  product_id TEXT,
  search_query TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((activity_type = 'product_view' AND product_id IS NOT NULL AND search_query IS NULL) OR (activity_type = 'search' AND search_query IS NOT NULL AND product_id IS NULL))
);
GRANT SELECT, INSERT ON public.customer_activity TO authenticated;
GRANT ALL ON public.customer_activity TO service_role;
ALTER TABLE public.customer_activity ENABLE ROW LEVEL SECURITY;
CREATE INDEX customer_activity_user_created_idx ON public.customer_activity (user_id, created_at DESC);
CREATE INDEX customer_activity_type_created_idx ON public.customer_activity (activity_type, created_at DESC);
CREATE POLICY "Customers record and view their own activity" ON public.customer_activity FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Customers record their own activity" ON public.customer_activity FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Admins view shopping activity" ON public.customer_activity FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));