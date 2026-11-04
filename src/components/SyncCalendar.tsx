import { useQuery } from "@tanstack/react-query";
import { RefreshCw, Copy } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

export function SyncCalendar() {
  const { t } = useT();
  const { data: token } = useQuery({
    queryKey: ["calendar-token"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const { data } = await supabase.from("calendar_tokens").select("token").eq("user_id", u.user.id).maybeSingle();
      if (data) return data.token;
      const { data: created, error } = await supabase.from("calendar_tokens").insert({ user_id: u.user.id }).select("token").single();
      if (error) throw error;
      return created.token;
    },
  });
  if (!token) return null;
  const https = `${window.location.origin}/api/public/calendar/${token}.ics`;
  const webcal = https.replace(/^https?:/, "webcal:");
  return (
    <div className="mt-6 rounded-2xl border bg-accent p-4">
      <div className="flex items-center gap-2 font-semibold"><RefreshCw className="h-4 w-4 text-primary" />{t("syncTitle")}</div>
      <p className="mt-1 text-sm text-muted-foreground">{t("syncText")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" asChild>
          <a href={`https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`} target="_blank" rel="noopener noreferrer">Google Agenda</a>
        </Button>
        <Button size="sm" asChild><a href={webcal}>Apple Agenda</a></Button>
        <Button size="sm" asChild>
          <a href={`https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(https)}&name=${encodeURIComponent("Euregio Jeugd Orkest")}`} target="_blank" rel="noopener noreferrer">Outlook</a>
        </Button>
        <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(https); toast.success(t("copied")); }}>
          <Copy className="h-4 w-4" />{t("copyLink")}
        </Button>
      </div>
    </div>
  );
}
