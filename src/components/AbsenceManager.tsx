import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { canDecideAbsence, type Absence } from "@/lib/absences";
import { useT } from "@/lib/i18n";
import { fmtDate, fmtTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export function AbsenceManager() {
  const { t, lang } = useT();
  const qc = useQueryClient();
  const [reject, setReject] = useState<Absence | null>(null);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ["absence-manager"],
    refetchInterval: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("absences")
        .select("*, activities(title, starts_at), profiles(first_name, last_name, full_name, email)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const decide = async (request: Absence, status: "approved" | "rejected") => {
    if (saving || !canDecideAbsence(request.status, status, reason)) return;
    setSaving(request.id);
    try {
      const { data, error } = await supabase.from("absences")
        .update({ status, rejection_reason: status === "rejected" ? reason.trim() : null })
        .eq("id", request.id).eq("status", "pending").select("id").single();
      if (error) throw error;
      if (!data) throw new Error(t("loadError"));
      await qc.invalidateQueries({ queryKey: ["absence-manager"] });
      qc.invalidateQueries({ queryKey: ["my-absence"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
      setReject(null);
      setReason("");
      toast.success(t(status === "approved" ? "absenceApproved" : "absenceRejected"));
    } catch (error) { toast.error(error instanceof Error ? error.message : t("loadError")); }
    finally { setSaving(null); }
  };
  if (query.isPending) return <p className="py-6 text-muted-foreground">…</p>;
  if (query.isError) return <div className="space-y-3"><p>{t("loadError")}</p><Button onClick={() => query.refetch()}>{t("retry")}</Button></div>;
  const data = query.data ?? [];
  return <div className="space-y-8">
    {(["pending", "completed"] as const).map((group) => {
      const rows = data.filter((row) => group === "pending" ? row.status === "pending" : row.status !== "pending");
      return <section key={group} className="space-y-3">
        <h2 className="text-xl font-semibold">{t(group === "pending" ? "absenceRequested" : "absenceHistory")} ({rows.length})</h2>
        {!rows.length && <p className="text-sm text-muted-foreground">{t("noAbsences")}</p>}
        <ul className="space-y-3">{rows.map((row) => {
          const profile = row.profiles;
          const name = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") || profile?.full_name || profile?.email;
          return <li key={row.id} className="space-y-3 rounded-lg border bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0"><h3 className="break-words font-semibold">{name}</h3><p className="break-words">{row.activities?.title}</p>
                {row.activities && <p className="text-sm text-muted-foreground">{fmtDate(row.activities.starts_at, lang)} · {fmtTime(row.activities.starts_at, lang)}</p>}
              </div>
              <Badge variant={row.status === "rejected" ? "destructive" : row.status === "approved" ? "default" : "secondary"}>{t(row.status === "pending" ? "absenceRequested" : row.status === "approved" ? "absenceApproved" : "absenceRejected")}</Badge>
            </div>
            <p className="whitespace-pre-wrap break-words text-sm"><strong>{t("absenceReason")}:</strong> {row.reason}</p>
            {row.rejection_reason && <p className="whitespace-pre-wrap break-words text-sm"><strong>{t("rejectionReason")}:</strong> {row.rejection_reason}</p>}
            <p className="text-xs text-muted-foreground">{t("requestedOn")}: {new Date(row.created_at).toLocaleString(lang === "nl" ? "nl-NL" : "en-GB")}
              {row.decided_at && <><br />{t("decidedOn")}: {new Date(row.decided_at).toLocaleString(lang === "nl" ? "nl-NL" : "en-GB")}</>}
            </p>
            {row.status === "pending" && <div className="flex flex-wrap gap-2">
              <Button size="sm" disabled={!!saving} onClick={() => decide(row, "approved")}><Check className="h-4 w-4" />{t("approveAbsence")}</Button>
              <Button size="sm" variant="destructive" disabled={!!saving} onClick={() => { setReject(row); setReason(""); }}><X className="h-4 w-4" />{t("rejectAbsence")}</Button>
            </div>}
          </li>;
        })}</ul>
      </section>;
    })}
    <Dialog open={!!reject} onOpenChange={(open) => { if (!open && !saving) setReject(null); }}>
      <DialogContent>
        <DialogHeader><DialogTitle>{t("rejectAbsence")}</DialogTitle><DialogDescription>{t("absenceRequested")}</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); if (reject) void decide(reject, "rejected"); }}>
          <div className="space-y-2"><Label htmlFor="rejection-reason">{t("rejectionQuestion")}</Label>
            <Textarea id="rejection-reason" required rows={4} value={reason} onChange={(e) => setReason(e.target.value)} disabled={!!saving} />
            <p className="text-xs text-muted-foreground">{t("required")}</p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={!!saving} onClick={() => setReject(null)}>{t("cancel")}</Button>
            <Button type="submit" variant="destructive" disabled={!!saving || !reason.trim()}>{t("confirmRejection")}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  </div>;
}