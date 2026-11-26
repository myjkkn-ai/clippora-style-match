CREATE TABLE public.catalog_products (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL,
  clip_kind TEXT,
  colors JSONB NOT NULL DEFAULT '[]'::jsonb,
  price INTEGER NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.catalog_products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.catalog_products TO authenticated;
GRANT ALL ON public.catalog_products TO service_role;
ALTER TABLE public.catalog_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors read active catalog products" ON public.catalog_products FOR SELECT TO anon, authenticated USING (is_active = TRUE OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage catalog products" ON public.catalog_products FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.combo_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_path TEXT NOT NULL DEFAULT '',
  included_products JSONB NOT NULL DEFAULT '[]'::jsonb,
  offer_price INTEGER NOT NULL,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.combo_offers TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.combo_offers TO authenticated;
GRANT ALL ON public.combo_offers TO service_role;
ALTER TABLE public.combo_offers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors read active combo offers" ON public.combo_offers FOR SELECT TO anon, authenticated USING (is_active = TRUE OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage combo offers" ON public.combo_offers FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.site_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_token UUID NOT NULL,
  page_path TEXT NOT NULL DEFAULT '/',
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT INSERT ON public.site_visits TO anon, authenticated;
GRANT SELECT ON public.site_visits TO authenticated;
GRANT ALL ON public.site_visits TO service_role;
ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors record their own anonymous visit" ON public.site_visits FOR INSERT TO anon, authenticated WITH CHECK (user_id IS NULL OR user_id = auth.uid());
CREATE POLICY "Admins read visitor counts" ON public.site_visits FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins manage offer image files" ON storage.objects FOR ALL TO authenticated USING (bucket_id = 'offer-images' AND public.has_role(auth.uid(), 'admin')) WITH CHECK (bucket_id = 'offer-images' AND public.has_role(auth.uid(), 'admin'));