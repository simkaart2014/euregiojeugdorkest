import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useMember } from "@/hooks/use-member";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "@/components/ProfileForm";
import { useT } from "@/lib/i18n";
import { missingFields, needsYearlyCheck } from "@/lib/profile-schema";
import { schoolYearLabel } from "@/lib/school-year";

export const Route = createFileRoute("/_authenticated/profiel")({
  head: () => ({
    meta: [
      { title: "Mijn profiel — Euregio Jeugd Orkest" },
      { name: "description", content: "Bekijk en bewerk je ledenprofiel." },
      { property: "og:title", content: "Mijn profiel — Euregio Jeugd Orkest" },
      { property: "og:description", content: "Je ledenprofiel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Profiel,
});

function Profiel() {
  const { t, tt, lang, setLang } = useT();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data: me } = useMember();
  const uid = me?.user?.id;
  const { data } = useQuery({
    queryKey: ["profile", uid],
    enabled: !!uid,
    queryFn: async () => {
      if (!uid) return null;
      return (await supabase.from("profiles").select("*").eq("id", uid).maybeSingle()).data;
    },
  });
  const { data: contrib = [] } = useQuery({
    queryKey: ["contrib-own", uid],
    enabled: !!uid,
    queryFn: async () => {
      if (!uid) return [];
      return (await supabase.from("contributions").select("*").eq("user_id", uid).order("year", { ascending: false })).data ?? [];
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["profile"] });
  const confirmCheck = async () => {
    if (!uid) return;
    if (missingFields((data ?? {}) as Record<string, unknown>).length) { toast.error(tt("Vul eerst alle verplichte velden in en sla op.", "Fill in all required fields and save first.")); return; }
    const { error } = await supabase.from("profiles").update({ checked_at: new Date().toISOString() }).eq("id", uid);
    if (error) { toast.error(error.message); return; }
    toast.success(tt("Bedankt, je gegevens zijn bevestigd", "Thanks, your details are confirmed"));
    refresh();
  };
  const due = needsYearlyCheck(data?.checked_at);

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-3xl font-semibold">{t("profileTitle")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{me?.user?.email}</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/" }); }}>
          <LogOut className="h-4 w-4" />{t("logout")}
        </Button>
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-card">
        <div className="font-semibold">{tt("Taal", "Language")}</div>
        <div className="mt-3 flex gap-2">
          {(["nl", "en"] as const).map((l) => (
            <Button key={l} size="sm" variant={lang === l ? "default" : "outline"} onClick={() => setLang(l)}>
              {l === "nl" ? "Nederlands" : "English"}
            </Button>
          ))}
        </div>
      </div>

      <div className={`rounded-2xl border p-5 shadow-card ${due ? "border-primary bg-accent" : "bg-card"}`}>
        <div className="font-semibold">{tt("Jaarlijkse controle van je gegevens", "Yearly check of your details")}</div>
        <p className="mt-1 text-sm text-muted-foreground">
          {data?.checked_at
            ? `${tt("Laatst bevestigd op", "Last confirmed on")} ${new Date(data.checked_at).toLocaleDateString(lang === "nl" ? "nl-NL" : "en-GB")}.`
            : tt("Nog nooit bevestigd.", "Never confirmed yet.")}{" "}
          {due && tt("Controleer je gegevens en bevestig dat alles nog klopt.", "Please check your details and confirm they are up to date.")}
        </p>
        <Button size="sm" className="mt-3" onClick={confirmCheck}><CheckCircle2 className="h-4 w-4" />{tt("Mijn gegevens kloppen", "My details are correct")}</Button>
      </div>

      {uid && <ProfileForm userId={uid} initial={data ?? null} email={me?.user?.email} onSaved={refresh} />}

      <div className="rounded-2xl border bg-card p-5 shadow-card">
        <div className="font-display text-lg uppercase text-primary">6. {t("contributionSchoolYear")}</div>
        <p className="mt-1 text-xs text-muted-foreground">{tt("Wordt bijgehouden door de penningmeester.", "Maintained by the treasurer.")}</p>
        <ul className="mt-3 space-y-1 text-sm">
          {contrib.length === 0 && <li className="text-muted-foreground">—</li>}
          {contrib.map((c) => <li key={c.id}>{schoolYearLabel(c.year)}: {c.paid ? tt("betaald", "paid") : tt("niet betaald", "not paid")}</li>)}
        </ul>
      </div>
    </div>
  );
}
