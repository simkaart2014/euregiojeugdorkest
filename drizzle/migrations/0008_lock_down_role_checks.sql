CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  select (auth.uid() is null or _user_id = auth.uid()
          or exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin'))
     and exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
CREATE OR REPLACE FUNCTION public.is_member(_user_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  select (auth.uid() is null or _user_id = auth.uid()
          or exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin'))
     and (exists (select 1 from public.user_roles where user_id = _user_id and role = 'admin')
          or exists (select 1 from public.allowed_emails a join auth.users u on lower(u.email) = lower(a.email) where u.id = _user_id))
$$;
CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  select (auth.uid() is null or _user_id = auth.uid()
          or exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin'))
     and exists (select 1 from public.user_roles where user_id = _user_id and role in ('admin','scouting'))
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.is_member(uuid) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.is_staff(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_member(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_staff(uuid) TO authenticated, service_role;
DROP POLICY "Anyone reads settings" ON public.site_settings;
CREATE POLICY "Anyone reads public settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (key = 'logo');