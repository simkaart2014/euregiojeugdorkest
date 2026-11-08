CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  select public.has_role(_user_id, 'admin') or public.has_role(_user_id, 'scouting')
$$;

CREATE OR REPLACE FUNCTION public.member_names()
RETURNS TABLE (id uuid, name text, email text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  select p.id, coalesce(nullif(trim(coalesce(p.first_name,'') || ' ' || coalesce(p.last_name,'')), ''), p.full_name, p.email), p.email
  from public.profiles p
  where public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'treasurer') or public.has_role(auth.uid(), 'scouting')
  order by 2
$$;