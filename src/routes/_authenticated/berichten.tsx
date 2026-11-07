import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MemberGate } from "@/components/MemberGate";
import { LocationBlock } from "@/components/LocationBlock";
import { useT } from "@/lib/i18n";
import { fmtDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/berichten")({
  head: () => ({
    meta: [
      { title: "Berichten — Euregio Jeugd Orkest" },
      { name: "description", content: "Berichten en informatie van de orkestmanager." },
      { property: "og:title", content: "Berichten — Euregio Jeugd Orkest" },
      { property: "og:description", content: "Berichten van de orkestmanager." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <MemberGate>
      <Berichten />
    </MemberGate>
  ),
});

function Berichten() {
  const { t, lang } = useT();
  const { data = [] } = useQuery({
    queryKey: ["announcements"],
    queryFn: async () => {
      const { data, error } = await supabase.from("announcements").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-semibold">{t("messages")}</h1>
      {data.length === 0 && <p className="mt-6 text-muted-foreground">{t("noMessages")}</p>}
      <ul className="mt-6 space-y-4">
        {data.map((m) => (
          <li key={m.id} className="space-y-3 rounded-2xl border-l-4 border-l-primary bg-card p-5 shadow-card">
            <h2 className="text-xl font-semibold">{m.title}</h2>
            {m.event_date && (
              <p className="flex items-center gap-1.5 text-sm font-medium text-primary">
                <CalendarDays className="h-4 w-4" />
                <span className="capitalize">{fmtDate(m.event_date + "T12:00:00", lang)}</span>
              </p>
            )}
            <p className="whitespace-pre-line text-sm leading-relaxed">{m.body}</p>
            <LocationBlock name={m.location_name} address={m.location_address} />
          </li>
        ))}
      </ul>
    </div>
  );
}
