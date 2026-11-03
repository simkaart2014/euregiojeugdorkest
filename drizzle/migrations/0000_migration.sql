create type public.app_role as enum ('admin', 'member');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Users read own roles" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

-- Allowed emails (access list managed by orchestra manager)
create table public.allowed_emails (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  note text,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.allowed_emails to authenticated;
grant all on public.allowed_emails to service_role;
alter table public.allowed_emails enable row level security;
create policy "Admins manage allowed emails" on public.allowed_emails for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

insert into public.allowed_emails (email, note) values ('orkestmanager@euregiojeugdorkest.com', 'Orkestmanager');

create or replace function public.is_member(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(_user_id, 'admin') or exists (
    select 1 from public.allowed_emails a
    join auth.users u on lower(u.email) = lower(a.email)
    where u.id = _user_id
  )
$$;

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  instrument text,
  address text,
  birth_date date,
  emergency_contact text,
  notes text,
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Own profile read" on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "Own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "Own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'))
  on conflict (id) do nothing;
  if lower(new.email) = 'orkestmanager@euregiojeugdorkest.com' then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Activities
create table public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null default 'repetitie',
  starts_at timestamptz not null,
  ends_at timestamptz,
  location_name text not null default '',
  location_address text not null default '',
  description text,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.activities to authenticated;
grant all on public.activities to service_role;
alter table public.activities enable row level security;
create policy "Members read activities" on public.activities for select to authenticated using (public.is_member(auth.uid()));
create policy "Admins write activities" on public.activities for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- Announcements
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  event_date date,
  location_name text not null default '',
  location_address text not null default '',
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.announcements to authenticated;
grant all on public.announcements to service_role;
alter table public.announcements enable row level security;
create policy "Members read announcements" on public.announcements for select to authenticated using (public.is_member(auth.uid()));
create policy "Admins write announcements" on public.announcements for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

insert into public.activities (title, kind, starts_at, ends_at, location_name, location_address, description) values
('Wekelijkse repetitie', 'repetitie', '2026-11-14 10:00+01', '2026-11-14 13:00+01', 'Muziekschool Maastricht', 'Herbenusstraat 89, Maastricht', 'Neem je eigen lessenaar mee.'),
('Extra repetitie strijkers', 'repetitie', '2026-11-21 14:00+01', '2026-11-21 16:30+01', 'Theater aan het Vrijthof', 'Vrijthof 47, Maastricht', 'Alleen voor strijkers.'),
('Winterconcert', 'concert', '2026-12-13 19:30+01', '2026-12-13 21:30+01', 'Philharmonie Luxembourg', '1 Place de l''Europe, Luxembourg', 'Concertkleding: zwart. Verzamelen om 18:00.');

insert into public.announcements (title, body, event_date, location_name, location_address) values
('Concertkleding winterconcert', 'Iedereen draagt volledig zwart. Vergeet je map met bladmuziek niet.', '2026-12-13', 'Philharmonie Luxembourg', '1 Place de l''Europe, Luxembourg');