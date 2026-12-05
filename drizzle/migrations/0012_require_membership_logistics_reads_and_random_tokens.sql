DROP POLICY "Members and admins read carpool posts" ON public.carpool_posts;
CREATE POLICY "Members and admins read carpool posts" ON public.carpool_posts FOR SELECT TO authenticated
USING (((user_id = (select auth.uid())) AND (select public.is_member((select auth.uid())))) OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

DROP POLICY "Members and admins read host families" ON public.host_family_registrations;
CREATE POLICY "Members and admins read host families" ON public.host_family_registrations FOR SELECT TO authenticated
USING (((user_id = (select auth.uid())) AND (select public.is_member((select auth.uid())))) OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

DROP POLICY "Own contributions read" ON public.contributions;
CREATE POLICY "Own contributions read" ON public.contributions FOR SELECT TO authenticated
USING (((user_id = (select auth.uid())) AND (select public.is_member((select auth.uid())))) OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)) OR (select public.has_role((select auth.uid()), 'treasurer'::public.app_role)));

CREATE OR REPLACE FUNCTION public.calendar_token_generate()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
BEGIN
  NEW.token := encode(extensions.gen_random_bytes(24), 'hex');
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.calendar_token_generate() FROM public, anon, authenticated;
DROP TRIGGER IF EXISTS calendar_token_generate ON public.calendar_tokens;
CREATE TRIGGER calendar_token_generate BEFORE INSERT ON public.calendar_tokens
FOR EACH ROW EXECUTE FUNCTION public.calendar_token_generate();