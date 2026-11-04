import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MemberGate } from "@/components/MemberGate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useT } from "@/lib/i18n";
import { useLogo } from "@/hooks/use-logo";
import { fmtDate, fmtTime, kindKey, toLocalInput } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/beheer")({
  head: () => ({
    meta: [
      { title: "Beheer — Euregio Jeugd Orkest" },
      { name: "description", content: "Beheer van activiteiten, berichten en ledentoegang." },
      { property: "og:title", content: "Beheer — Euregio Jeugd Orkest" },
      { property: "og:description", content: "Beheeromgeving voor de orkestmanager." },
    ],
  }),
  component: () => (
    <MemberGate adminOnly>
      <Beheer />
    </MemberGate>
  ),
});

function Beheer() {
  const { t } = useT();
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-semibold">{t("admin")}</h1>
      <Tabs defaultValue="act" className="mt-6">
        <TabsList className="flex-wrap">
          <TabsTrigger value="act">{t("activities")}</TabsTrigger>
          <TabsTrigger value="msg">{t("messages")}</TabsTrigger>
          <TabsTrigger value="access">{t("accessList")}</TabsTrigger>
          <TabsTrigger value="members">{t("members")}</TabsTrigger>
          <TabsTrigger value="brand">{t("branding")}</TabsTrigger>
        </TabsList>
        <TabsContent value="act"><Activities /></TabsContent>
        <TabsContent value="msg"><Messages /></TabsContent>
        <TabsContent value="access"><Access /></TabsContent>
        <TabsContent value="members"><Members /></TabsContent>
        <TabsContent value="brand"><Branding /></TabsContent>
      </Tabs>
    </div>
  );
}

