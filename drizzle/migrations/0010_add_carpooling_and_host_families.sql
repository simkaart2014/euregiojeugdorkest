CREATE TABLE public.carpool_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id uuid NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('request', 'offer')),
  seats integer NOT NULL CHECK (seats > 0),
  departure text NOT NULL CHECK (length(trim(departure)) > 0),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (activity_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.carpool_posts TO authenticated;
GRANT ALL ON public.carpool_posts TO service_role;
ALTER TABLE public.carpool_posts ENABLE ROW LEVEL SECURITY;
CREATE INDEX carpool_posts_user_id_idx ON public.carpool_posts (user_id);
CREATE POLICY "Members and admins read carpool posts"
ON public.carpool_posts FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Members create own carpool posts"
ON public.carpool_posts FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()) AND (select public.is_member((select auth.uid()))));
CREATE POLICY "Members update own carpool posts"
ON public.carpool_posts FOR UPDATE TO authenticated
USING (user_id = (select auth.uid()) AND (select public.is_member((select auth.uid()))))
WITH CHECK (user_id = (select auth.uid()) AND (select public.is_member((select auth.uid()))));
CREATE POLICY "Members and admins delete carpool posts"
ON public.carpool_posts FOR DELETE TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.host_family_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id uuid NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  persons integer NOT NULL CHECK (persons > 0),
  children integer NOT NULL DEFAULT 0 CHECK (children >= 0 AND children <= persons),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (activity_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.host_family_registrations TO authenticated;
GRANT ALL ON public.host_family_registrations TO service_role;
ALTER TABLE public.host_family_registrations ENABLE ROW LEVEL SECURITY;
CREATE INDEX host_family_registrations_user_id_idx ON public.host_family_registrations (user_id);
CREATE POLICY "Members and admins read host families"
ON public.host_family_registrations FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Members create own host family registration"
ON public.host_family_registrations FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()) AND (select public.is_member((select auth.uid()))));
CREATE POLICY "Members update own host family registration"
ON public.host_family_registrations FOR UPDATE TO authenticated
USING (user_id = (select auth.uid()) AND (select public.is_member((select auth.uid()))))
WITH CHECK (user_id = (select auth.uid()) AND (select public.is_member((select auth.uid()))));
CREATE POLICY "Members and admins delete host family registrations"
ON public.host_family_registrations FOR DELETE TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.logistics_registration_events()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _activity_title text;
  _title text;
BEGIN
  SELECT title INTO _activity_title FROM public.activities WHERE id = NEW.activity_id;
  IF TG_TABLE_NAME = 'carpool_posts' THEN
    _title := CASE WHEN NEW.kind = 'offer' THEN 'Nieuwe rit aangeboden' ELSE 'Nieuwe carpoolaanvraag' END;
  ELSE
    _title := 'Nieuw gastgezin aangemeld';
  END IF;
  PERFORM public.notify_admins(_title, COALESCE(_activity_title, 'Activiteit'), '/agenda');
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.logistics_registration_events() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.logistics_registration_events() TO service_role;

CREATE TRIGGER carpool_post_created
AFTER INSERT ON public.carpool_posts
FOR EACH ROW EXECUTE FUNCTION public.logistics_registration_events();
CREATE TRIGGER host_family_created
AFTER INSERT ON public.host_family_registrations
FOR EACH ROW EXECUTE FUNCTION public.logistics_registration_events();