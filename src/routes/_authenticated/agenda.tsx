import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MemberGate } from "@/components/MemberGate";
import { LocationBlock } from "@/components/LocationBlock";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/lib/i18n";
import { fmtDate, fmtDay, fmtTime, kindKey } from "@/lib/format";
import { AbsenceRequest } from "@/components/AbsenceRequest";
import { AddToCalendar } from "@/components/AddToCalendar";
import { SyncCalendar } from "@/components/SyncCalendar";
import { ActivityChecklist } from "@/components/ActivityChecklist";
import { ActivityLogistics } from "@/components/ActivityLogistics";

export const Route = createFileRoute("/_authenticated/agenda")({
  head: () => ({
    meta: [
      { title: "Agenda — Euregio Jeugd Orkest" },
      { name: "description", content: "Repetities, concerten en activiteiten van het orkest." },
      { property: "og:title", content: "Agenda — Euregio Jeugd Orkest" },
      { property: "og:description", content: "Repetities, concerten en activiteiten." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <MemberGate>
      <Agenda />
    </MemberGate>
  ),
});


function Agenda() {
  const { t, lang } = useT();
  const { data = [] } = useQuery({
    queryKey: ["activities"],
    queryFn: async () => {
      const { data, error } = await supabase.from("activities").select("*").order("starts_at");
      if (error) throw error;
      return data;
    },
  });
  const now = Date.now();
  const upcoming = data.filter((a) => new Date(a.ends_at ?? a.starts_at).getTime() >= now);
  const months: { key: string; label: string; items: typeof upcoming }[] = [];
  for (const a of upcoming) {
    const dt = new Date(a.starts_at);
    const key = `${dt.getFullYear()}-${dt.getMonth()}`;
    let m = months.find((x) => x.key === key);
    if (!m) { m = { key, label: dt.toLocaleDateString(lang === "nl" ? "nl-NL" : "en-GB", { month: "long", year: "numeric" }), items: [] }; months.push(m); }
    m.items.push(a);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-semibold">{t("upcoming")}</h1>
      <SyncCalendar />
      {upcoming.length === 0 && <p className="mt-6 text-muted-foreground">{t("noActivities")}</p>}
      {months.map((m) => (
      <section key={m.key} className="mt-8">
      <h2 className="mb-3 border-b pb-2 text-xl font-semibold capitalize text-primary">{m.label} <span className="text-sm font-normal text-muted-foreground">· {m.items.length}</span></h2>
      <ul className="space-y-4">
        {m.items.map((a) => {
          const d = fmtDay(a.starts_at, lang);
          return (
            <li key={a.id} className="flex gap-4 rounded-2xl border bg-card p-4 shadow-card">
              <div className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-primary py-2 text-primary-foreground">
                <span className="font-display text-2xl font-semibold leading-none">{d.day}</span>
                <span className="text-xs uppercase">{d.month}</span>
              </div>
              <div className="min-w-0 flex-1 space-y-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold">{a.title}</h2>
                    <Badge variant={a.kind === "concert" ? "default" : "secondary"}>{t(kindKey(a.kind))}</Badge>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span className="capitalize">{fmtDate(a.starts_at, lang)}</span> · {fmtTime(a.starts_at, lang)}
                    {a.ends_at && ` – ${fmtTime(a.ends_at, lang)}`}
                  </p>
                  {a.description && <p className="mt-2 text-sm">{a.description}</p>}
                </div>
                <LocationBlock name={a.location_name} address={a.location_address} />
                <ActivityChecklist activityId={a.id} />
                <div className="flex flex-wrap gap-2">
                <AddToCalendar event={a} />
                 <AbsenceRequest activityId={a.id} title={a.title} />
                 <ActivityLogistics activityId={a.id} title={a.title} />
                 </div>
              </div>
            </li>
          );
        })}
      </ul>
      </section>
      ))}
    </div>
  );
}
