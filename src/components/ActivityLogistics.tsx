import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Baby, CarFront, House, Mail, MessageCircle, FilePenLine, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useMember } from "@/hooks/use-member";
import { useT } from "@/lib/i18n";
import { carpoolEmailHref, validCarpoolPost, validHostFamily } from "@/lib/logistics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type CarpoolKind = "request" | "offer";
type CarpoolRow = {
  id: string;
  user_id: string;
  kind: string;
  seats: number;
  departure: string;
  notes: string;
};
type HostRow = {
  id: string;
  user_id: string;
  persons: number;
  children: number;
  notes: string;
  kind: "offer" | "request";
};
type MemberContact = { id: string; name: string; email: string | null; phone: string | null; city: string | null };

export function ActivityLogistics({ activityId, title }: { activityId: string; title: string }) {
  return (
    <>
      <Carpool activityId={activityId} title={title} />
      <HostFamily activityId={activityId} title={title} />
    </>
  );
}

function useLogisticsContacts(activityId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["logistics-contacts", activityId],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("logistics_contacts", { _activity_id: activityId });
      if (error) throw error;
      return new Map((data as MemberContact[]).map((member) => [member.id, member]));
    },
  });
}

function ContactDetails({ contact }: { contact: MemberContact | undefined }) {
  const { tt, t } = useT();
  if (!contact) return <p className="mt-1 text-muted-foreground">{t("loadError")}</p>;
  return (
    <div className="mt-2 space-y-1 break-words text-muted-foreground">
      <p>{t("phone")}: {contact.phone ? <a className="underline" href={`tel:${contact.phone}`}>{contact.phone}</a> : t("logisticsNoContact")}</p>
      <p>{tt("Woonplaats", "Town or city")}: {contact.city || t("logisticsNoContact")}</p>
      <p>{t("email")}: {contact.email ? <a className="underline" href={`mailto:${contact.email}`}>{contact.email}</a> : t("logisticsNoContact")}</p>
    </div>
  );
}

