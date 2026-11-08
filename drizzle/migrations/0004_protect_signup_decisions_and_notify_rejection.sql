CREATE OR REPLACE FUNCTION public.signup_request_decided()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
begin
  if new.user_id is distinct from old.user_id or new.email is distinct from old.email or new.name is distinct from old.name or new.created_at is distinct from old.created_at then
    raise exception 'Aanmeldingsgegevens mogen niet worden gewijzigd';
  end if;
  if old.status <> 'pending' or new.status not in ('approved','rejected') then
    raise exception 'Deze aanmelding is al beoordeeld of de beslissing is ongeldig';
  end if;
  new.decided_at := now();
  if new.status = 'approved' then
    insert into public.allowed_emails (email, note)
    select lower(new.email), new.name where not exists (select 1 from public.allowed_emails where lower(email) = lower(new.email));
    insert into public.notifications (user_id, title, body, link)
    values (new.user_id, 'Welkom bij het EJO!', 'Je hebt nu toegang tot het ledengedeelte. Vul je profiel aan.', '/profiel');
  else
    insert into public.notifications (user_id, title, body, link)
    values (new.user_id, 'Aanmelding afgewezen', 'De orkestmanager heeft je aanmelding niet goedgekeurd. Neem contact op bij vragen.', '/agenda');
  end if;
  return new;
end; $$;