CREATE TABLE public.site_settings (key text PRIMARY KEY, value text NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins write settings" ON public.site_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.calendar_tokens (user_id uuid PRIMARY KEY, token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24), 'hex'), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT ON public.calendar_tokens TO authenticated;
GRANT ALL ON public.calendar_tokens TO service_role;
ALTER TABLE public.calendar_tokens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own token read" ON public.calendar_tokens FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own token insert" ON public.calendar_tokens FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins upload branding" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'branding' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update branding" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'branding' AND public.has_role(auth.uid(), 'admin'));