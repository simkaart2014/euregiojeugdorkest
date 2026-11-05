-- Extended profile
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS photo text,
  ADD COLUMN IF NOT EXISTS first_name text,
  ADD COLUMN IF NOT EXISTS last_name text,
  ADD COLUMN IF NOT EXISTS postal_code text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS join_year integer,
  ADD COLUMN IF NOT EXISTS shirt_size text,
  ADD COLUMN IF NOT EXISTS id_number text,
  ADD COLUMN IF NOT EXISTS parent1_name text,
  ADD COLUMN IF NOT EXISTS parent1_phone text,
  ADD COLUMN IF NOT EXISTS parent1_email text,
  ADD COLUMN IF NOT EXISTS parent2_name text,
  ADD COLUMN IF NOT EXISTS parent2_phone text,
  ADD COLUMN IF NOT EXISTS parent2_email text,
  ADD COLUMN IF NOT EXISTS instrument2 text,
  ADD COLUMN IF NOT EXISTS instrument_brand text,
  ADD COLUMN IF NOT EXISTS instrument_value text,
  ADD COLUMN IF NOT EXISTS bow_value text,
  ADD COLUMN IF NOT EXISTS insurance text,
  ADD COLUMN IF NOT EXISTS has_safe_case boolean,
  ADD COLUMN IF NOT EXISTS conservatory_major boolean,
  ADD COLUMN IF NOT EXISTS study_or_work text,
  ADD COLUMN IF NOT EXISTS music_education text,
  ADD COLUMN IF NOT EXISTS lessons_since integer,
  ADD COLUMN IF NOT EXISTS teacher_first_name text,
  ADD COLUMN IF NOT EXISTS teacher_last_name text,
  ADD COLUMN IF NOT EXISTS teacher_phone text,
  ADD COLUMN IF NOT EXISTS teacher_email text,
  ADD COLUMN IF NOT EXISTS uses_medication boolean,
  ADD COLUMN IF NOT EXISTS diagnosis text,
  ADD COLUMN IF NOT EXISTS medication_name text,
  ADD COLUMN IF NOT EXISTS has_diet boolean,
  ADD COLUMN IF NOT EXISTS diet text,
  ADD COLUMN IF NOT EXISTS diet_other text,
  ADD COLUMN IF NOT EXISTS other_particulars text,
  ADD COLUMN IF NOT EXISTS wants_host_family boolean,
  ADD COLUMN IF NOT EXISTS can_host boolean,
  ADD COLUMN IF NOT EXISTS host_count integer,
  ADD COLUMN IF NOT EXISTS host_particulars text,
  ADD COLUMN IF NOT EXISTS agree_rules boolean,
  ADD COLUMN IF NOT EXISTS agree_media boolean,
  ADD COLUMN IF NOT EXISTS data_use_after_leave boolean,
  ADD COLUMN IF NOT EXISTS interest_substitute boolean,
  ADD COLUMN IF NOT EXISTS checked_at timestamptz;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  select public.has_role(_user_id, 'admin') or public.has_role(_user_id, 'secretary')
$$;

DROP POLICY IF EXISTS "Own profile read" ON public.profiles;
CREATE POLICY "Own profile read" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "Staff update profiles" ON public.profiles FOR UPDATE TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- Admins manage roles
GRANT INSERT, DELETE ON public.user_roles TO authenticated;
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Internal admin data (never visible to members)
CREATE TABLE public.member_admin (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  admin_notes text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_admin TO authenticated;
GRANT ALL ON public.member_admin TO service_role;
ALTER TABLE public.member_admin ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage admin data" ON public.member_admin FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- Contributions (treasurer)
CREATE TABLE public.contributions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  year integer NOT NULL,
  paid boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, year)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contributions TO authenticated;
GRANT ALL ON public.contributions TO service_role;
ALTER TABLE public.contributions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own contributions read" ON public.contributions FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'treasurer'));
CREATE POLICY "Treasurer manages contributions" ON public.contributions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'treasurer'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'treasurer'));

