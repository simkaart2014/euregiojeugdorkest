import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Download, X, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useMember } from "@/hooks/use-member";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ProfileForm } from "@/components/ProfileForm";
import { useT } from "@/lib/i18n";
import { contributionSchoolYears, schoolYearLabel } from "@/lib/school-year";
import { ageFrom, ALL_FIELDS, displayValue, fullName, label, missingFields, needsYearlyCheck } from "@/lib/profile-schema";

export const Route = createFileRoute("/_authenticated/leden")({
  head: () => ({
    meta: [
      { title: "Leden — Euregio Jeugd Orkest" },
      { name: "description", content: "Ledenbeheer voor de orkestmanager en het bestuur." },
      { property: "og:title", content: "Leden — Euregio Jeugd Orkest" },
      { property: "og:description", content: "Ledenbeheer van het Euregio Jeugd Orkest." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Leden,
});

type Row = Record<string, unknown> & { id: string };

function Leden() {
  const { data: me, isLoading } = useMember();
  const { tt } = useT();
  if (isLoading || !me) return <div className="py-20 text-center text-muted-foreground">…</div>;
  if (!me.isStaff && !me.isTreasurer) return <div className="py-20 text-center">{tt("Geen toegang.", "No access.")}</div>;
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <h1 className="text-3xl font-semibold">{tt("Leden", "Members")}</h1>
      {me.isAdmin && <SignupRequests />}
      {me.isStaff ? <MemberList canRoles={me.isAdmin} canContrib={me.isTreasurer} /> : <ContribOnly />}
    </div>
  );
}

function SignupRequests() {
  const { tt, lang } = useT();
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["signup-requests"],
    queryFn: async () => (await supabase.from("signup_requests").select("*").eq("status", "pending").order("created_at")).data ?? [],
  });
  const decide = async (id: string, status: "approved" | "rejected") => {
    const { error } = await supabase.from("signup_requests").update({ status, decided_at: new Date().toISOString() }).eq("user_id", id);
    if (error) { toast.error(error.message); return; }
    toast.success(status === "approved" ? tt("Goedgekeurd", "Approved") : tt("Afgewezen", "Rejected"));
    qc.invalidateQueries({ queryKey: ["signup-requests"] });
    qc.invalidateQueries({ queryKey: ["allowed"] });
  };
  if (data.length === 0) return null;
  return (
    <section className="rounded-2xl border-2 border-primary/40 bg-accent/40 p-4">
      <h2 className="font-semibold">{tt("Nieuwe aanmeldingen", "New sign-ups")} ({data.length})</h2>
      <ul className="mt-3 divide-y rounded-xl border bg-card">
        {data.map((r) => (
          <li key={r.user_id} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{r.name || r.email}</div>
              <div className="truncate text-xs text-muted-foreground">{r.email} · {new Date(r.created_at).toLocaleDateString(lang === "nl" ? "nl-NL" : "en-GB")}</div>
            </div>
            <Button size="icon" aria-label={tt("Goedkeuren", "Approve")} onClick={() => decide(r.user_id, "approved")}><Check className="h-4 w-4" /></Button>
            <Button size="icon" variant="destructive" aria-label={tt("Afwijzen", "Reject")} onClick={() => decide(r.user_id, "rejected")}><X className="h-4 w-4" /></Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function useProfiles() {
  return useQuery({
    queryKey: ["profiles-all"],
    queryFn: async () => ((await supabase.from("profiles").select("*").order("last_name")).data ?? []) as Row[],
  });
}
function useContribs() {
  return useQuery({
    queryKey: ["contribs-all"],
    queryFn: async () => (await supabase.from("contributions").select("*")).data ?? [],
  });
}

function MemberList({ canRoles, canContrib }: { canRoles: boolean; canContrib: boolean }) {
  const { tt, lang } = useT();
  const { data = [] } = useProfiles();
  const { data: contribs = [] } = useContribs();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Row | null>(null);
  const list = data.filter((p) => fullName(p).toLowerCase().includes(q.toLowerCase()) || String(p["email"] ?? "").includes(q.toLowerCase()));

  const exportXlsx = async () => {
    const { data: notes } = await supabase.from("member_admin").select("*");
    const ExcelJS = (await import("exceljs")).default;
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Leden");
    const years = [...new Set(contribs.map((c) => c.year))].sort();
    ws.columns = [
      ...ALL_FIELDS.filter((f) => f.type !== "photo").map((f) => ({ header: label(f, "nl"), key: f.key, width: 22 })),
      { header: "Leeftijd", key: "_age", width: 10 },
      { header: "Profiel volledig", key: "_complete", width: 14 },
      { header: "Laatst gecontroleerd", key: "_checked", width: 20 },
      ...years.map((y) => ({ header: `Contributie ${schoolYearLabel(y)}`, key: `_c${y}`, width: 24 })),
      { header: "Interne administratie", key: "_notes", width: 40 },
    ];
    ws.getRow(1).font = { bold: true };
    for (const p of data) {
      const row: Record<string, unknown> = {};
      for (const f of ALL_FIELDS) if (f.type !== "photo") row[f.key] = displayValue(f, p[f.key], "nl");
      row["_age"] = ageFrom(p["birth_date"] as string) ?? "";
      row["_complete"] = missingFields(p).length ? "Nee" : "Ja";
      row["_checked"] = p["checked_at"] ? new Date(p["checked_at"] as string).toLocaleString("nl-NL") : "";
      for (const y of years) {
        const c = contribs.find((c) => c.user_id === p.id && c.year === y);
        row[`_c${y}`] = c ? (c.paid ? "Betaald" : "Niet betaald") : "";
      }
      row["_notes"] = notes?.find((n) => n.user_id === p.id)?.admin_notes ?? "";
      ws.addRow(row);
    }
    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `EJO-ledenlijst-${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder={tt("Zoek lid…", "Search member…")} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Button onClick={exportXlsx}><Download className="h-4 w-4" />{tt("Download Excel", "Download Excel")}</Button>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {list.map((p) => {
          const miss = missingFields(p).length;
          return (
            <li key={p.id}>
              <button onClick={() => setOpen(p)} className="flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-left shadow-card hover:border-primary">
                {p["photo"] ? <img src={p["photo"] as string} alt="" className="h-11 w-11 rounded-full object-cover" /> : <div className="grid h-11 w-11 place-items-center rounded-full bg-accent font-semibold text-primary">{fullName(p).slice(0, 1)}</div>}
                <div className="min-w-0 flex-1 text-sm">
                  <div className="truncate font-semibold">{fullName(p)}</div>
                  <div className="truncate text-muted-foreground">{(p["instrument"] as string) || p["email"] as string}</div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {miss ? <Badge variant="destructive">{miss} {tt("ontbrekend", "missing")}</Badge> : <Badge>{tt("Volledig", "Complete")}</Badge>}
                    <Badge variant="secondary">
                      {p["checked_at"] ? `✓ ${new Date(p["checked_at"] as string).toLocaleDateString(lang === "nl" ? "nl-NL" : "en-GB")}` : tt("Nooit gecontroleerd", "Never checked")}
                      {needsYearlyCheck(p["checked_at"] as string) && p["checked_at"] ? " !" : ""}
                    </Badge>
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>{open ? fullName(open) : ""}</DialogTitle></DialogHeader>
          {open && <MemberDetail p={open} canRoles={canRoles} canContrib={canContrib} />}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function MemberDetail({ p, canRoles, canContrib }: { p: Row; canRoles: boolean; canContrib: boolean }) {
  const { tt } = useT();
  const qc = useQueryClient();
  const { data: notes } = useQuery({
    queryKey: ["member-admin", p.id],
    queryFn: async () => (await supabase.from("member_admin").select("*").eq("user_id", p.id).maybeSingle()).data,
  });
  const [note, setNote] = useState<string | null>(null);
  const saveNote = async () => {
    const { error } = await supabase.from("member_admin").upsert({ user_id: p.id, admin_notes: note ?? "", updated_at: new Date().toISOString() });
    if (error) { toast.error(error.message); return; }
    toast.success(tt("Opgeslagen", "Saved"));
    qc.invalidateQueries({ queryKey: ["member-admin", p.id] });
  };
  return (
    <div className="space-y-6">
      <div className="rounded-xl border-2 border-dashed border-primary/40 p-4">
        <div className="font-display uppercase text-primary">{tt("8. Interne administratie (Taetske)", "8. Internal administration")}</div>
        <p className="text-xs text-muted-foreground">{tt("Niet zichtbaar voor het lid.", "Not visible to the member.")}</p>
        <Textarea className="mt-2" rows={4} value={note ?? notes?.admin_notes ?? ""} onChange={(e) => setNote(e.target.value)} />
        <Button size="sm" className="mt-2" onClick={saveNote}>{tt("Opslaan", "Save")}</Button>
      </div>
      {canContrib && <ContribEditor userId={p.id} />}
      {canRoles && <RoleEditor userId={p.id} />}
      <ProfileForm userId={p.id} initial={p} email={p["email"] as string} onSaved={() => qc.invalidateQueries({ queryKey: ["profiles-all"] })} />
    </div>
  );
}

function ContribEditor({ userId }: { userId: string }) {
  const { t, tt } = useT();
  const qc = useQueryClient();
  const { data: contribs = [] } = useContribs();
  const mine = contribs.filter((c) => c.user_id === userId);
  const years = contributionSchoolYears();
  const toggle = async (year: number) => {
    const cur = mine.find((c) => c.year === year);
    const { error } = cur
      ? await supabase.from("contributions").update({ paid: !cur.paid, updated_at: new Date().toISOString() }).eq("id", cur.id)
      : await supabase.from("contributions").insert({ user_id: userId, year, paid: true });
    if (error) toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["contribs-all"] });
  };
  return (
    <div className="rounded-xl border p-4">
      <div className="font-display uppercase text-primary">6. {t("contributionSchoolYear")}</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {years.map((y) => {
          const paid = mine.find((c) => c.year === y)?.paid;
          return <Button key={y} size="sm" variant={paid ? "default" : "outline"} onClick={() => toggle(y)}>{schoolYearLabel(y)}: {paid ? tt("betaald", "paid") : tt("niet betaald", "unpaid")}</Button>;
        })}
      </div>
    </div>
  );
}

const ROLES = [
  { r: "admin", nl: "Beheerder", en: "Admin" },
  { r: "secretary", nl: "Secretariaat (Taetske)", en: "Secretary" },
  { r: "treasurer", nl: "Penningmeester", en: "Treasurer" },
] as const;

function RoleEditor({ userId }: { userId: string }) {
  const { tt } = useT();
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["roles", userId],
    queryFn: async () => (await supabase.from("user_roles").select("*").eq("user_id", userId)).data ?? [],
  });
  const toggle = async (role: (typeof ROLES)[number]["r"]) => {
    const has = data.find((d) => d.role === role);
    const { error } = has
      ? await supabase.from("user_roles").delete().eq("id", has.id)
      : await supabase.from("user_roles").insert({ user_id: userId, role });
    if (error) toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["roles", userId] });
  };
  return (
    <div className="rounded-xl border p-4">
      <div className="font-semibold">{tt("Rollen", "Roles")}</div>
      <div className="mt-2 flex flex-wrap gap-2">
        {ROLES.map((x) => (
          <Button key={x.r} size="sm" variant={data.some((d) => d.role === x.r) ? "default" : "outline"} onClick={() => toggle(x.r)}>{tt(x.nl, x.en)}</Button>
        ))}
      </div>
    </div>
  );
}

function ContribOnly() {
  const { tt } = useT();
  const { data = [] } = useQuery({
    queryKey: ["member-names"],
    queryFn: async () => (await supabase.rpc("member_names")).data ?? [],
  });
  return (
    <section className="space-y-3">
      <p className="text-sm text-muted-foreground">{tt("Als penningmeester beheer je hier de contributie.", "As treasurer you manage membership fees here.")}</p>
      {data.map((m) => (
        <div key={m.id} className="rounded-xl border bg-card p-3 shadow-card">
          <div className="mb-2 font-semibold">{m.name || m.email}</div>
          <ContribEditor userId={m.id} />
        </div>
      ))}
    </section>
  );
}
