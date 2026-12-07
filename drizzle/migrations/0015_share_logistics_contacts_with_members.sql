DROP POLICY "Members and admins read carpool posts" ON public.carpool_posts;
CREATE POLICY "Members and admins read carpool posts"
ON public.carpool_posts FOR SELECT TO authenticated
USING (public.is_member(auth.uid()) OR public.has_role(auth.uid(), 'admin'));

DROP POLICY "Members and admins read host families" ON public.host_family_registrations;
CREATE POLICY "Members and admins read host families"
ON public.host_family_registrations FOR SELECT TO authenticated
USING (public.is_member(auth.uid()) OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.logistics_contacts(_activity_id uuid)
RETURNS TABLE(id uuid, name text, email text, phone text, city text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.id,
    COALESCE(
      NULLIF(BTRIM(p.full_name), ''),
      NULLIF(BTRIM(CONCAT_WS(' ', p.first_name, p.last_name)), ''),
      p.email,
      'Lid'
    ) AS name,
    p.email,
    p.phone,
    p.city
  FROM public.profiles p
  WHERE (public.is_member(auth.uid()) OR public.has_role(auth.uid(), 'admin'))
    AND (
      EXISTS (
        SELECT 1 FROM public.carpool_posts c
        WHERE c.activity_id = _activity_id AND c.user_id = p.id
      )
      OR EXISTS (
        SELECT 1 FROM public.host_family_registrations h
        WHERE h.activity_id = _activity_id AND h.user_id = p.id
      )
    );
$$;

REVOKE ALL ON FUNCTION public.logistics_contacts(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.logistics_contacts(uuid) TO authenticated, service_role;