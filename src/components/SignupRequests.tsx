import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

export function SignupRequests() {
  const { t, tt, lang } = useT();
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const { data = [], isError, refetch } = useQuery({
    queryKey: ["signup-requests"],
    refetchInterval: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("signup_requests").select("*").eq("status", "pending").order("created_at");
      if (error) throw error;
      return data ?? [];
    },
  });
  const decide = async (id: string, status: "approved" | "rejected") => {
    if (busy) return;
    setBusy(id);
    try {
      const { data: changed, error } = await supabase.from("signup_requests")
        .update({ status }).eq("user_id", id).eq("status", "pending").select("user_id");
      if (error) throw error;
      if (!changed?.length) {
        toast.error(t("signupAlreadyDecided"));
        return;
      }
      toast.success(status === "approved" ? tt("Goedgekeurd", "Approved") : tt("Afgewezen", "Rejected"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("loadError"));
    } finally {
      setBusy(null);
      for (const key of ["signup-requests", "allowed", "notifications", "profiles-all"]) {
        qc.invalidateQueries({ queryKey: [key] });
      }
    }
  };
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">{t("newSignups")} ({data.length})</h2>
      {isError ? <div className="flex items-center gap-3 text-sm text-destructive">{t("loadError")}<Button variant="outline" size="sm" onClick={() => refetch()}>{t("retry")}</Button></div>
        : data.length === 0 ? <p className="text-sm text-muted-foreground">{t("noSignups")}</p>
        : <ul className="divide-y rounded-lg border bg-card">
          {data.map((r) => (
            <li key={r.user_id} className="flex items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4">
              <div className="min-w-0 flex-1">
                <div className="break-words font-medium">{r.name || r.email}</div>
                <div className="break-all text-xs text-muted-foreground">{r.email}</div>
                <div className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString(lang === "nl" ? "nl-NL" : "en-GB")}</div>
              </div>
              <Button size="icon" className="shrink-0" disabled={busy !== null} aria-label={tt("Goedkeuren", "Approve")} title={tt("Goedkeuren", "Approve")} onClick={() => decide(r.user_id, "approved")}><Check className="h-4 w-4" /></Button>
              <Button size="icon" className="shrink-0" variant="destructive" disabled={busy !== null} aria-label={tt("Afwijzen", "Reject")} title={tt("Afwijzen", "Reject")} onClick={() => decide(r.user_id, "rejected")}><X className="h-4 w-4" /></Button>
            </li>
          ))}
        </ul>}
    </section>
  );
}