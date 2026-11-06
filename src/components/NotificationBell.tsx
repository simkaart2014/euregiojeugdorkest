import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useT } from "@/lib/i18n";

export function NotificationBell() {
  const { tt, lang } = useT();
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["notifications"],
    refetchInterval: 60_000,
    queryFn: async () =>
      (await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(30)).data ?? [],
  });
  const unread = data.filter((n) => !n.read_at).length;
  const markAll = async (open: boolean) => {
    if (open || unread === 0) return;
    await supabase.from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
    qc.invalidateQueries({ queryKey: ["notifications"] });
  };
  return (
    <Popover onOpenChange={markAll}>
      <PopoverTrigger asChild>
        <button aria-label={tt("Meldingen", "Notifications")} className="relative grid h-9 w-9 place-items-center rounded-full text-foreground hover:bg-accent">
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-orange px-1 text-[11px] font-bold text-primary-foreground">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-0">
        <div className="border-b px-4 py-2.5 font-semibold">{tt("Meldingen", "Notifications")}</div>
        <ul className="max-h-96 overflow-y-auto">
          {data.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted-foreground">{tt("Geen meldingen", "No notifications")}</li>}
          {data.map((n) => (
            <li key={n.id} className={`border-b px-4 py-3 text-sm last:border-0 ${n.read_at ? "" : "bg-accent/50"}`}>
              <a href={n.link ?? "#"} className="block">
                <div className="font-semibold">{n.title}</div>
                {n.body && <div className="mt-0.5 text-muted-foreground">{n.body}</div>}
                <div className="mt-1 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString(lang === "nl" ? "nl-NL" : "en-GB")}</div>
              </a>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