function Carpool({ activityId, title }: { activityId: string; title: string }) {
  const { tt, t } = useT();
  const { data: me } = useMember();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<CarpoolKind>("request");
  const [seats, setSeats] = useState(1);
  const [departure, setDeparture] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [recipient, setRecipient] = useState("");
  const key = ["carpool-posts", activityId, me?.user?.id, me?.isAdmin];
  const rowsQuery = useQuery({
    queryKey: key,
    enabled: !!me?.user,
    queryFn: async () => {
      const { data, error } = await supabase.from("carpool_posts").select("*").eq("activity_id", activityId).order("created_at");
      if (error) throw error;
      return data as CarpoolRow[];
    },
  });
  const contactsQuery = useLogisticsContacts(activityId, open && !!(me?.isMember || me?.isAdmin));
  const rows = rowsQuery.data ?? [];
  const own = rows.find((row) => row.user_id === me?.user?.id);
  const valid = validCarpoolPost(seats, departure);

  const openForm = () => {
    setKind(own?.kind === "offer" ? "offer" : "request");
    setSeats(own?.seats ?? 1);
    setDeparture(own?.departure ?? "");
    setNotes(own?.notes ?? "");
    setMessage("");
    setRecipient("");
    setOpen(true);
  };
  const fillMessage = () => {
    if (!valid) return;
    const values: Record<string, string> = { activity: title, seats: String(seats), departure: departure.trim(), notes: notes.trim() };
    setMessage(t(kind === "offer" ? "carpoolOfferTemplate" : "carpoolRequestTemplate")
      .replace(/\{(activity|seats|departure|notes)\}/g, (_, key: string) => values[key] ?? "")
      .replace(/\n{3,}/g, "\n\n"));
  };
  const refresh = async () => {
    await qc.invalidateQueries({ queryKey: ["carpool-posts"] });
    qc.invalidateQueries({ queryKey: ["notifications"] });
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!me?.user || !valid || saving) return;
    setSaving(true);
    const values = { kind, seats, departure: departure.trim(), notes: notes.trim(), updated_at: new Date().toISOString() };
    try {
      const result = own
        ? await supabase.from("carpool_posts").update(values).eq("id", own.id)
        : await supabase.from("carpool_posts").insert({ ...values, activity_id: activityId, user_id: me.user.id });
      if (result.error) throw result.error;
      await refresh();
      setOpen(false);
      toast.success(tt("Je carpoolaanmelding is opgeslagen.", "Your carpool registration has been saved."));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("loadError"));
    } finally {
      setSaving(false);
        }
  };
  const remove = async (id: string) => {
    if (!window.confirm(t("confirmDelete"))) return;
    const { error } = await supabase.from("carpool_posts").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    await refresh();
    if (id === own?.id) setOpen(false);
  };
  const emailHref = carpoolEmailHref(recipient, title, message);
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(message)}`;

  return (
    <>
      <Button type="button" size="sm" variant="outline" onClick={openForm}>
        <CarFront className="h-4 w-4" />
        {own ? tt("Carpool aangemeld", "Carpool registered") : "Carpool"}
      </Button>
      <Dialog open={open} onOpenChange={(next) => { if (!saving) setOpen(next); }}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Carpool</DialogTitle>
            <DialogDescription>{title}</DialogDescription>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant={kind === "request" ? "default" : "outline"} aria-pressed={kind === "request"} onClick={() => setKind("request")}>
                {tt("Ik zoek een rit", "I need a ride")}
              </Button>
              <Button type="button" variant={kind === "offer" ? "default" : "outline"} aria-pressed={kind === "offer"} onClick={() => setKind("offer")}>
                {tt("Ik bied een rit aan", "I offer a ride")}
              </Button>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`carpool-seats-${activityId}`}>{kind === "offer" ? tt("Aantal vrije plaatsen", "Available seats") : tt("Aantal personen", "Number of people")}</Label>
              <Input id={`carpool-seats-${activityId}`} type="number" min={1} step={1} required value={seats} onChange={(event) => setSeats(event.target.valueAsNumber || 0)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`carpool-departure-${activityId}`}>{tt("Vertrekplaats", "Departure place")} · {t("required")}</Label>
              <Input id={`carpool-departure-${activityId}`} required value={departure} onChange={(event) => setDeparture(event.target.value)} placeholder={tt("Bijv. Maastricht", "E.g. Maastricht")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`carpool-notes-${activityId}`}>{t("noteOpt")}</Label>
              <Textarea id={`carpool-notes-${activityId}`} rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={tt("Bijv. instrument, gewenste vertrektijd of onderweg ophalen", "E.g. instrument, preferred departure time or pickup on the way")} />
            </div>
            <section className="space-y-3 border-t pt-3" aria-label={t("carpoolShare")}>
              <h3 className="text-sm font-semibold">{t("carpoolShare")}</h3>
              <Button type="button" size="sm" variant="secondary" disabled={!valid} onClick={fillMessage}>
                <FilePenLine className="h-4 w-4" />{t("carpoolFillMessage")}
              </Button>
              {message && (
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor={`carpool-message-${activityId}`}>{t("carpoolMessage")}</Label>
                    <Textarea id={`carpool-message-${activityId}`} rows={6} value={message} onChange={(event) => setMessage(event.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`carpool-recipient-${activityId}`}>{t("carpoolRecipient")}</Label>
                    <Input id={`carpool-recipient-${activityId}`} type="email" value={recipient} onChange={(event) => setRecipient(event.target.value)} autoComplete="off" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {emailHref ? (
                      <Button type="button" size="sm" variant="outline" asChild>
                        <a href={emailHref}><Mail className="h-4 w-4" />{t("carpoolEmail")}</a>
                      </Button>
                    ) : (
                      <Button type="button" size="sm" variant="outline" disabled><Mail className="h-4 w-4" />{t("carpoolEmail")}</Button>
                    )}
                    {message.trim() ? (
                      <Button type="button" size="sm" variant="outline" asChild>
                        <a href={whatsappHref} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" />{t("carpoolWhatsapp")}</a>
                      </Button>
                    ) : (
                      <Button type="button" size="sm" variant="outline" disabled><MessageCircle className="h-4 w-4" />{t("carpoolWhatsapp")}</Button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{t("carpoolShareHelp")}</p>
                </div>
              )}
            </section>
            <div className="flex flex-wrap justify-between gap-2">
              <div>{own && <Button type="button" variant="ghost" className="text-destructive" onClick={() => remove(own.id)}><Trash2 className="h-4 w-4" />{t("delete")}</Button>}</div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("cancel")}</Button>
                <Button type="submit" disabled={!valid || saving}>{t("save")}</Button>
              </div>
            </div>
          </form>
          {(me?.isMember || me?.isAdmin) && (
            <section className="space-y-3 border-t pt-4" aria-label={tt("Carpooloverzicht voor leden", "Carpool overview for members")}>
              <h3 className="font-semibold">{tt("Alle auto's en carpoolaanvragen", "All cars and carpool requests")}</h3>
              <p className="text-xs text-muted-foreground">{t("logisticsPrivacy")}</p>
              {(rowsQuery.isError || contactsQuery.isError) && <p className="text-sm text-destructive">{t("loadError")}</p>}
              {rows.length === 0 && <p className="text-sm text-muted-foreground">{tt("Nog geen carpoolaanmeldingen.", "No carpool registrations yet.")}</p>}
              <CarpoolGroup title={tt("Ritten gezocht", "Rides requested")} rows={rows.filter((row) => row.kind === "request")} contacts={contactsQuery.data} canDelete={!!me.isAdmin} onDelete={remove} />
              <CarpoolGroup title={tt("Ritten aangeboden", "Rides offered")} rows={rows.filter((row) => row.kind === "offer")} contacts={contactsQuery.data} canDelete={!!me.isAdmin} onDelete={remove} />
            </section>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function CarpoolGroup({ title, rows, contacts, canDelete, onDelete }: { title: string; rows: CarpoolRow[]; contacts: Map<string, MemberContact> | undefined; canDelete: boolean; onDelete: (id: string) => void }) {
  const { tt } = useT();
  if (rows.length === 0) return null;
  return (
    <div>
      <h4 className="text-sm font-semibold">{title} · {rows.length}</h4>
      <ul className="mt-2 space-y-2">
        {rows.map((row) => (
          <li key={row.id} className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-sm">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{contacts?.get(row.user_id)?.name ?? tt("Lid", "Member")} · {row.seats} {row.kind === "offer" ? tt("vrije plaatsen", "seats") : tt("personen", "people")}</p>
              <p>{tt("Vertrek", "Departure")}: {row.departure}</p>
              {row.notes && <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{row.notes}</p>}
              <ContactDetails contact={contacts?.get(row.user_id)} />
            </div>
            {canDelete && <Button type="button" size="icon" variant="ghost" aria-label={tt("Aanmelding verwijderen", "Delete registration")} onClick={() => onDelete(row.id)}><Trash2 className="h-4 w-4" /></Button>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function HostFamily({ activityId, title }: { activityId: string; title: string }) {
  const { tt, t } = useT();
  const { data: me } = useMember();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [persons, setPersons] = useState(1);
  const [children, setChildren] = useState(0);
  const [notes, setNotes] = useState("");
  const [kind, setKind] = useState<"offer" | "request">("offer");
  const [saving, setSaving] = useState(false);
  const key = ["host-families", activityId, me?.user?.id, me?.isAdmin];
  const rowsQuery = useQuery({
    queryKey: key,
    enabled: !!me?.user,
    queryFn: async () => {
      const { data, error } = await supabase.from("host_family_registrations").select("*").eq("activity_id", activityId).order("created_at");
      if (error) throw error;
      return data as HostRow[];
    },
  });
  const contactsQuery = useLogisticsContacts(activityId, open && !!(me?.isMember || me?.isAdmin));
  const rows = rowsQuery.data ?? [];
  const own = rows.find((row) => row.user_id === me?.user?.id);
  const valid = validHostFamily(persons, children);

  const openForm = () => {
    setPersons(own?.persons ?? 1);
    setChildren(own?.children ?? 0);
    setNotes(own?.notes ?? "");
    setKind(own?.kind ?? "offer");
    setOpen(true);
  };
  const refresh = async () => {
    await qc.invalidateQueries({ queryKey: ["host-families"] });
    qc.invalidateQueries({ queryKey: ["notifications"] });
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!me?.user || !valid || saving) return;
    setSaving(true);
    const values = { kind, persons, children, notes: notes.trim(), updated_at: new Date().toISOString() };
    try {
      const result = own
        ? await supabase.from("host_family_registrations").update(values).eq("id", own.id)
        : await supabase.from("host_family_registrations").insert({ ...values, activity_id: activityId, user_id: me.user.id });
      if (result.error) throw result.error;
      await refresh();
      setOpen(false);
      toast.success(kind === "offer" ? tt("Je gastgezin is geregistreerd.", "Your host family has been registered.") : tt("Je verzoek voor een gastgezin is geregistreerd.", "Your host family request has been registered."));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("loadError"));
    } finally {
      setSaving(false);
    }
  };
  const remove = async (id: string) => {
    if (!window.confirm(t("confirmDelete"))) return;
    const { error } = await supabase.from("host_family_registrations").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    await refresh();
    if (id === own?.id) setOpen(false);
  };

  return (
    <>
      <Button type="button" size="sm" variant="outline" onClick={openForm}>
        <House className="h-4 w-4" />
        {own ? (own.kind === "request" ? tt("Gastgezin gezocht", "Host family requested") : tt("Gastgezin aangemeld", "Host family registered")) : tt("Gastgezin", "Host family")}
      </Button>
      <Dialog open={open} onOpenChange={(next) => { if (!saving) setOpen(next); }}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{tt("Gastgezin", "Host family")}</DialogTitle>
            <DialogDescription>{title}</DialogDescription>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-2 gap-2" role="group" aria-label={tt("Soort aanmelding", "Registration type")}>
              <Button type="button" variant={kind === "offer" ? "default" : "outline"} aria-pressed={kind === "offer"} onClick={() => setKind("offer")}>{tt("Ik bied een plaats aan", "I offer a place")}</Button>
              <Button type="button" variant={kind === "request" ? "default" : "outline"} aria-pressed={kind === "request"} onClick={() => setKind("request")}>{tt("Ik zoek een plaats", "I need a place")}</Button>
            </div>
            <p className="text-sm text-muted-foreground">{kind === "offer" ? tt("Geef aan hoeveel gasten je kunt ontvangen. Het aantal kinderen is onderdeel van het totaal.", "Enter how many guests you can host. The number of children is included in the total.") : tt("Geef aan voor hoeveel personen je een plaats zoekt. Het aantal kinderen is onderdeel van het totaal.", "Enter how many people need a place. The number of children is included in the total.")}</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor={`host-persons-${activityId}`} className="flex items-center gap-1.5"><Users className="h-4 w-4" />{kind === "offer" ? tt("Aantal gasten", "Number of guests") : tt("Aantal personen", "Number of people")}</Label>
                <Input id={`host-persons-${activityId}`} type="number" min={1} step={1} required value={persons} onChange={(event) => setPersons(event.target.valueAsNumber || 0)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`host-children-${activityId}`} className="flex items-center gap-1.5"><Baby className="h-4 w-4" />{tt("Daarvan kinderen", "Of whom children")}</Label>
                <Input id={`host-children-${activityId}`} type="number" min={0} max={persons} step={1} required value={children} onChange={(event) => setChildren(event.target.valueAsNumber || 0)} />
              </div>
            </div>
            {!valid && <p className="text-sm text-destructive">{tt("Vul minimaal één gast in; het aantal kinderen mag niet hoger zijn dan het totaal.", "Enter at least one guest; the number of children cannot exceed the total.")}</p>}
            <div className="space-y-2">
              <Label htmlFor={`host-notes-${activityId}`}>{t("noteOpt")}</Label>
              <Textarea id={`host-notes-${activityId}`} rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={tt("Bijv. dieet, huisdieren of bijzonderheden over de slaapplek", "E.g. diet, pets or details about the sleeping place")} />
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <div>{own && <Button type="button" variant="ghost" className="text-destructive" onClick={() => remove(own.id)}><Trash2 className="h-4 w-4" />{t("delete")}</Button>}</div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("cancel")}</Button>
                <Button type="submit" disabled={!valid || saving}>{t("save")}</Button>
              </div>
            </div>
          </form>
          {(me?.isMember || me?.isAdmin) && (
            <section className="border-t pt-4" aria-label={tt("Gastgezinoverzicht voor leden", "Host family overview for members")}>
              <h3 className="mt-3 font-semibold">{tt("Alle gastgezinnen en verzoeken", "All host families and requests")}</h3>
              <p className="mt-2 text-xs text-muted-foreground">{t("logisticsPrivacy")}</p>
              {(rowsQuery.isError || contactsQuery.isError) && <p className="mt-2 text-sm text-destructive">{t("loadError")}</p>}
              {(["offer", "request"] as const).map((k) => { const list = rows.filter((row) => (row.kind ?? "offer") === k); return (
              <div key={k} className="mt-3">
              <h3 className="font-semibold">{k === "offer" ? tt("Aangeboden plaatsen", "Offered places") : tt("Gezochte plaatsen", "Requested places")} · {list.length}</h3>
              {list.length === 0 && <p className="mt-2 text-sm text-muted-foreground">{tt("Nog niets aangemeld.", "Nothing registered yet.")}</p>}
              <ul className="mt-2 space-y-2">
                {list.map((row) => (
                  <li key={row.id} className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{contactsQuery.data?.get(row.user_id)?.name ?? tt("Lid", "Member")}</p>
                      <p>{row.persons} {row.kind === "request" ? tt("personen", "people") : tt("gasten", "guests")} · {row.children} {tt("kinderen", "children")}</p>
                      {row.notes && <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{row.notes}</p>}
                      <ContactDetails contact={contactsQuery.data?.get(row.user_id)} />
                    </div>
                    {(me.isAdmin || row.user_id === me.user?.id) && <Button type="button" size="icon" variant="ghost" aria-label={tt("Gastgezin verwijderen", "Delete host family")} onClick={() => remove(row.id)}><Trash2 className="h-4 w-4" /></Button>}
                  </li>
                ))}
              </ul>
              </div>); })}
            </section>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