const Field = ({ id, label, children }: { id: string; label: string; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <Label htmlFor={id}>{label}</Label>
    {children}
  </div>
);

type Act = { id?: string; title: string; kind: string; starts_at: string; ends_at: string; location_name: string; location_address: string; description: string };
const emptyAct: Act = { title: "", kind: "repetitie", starts_at: "", ends_at: "", location_name: "", location_address: "", description: "" };

function Activities() {
  const { t, lang } = useT();
  const qc = useQueryClient();
  const [edit, setEdit] = useState<Act | null>(null);
  const { data = [] } = useQuery({
    queryKey: ["activities"],
    queryFn: async () => (await supabase.from("activities").select("*").order("starts_at", { ascending: false })).data ?? [],
  });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    const row = {
      title: edit.title,
      kind: edit.kind,
      starts_at: new Date(edit.starts_at).toISOString(),
      ends_at: edit.ends_at ? new Date(edit.ends_at).toISOString() : null,
      location_name: edit.location_name,
      location_address: edit.location_address,
      description: edit.description || null,
    };
    const { error } = edit.id
      ? await supabase.from("activities").update(row).eq("id", edit.id)
      : await supabase.from("activities").insert(row);
    if (error) { toast.error(error.message); return; }
    toast.success(t("saved"));
    setEdit(null);
    qc.invalidateQueries({ queryKey: ["activities"] });
  };

  const del = async (id: string) => {
    if (!confirm(t("confirmDelete"))) return;
    await supabase.from("activities").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["activities"] });
  };

  return (
    <div className="space-y-3">
      <Button onClick={() => setEdit(emptyAct)}><Plus className="h-4 w-4" />{t("newActivity")}</Button>
      {data.map((a) => (
        <div key={a.id} className="flex items-center gap-3 rounded-xl border bg-card p-3 shadow-card">
          <div className="min-w-0 flex-1">
            <div className="font-semibold">{a.title} <span className="text-xs font-normal text-muted-foreground">· {t(kindKey(a.kind))}</span></div>
            <div className="text-sm capitalize text-muted-foreground">{fmtDate(a.starts_at, lang)} · {fmtTime(a.starts_at, lang)} · {a.location_name}</div>
          </div>
          <Button size="icon" variant="ghost" aria-label={t("edit")} onClick={() => setEdit({
            id: a.id, title: a.title, kind: a.kind, starts_at: toLocalInput(a.starts_at), ends_at: toLocalInput(a.ends_at),
            location_name: a.location_name, location_address: a.location_address, description: a.description ?? "",
          })}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" aria-label={t("delete")} onClick={() => del(a.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
        </div>
      ))}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{edit?.id ? t("edit") : t("newActivity")}</DialogTitle></DialogHeader>
          {edit && (
            <form onSubmit={save} className="space-y-3">
              <Field id="title" label={t("title")}><Input id="title" required value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
              <Field id="kind" label={t("type")}>
                <select id="kind" className="h-9 w-full rounded-md border bg-background px-3 text-sm" value={edit.kind} onChange={(e) => setEdit({ ...edit, kind: e.target.value })}>
                  <option value="repetitie">{t("rehearsal")}</option>
                  <option value="concert">{t("concert")}</option>
                  <option value="overig">{t("other")}</option>
                </select>
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field id="s" label={t("start")}><Input id="s" type="datetime-local" required value={edit.starts_at} onChange={(e) => setEdit({ ...edit, starts_at: e.target.value })} /></Field>
                <Field id="e" label={t("end")}><Input id="e" type="datetime-local" value={edit.ends_at} onChange={(e) => setEdit({ ...edit, ends_at: e.target.value })} /></Field>
              </div>
              <Field id="ln" label={t("locationName")}><Input id="ln" required value={edit.location_name} onChange={(e) => setEdit({ ...edit, location_name: e.target.value })} /></Field>
              <Field id="la" label={t("address")}><Input id="la" value={edit.location_address} onChange={(e) => setEdit({ ...edit, location_address: e.target.value })} /></Field>
              <Field id="d" label={t("description")}><Textarea id="d" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEdit(null)}>{t("cancel")}</Button>
                <Button type="submit">{t("save")}</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

type Msg = { id?: string; title: string; body: string; event_date: string; location_name: string; location_address: string };
const emptyMsg: Msg = { title: "", body: "", event_date: "", location_name: "", location_address: "" };

function Messages() {
  const { t } = useT();
  const qc = useQueryClient();
  const [edit, setEdit] = useState<Msg | null>(null);
  const { data = [] } = useQuery({
    queryKey: ["announcements"],
    queryFn: async () => (await supabase.from("announcements").select("*").order("created_at", { ascending: false })).data ?? [],
  });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    const row = { title: edit.title, body: edit.body, event_date: edit.event_date || null, location_name: edit.location_name, location_address: edit.location_address };
    const { error } = edit.id
      ? await supabase.from("announcements").update(row).eq("id", edit.id)
      : await supabase.from("announcements").insert(row);
    if (error) { toast.error(error.message); return; }
    toast.success(t("saved"));
    setEdit(null);
    qc.invalidateQueries({ queryKey: ["announcements"] });
  };
  const del = async (id: string) => {
    if (!confirm(t("confirmDelete"))) return;
    await supabase.from("announcements").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["announcements"] });
  };

  return (
    <div className="space-y-3">
      <Button onClick={() => setEdit(emptyMsg)}><Plus className="h-4 w-4" />{t("newMessage")}</Button>
      {data.map((m) => (
        <div key={m.id} className="flex items-center gap-3 rounded-xl border bg-card p-3 shadow-card">
          <div className="min-w-0 flex-1">
            <div className="font-semibold">{m.title}</div>
            <div className="truncate text-sm text-muted-foreground">{m.body}</div>
          </div>
          <Button size="icon" variant="ghost" aria-label={t("edit")} onClick={() => setEdit({
            id: m.id, title: m.title, body: m.body, event_date: m.event_date ?? "", location_name: m.location_name, location_address: m.location_address,
          })}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" aria-label={t("delete")} onClick={() => del(m.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
        </div>
      ))}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{edit?.id ? t("edit") : t("newMessage")}</DialogTitle></DialogHeader>
          {edit && (
            <form onSubmit={save} className="space-y-3">
              <Field id="mt" label={t("title")}><Input id="mt" required value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
              <Field id="mb" label={t("body")}><Textarea id="mb" rows={5} required value={edit.body} onChange={(e) => setEdit({ ...edit, body: e.target.value })} /></Field>
              <Field id="md" label={t("date")}><Input id="md" type="date" value={edit.event_date} onChange={(e) => setEdit({ ...edit, event_date: e.target.value })} /></Field>
              <Field id="mln" label={t("locationName")}><Input id="mln" value={edit.location_name} onChange={(e) => setEdit({ ...edit, location_name: e.target.value })} /></Field>
              <Field id="mla" label={t("address")}><Input id="mla" value={edit.location_address} onChange={(e) => setEdit({ ...edit, location_address: e.target.value })} /></Field>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEdit(null)}>{t("cancel")}</Button>
                <Button type="submit">{t("save")}</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Access() {
  const { t } = useT();
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const { data = [] } = useQuery({
    queryKey: ["allowed"],
    queryFn: async () => (await supabase.from("allowed_emails").select("*").order("email")).data ?? [],
  });
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("allowed_emails").insert({ email: email.trim().toLowerCase(), note: note || null });
    if (error) { toast.error(error.message); return; }
    setEmail("");
    setNote("");
    qc.invalidateQueries({ queryKey: ["allowed"] });
  };
  const del = async (id: string) => {
    if (!confirm(t("confirmDelete"))) return;
    await supabase.from("allowed_emails").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["allowed"] });
  };
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{t("accessHint")}</p>
      <form onSubmit={add} className="flex flex-col gap-2 sm:flex-row">
        <Input type="email" required placeholder={t("addEmail")} value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input placeholder={t("noteOpt")} value={note} onChange={(e) => setNote(e.target.value)} />
        <Button type="submit"><Plus className="h-4 w-4" />{t("add")}</Button>
      </form>
      <ul className="divide-y rounded-xl border bg-card">
        {data.map((a) => (
          <li key={a.id} className="flex items-center gap-3 px-4 py-2.5">
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{a.email}</div>
              {a.note && <div className="text-xs text-muted-foreground">{a.note}</div>}
            </div>
            <Button size="icon" variant="ghost" aria-label={t("delete")} onClick={() => del(a.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Members() {
  const { t } = useT();
  const { data = [] } = useQuery({
    queryKey: ["profiles-all"],
    queryFn: async () => (await supabase.from("profiles").select("*").order("full_name")).data ?? [],
  });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {data.map((p) => (
        <div key={p.id} className="rounded-xl border bg-card p-4 text-sm shadow-card">
          <div className="font-semibold">{p.full_name || "—"}</div>
          <div className="text-muted-foreground">{p.email}</div>
          {p.instrument && <div>{t("instrument")}: {p.instrument}</div>}
          {p.phone && <div>{t("phone")}: {p.phone}</div>}
          {p.emergency_contact && <div>{t("emergency")}: {p.emergency_contact}</div>}
        </div>
      ))}
    </div>
  );
}

function Branding() {
  const { t } = useT();
  const qc = useQueryClient();
  const logo = useLogo();
  const upload = (file?: File) => {
    if (!file) return;
    if (file.size > 400_000) { toast.error(t("logoTooBig")); return; }
    const r = new FileReader();
    r.onload = async () => {
      const { error } = await supabase.from("site_settings").upsert({ key: "logo", value: String(r.result), updated_at: new Date().toISOString() });
      if (error) { toast.error(error.message); return; }
      toast.success(t("saved"));
      qc.invalidateQueries({ queryKey: ["site-logo"] });
    };
    r.readAsDataURL(file);
  };
  const reset = async () => {
    await supabase.from("site_settings").delete().eq("key", "logo");
    qc.invalidateQueries({ queryKey: ["site-logo"] });
  };
  return (
    <div className="space-y-4 rounded-xl border bg-card p-4 shadow-card">
      <div className="flex items-center gap-4">
        <img src={logo} alt="Logo" className="h-20 w-20 rounded-lg border object-contain p-1" />
        <p className="text-sm text-muted-foreground">{t("logoHelp")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" className="max-w-xs" onChange={(e) => upload(e.target.files?.[0])} />
        <Button variant="outline" onClick={reset}>{t("logoReset")}</Button>
      </div>
    </div>
  );
}
