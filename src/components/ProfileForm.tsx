import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/lib/i18n";
import { ageFrom, ALL_FIELDS, isValidPhone, isVisible, label, missingFields, SECTIONS, type ProfileField } from "@/lib/profile-schema";

type Row = Record<string, unknown>;

export function ProfileForm({ userId, initial, email, onSaved }: { userId: string; initial: Row | null; email?: string | null | undefined; onSaved?: () => void }) {
  const { lang, tt } = useT();
  const [form, setForm] = useState<Row>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => setForm({ email, ...(initial ?? {}) }), [initial, email]);
  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));
  const missing = missingFields(form);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const badPhone = ALL_FIELDS.find((f) => f.type === "tel" && isVisible(f, form) && form[f.key] && !isValidPhone(String(form[f.key])));
    if (badPhone) { toast.error(`${label(badPhone, lang)}: ${tt("ongeldig nummer", "invalid number")}`); return; }
    const payload: Row = { id: userId, updated_at: new Date().toISOString() };
    for (const f of ALL_FIELDS) {
      let v = form[f.key];
      if (v === "" || v === undefined) v = null;
      if ((f.type === "year" || f.type === "number") && v !== null) v = parseInt(String(v), 10) || null;
      payload[f.key] = v;
    }
    payload["full_name"] = [form["first_name"], form["last_name"]].filter(Boolean).join(" ") || null;
    setBusy(true);
    const { error } = await supabase.from("profiles").upsert(payload as never);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(tt("Opgeslagen", "Saved"));
    onSaved?.();
  };

  return (
    <form onSubmit={save} className="space-y-6">
      {missing.length > 0 && (
        <div className="flex gap-3 rounded-xl border border-brand-orange/40 bg-brand-orange/10 p-4 text-sm">
          <AlertTriangle className="h-5 w-5 shrink-0 text-brand-orange" />
          <div>
            <div className="font-semibold">{tt("Profiel nog niet volledig", "Profile not complete yet")} ({missing.length})</div>
            <div className="mt-1 text-muted-foreground">{missing.map((f) => label(f, lang)).join(" · ")}</div>
          </div>
        </div>
      )}
      {SECTIONS.map((s) => (
        <fieldset key={s.id} className="space-y-4 rounded-2xl border bg-card p-5 shadow-card">
          <legend className="px-2 font-display text-lg uppercase text-primary">{label(s, lang)}</legend>
          {s.fields.filter((f) => isVisible(f, form)).map((f) => (
            <div key={f.key} className="space-y-1.5">
              <Label htmlFor={`pf-${f.key}`} className="leading-snug">
                {label(f, lang)}{" "}
                <span className={f.required ? "text-brand-orange" : "font-normal text-muted-foreground"}>
                  {f.required ? `* ${tt("verplicht", "required")}` : `(${tt("optioneel", "optional")})`}
                </span>
              </Label>
              <FieldInput f={f} value={form[f.key]} onChange={(v) => set(f.key, v)} />
              {f.key === "birth_date" && ageFrom(form["birth_date"] as string) !== null && (
                <p className="text-xs text-muted-foreground">{tt("Leeftijd", "Age")}: {ageFrom(form["birth_date"] as string)}</p>
              )}
            </div>
          ))}
        </fieldset>
      ))}
      <Button type="submit" disabled={busy} className="w-full sm:w-auto">{tt("Profiel opslaan", "Save profile")}</Button>
    </form>
  );
}

function FieldInput({ f, value, onChange }: { f: ProfileField; value: unknown; onChange: (v: unknown) => void }) {
  const { tt } = useT();
  const id = `pf-${f.key}`;
  const str = value === null || value === undefined ? "" : String(value);
  switch (f.type) {
    case "textarea":
      return <Textarea id={id} value={str} onChange={(e) => onChange(e.target.value)} />;
    case "yesno":
      return (
        <div className="flex gap-2">
          {[true, false].map((b) => (
            <Button key={String(b)} type="button" size="sm" variant={value === b ? "default" : "outline"} onClick={() => onChange(b)}>
              {b ? tt("Ja", "Yes") : tt("Nee", "No")}
            </Button>
          ))}
        </div>
      );
    case "agree":
      return (
        <label className="flex items-center gap-2 text-sm">
          <input id={id} type="checkbox" className="h-4 w-4 accent-[var(--primary)]" checked={value === true} onChange={(e) => onChange(e.target.checked)} />
          {tt("JA, akkoord", "YES, I agree")}
        </label>
      );
    case "select":
      return (
        <select id={id} className="h-9 w-full rounded-md border bg-background px-3 text-sm" value={str} onChange={(e) => onChange(e.target.value)}>
          <option value="">—</option>
          {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
    case "photo":
      return (
        <div className="flex items-center gap-3">
          {str && <img src={str} alt="" className="h-16 w-16 rounded-full border object-cover" />}
          <Input id={id} type="file" accept="image/png,image/jpeg,image/webp" className="max-w-xs" onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (file.size > 300_000) { toast.error(tt("Foto te groot (max. 300 KB)", "Photo too large (max 300 KB)")); return; }
            const r = new FileReader();
            r.onload = () => onChange(String(r.result));
            r.readAsDataURL(file);
          }} />
          {str && <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>{tt("Verwijderen", "Remove")}</Button>}
        </div>
      );
    case "year":
    case "number":
      return <Input id={id} type="number" inputMode="numeric" min={f.type === "year" ? 1950 : 0} max={f.type === "year" ? 2100 : 50} value={str} onChange={(e) => onChange(e.target.value)} />;
    default:
      return <Input id={id} type={f.type} value={str} onChange={(e) => onChange(e.target.value)} />;
  }
}
