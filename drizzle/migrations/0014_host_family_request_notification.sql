CREATE OR REPLACE FUNCTION public.logistics_registration_events()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _activity_title text; _title text;
BEGIN
  SELECT title INTO _activity_title FROM public.activities WHERE id = NEW.activity_id;
  IF TG_TABLE_NAME = 'carpool_posts' THEN
    _title := CASE WHEN NEW.kind = 'offer' THEN 'Nieuwe rit aangeboden' ELSE 'Nieuwe carpoolaanvraag' END;
  ELSE
    _title := CASE WHEN NEW.kind = 'request' THEN 'Plaats in gastgezin gezocht' ELSE 'Nieuw gastgezin aangemeld' END;
  END IF;
  PERFORM public.notify_admins(_title, COALESCE(_activity_title, 'Activiteit'), '/agenda');
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.logistics_registration_events() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.logistics_registration_events() TO service_role;