-- Names list for treasurer (no other personal data)
CREATE OR REPLACE FUNCTION public.member_names()
RETURNS TABLE (id uuid, name text, email text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  select p.id, coalesce(nullif(trim(coalesce(p.first_name,'') || ' ' || coalesce(p.last_name,'')), ''), p.full_name, p.email), p.email
  from public.profiles p
  where public.has_role(auth.uid(), 'admin') or public.has_role(auth.uid(), 'treasurer') or public.has_role(auth.uid(), 'secretary')
  order by 2
$$;

-- Notifications
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  link text,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notifications_user_idx ON public.notifications (user_id, created_at DESC);
GRANT SELECT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own notifications read" ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Own notifications update" ON public.notifications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Own notifications delete" ON public.notifications FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.notify_admins(_title text, _body text, _link text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  insert into public.notifications (user_id, title, body, link)
  select distinct r.user_id, _title, _body, _link from public.user_roles r
  join public.profiles p on p.id = r.user_id
  where r.role = 'admin'
$$;
REVOKE EXECUTE ON FUNCTION public.notify_admins(text, text, text) FROM public, anon, authenticated;

-- Absences
CREATE TABLE public.absences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id uuid NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  rejection_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz,
  UNIQUE (activity_id, user_id)
);
GRANT SELECT, INSERT, UPDATE ON public.absences TO authenticated;
GRANT ALL ON public.absences TO service_role;
ALTER TABLE public.absences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own or admin absences" ON public.absences FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Members request absence" ON public.absences FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND status = 'pending' AND rejection_reason IS NULL AND public.is_member(auth.uid()) AND length(trim(reason)) > 0);
CREATE POLICY "Admins decide absences" ON public.absences FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.absence_events()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
declare _act text; _who text;
begin
  select title into _act from public.activities where id = new.activity_id;
  if tg_op = 'INSERT' then
    select coalesce(nullif(trim(coalesce(first_name,'') || ' ' || coalesce(last_name,'')), ''), full_name, email) into _who from public.profiles where id = new.user_id;
    perform public.notify_admins('Nieuwe afmelding', coalesce(_who,'Een lid') || ' — ' || coalesce(_act,''), '/afmeldingen');
  elsif new.status is distinct from old.status then
    if new.status = 'rejected' and coalesce(trim(new.rejection_reason),'') = '' then
      raise exception 'Reden van afwijzing is verplicht';
    end if;
    new.decided_at := now();
    insert into public.notifications (user_id, title, body, link) values (
      new.user_id,
      case when new.status = 'approved' then 'Afmelding goedgekeurd' else 'Afmelding afgewezen' end,
      coalesce(_act,'') || case when new.status = 'rejected' then ' — ' || new.rejection_reason else '' end,
      '/agenda');
  end if;
  return new;
end; $$;
CREATE TRIGGER absences_events BEFORE INSERT OR UPDATE ON public.absences
  FOR EACH ROW EXECUTE FUNCTION public.absence_events();

-- Signup requests (new accounts not on the allowlist)
CREATE TABLE public.signup_requests (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);
GRANT SELECT, UPDATE ON public.signup_requests TO authenticated;
GRANT ALL ON public.signup_requests TO service_role;
ALTER TABLE public.signup_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read requests" ON public.signup_requests FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR user_id = auth.uid());
CREATE POLICY "Admins decide requests" ON public.signup_requests FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.signup_request_decided()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
begin
  if new.status is distinct from old.status then
    new.decided_at := now();
    if new.status = 'approved' then
      insert into public.allowed_emails (email, note)
      select lower(new.email), new.name where not exists (select 1 from public.allowed_emails where lower(email) = lower(new.email));
      insert into public.notifications (user_id, title, body, link)
      values (new.user_id, 'Welkom bij het EJO!', 'Je hebt nu toegang tot het ledengedeelte. Vul je profiel aan.', '/profiel');
    end if;
  end if;
  return new;
end; $$;
CREATE TRIGGER signup_requests_decided BEFORE UPDATE ON public.signup_requests
  FOR EACH ROW EXECUTE FUNCTION public.signup_request_decided();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
declare _name text := coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name');
begin
  insert into public.profiles (id, email, full_name) values (new.id, new.email, _name) on conflict (id) do nothing;
  if lower(new.email) = 'orkestmanager@euregiojeugdorkest.com' then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  elsif not exists (select 1 from public.allowed_emails where lower(email) = lower(new.email)) then
    insert into public.signup_requests (user_id, email, name) values (new.id, new.email, _name) on conflict do nothing;
    perform public.notify_admins('Nieuwe aanmelding', coalesce(_name, new.email) || ' wil toegang tot het ledengedeelte.', '/leden');
  end if;
  return new;
end; $$;

-- Backfill requests for existing accounts without access
INSERT INTO public.signup_requests (user_id, email, name)
SELECT p.id, p.email, p.full_name FROM public.profiles p
WHERE p.email IS NOT NULL AND NOT public.is_member(p.id)
ON CONFLICT DO NOTHING;