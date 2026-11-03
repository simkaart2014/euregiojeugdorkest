import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useMember } from "@/hooks/use-member";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useT, type TKey } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/profiel")({
  head: () => ({
    meta: [
      { title: "Mijn profiel — Euregio Jeugd Orkest" },
      { name: "description", content: "Bekijk en bewerk je ledenprofiel." },
      { property: "og:title", content: "Mijn profiel — Euregio Jeugd Orkest" },
      { property: "og:description", content: "Je ledenprofiel." },
    ],
  }),
  component: Profiel,
});

const fields: { key: "full_name" | "phone" | "instrument" | "address" | "birth_date" | "emergency_contact"; label: TKey; type?: string }[] = [
  { key: "full_name", label: "fullName" },
  { key: "phone", label: "phone", type: "tel" },
  { key: "instrument", label: "instrument" },
  { key: "address", label: "address" },
  { key: "birth_date", label: "birthDate", type: "date" },
  { key: "emergency_contact", label: "emergency" },
];

function Profiel() {
  const { t } = useT();
  const qc = useQueryClient();
  const { data: me } = useMember();
  const uid = me?.user?.id;
  const { data } = useQuery({
    queryKey: ["profile", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("*").eq("id", uid!).maybeSingle();
      return data;
    },
  });
  const [form, setForm] = useState<Record<string, string>>({});
  useEffect(() => {
    if (data) setForm(Object.fromEntries(Object.entries(data).map(([k, v]) => [k, (v as string) ?? ""])));
  }, [data]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid) return;
    const payload = {
      id: uid,
      email: me?.user?.email ?? null,
      full_name: form["full_name"] || null,
      phone: form["phone"] || null,
      instrument: form["instrument"] || null,
      address: form["address"] || null,
      birth_date: form["birth_date"] || null,
      emergency_contact: form["emergency_contact"] || null,
      notes: form["notes"] || null,
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase.from("profiles").upsert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success(t("saved"));
    qc.invalidateQueries({ queryKey: ["profile"] });
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-3xl font-semibold">{t("profileTitle")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{me?.user?.email}</p>
      <form onSubmit={save} className="mt-6 space-y-4 rounded-2xl border bg-card p-5 shadow-card">
        {fields.map((f) => (
          <div key={f.key} className="space-y-1.5">
            <Label htmlFor={f.key}>{t(f.label)}</Label>
            <Input id={f.key} type={f.type ?? "text"} value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
          </div>
        ))}
        <div className="space-y-1.5">
          <Label htmlFor="notes">{t("notes")}</Label>
          <Textarea id="notes" value={form["notes"] ?? ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>
        <Button type="submit">{t("save")}</Button>
      </form>
    </div>
  );
}
