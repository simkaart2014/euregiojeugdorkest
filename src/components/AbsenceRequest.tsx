import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MailX, Sparkles } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { draftAbsence } from "@/lib/absence-draft.functions";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useMember } from "@/hooks/use-member";
import { absenceState } from "@/lib/absences";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export function AbsenceRequest({ activityId, title }: { activityId: string; title: string }) {
  const { t, lang } = useT();
  const draft = useServerFn(draftAbsence);
  const [drafting, setDrafting] = useState(false);
  const runDraft = async () => {
    if (!reason.trim() || drafting) return;
    setDrafting(true);
    try {
      const res = await draft({ data: { notes: reason, activity: title, lang } });
      if (res.error || !res.text) toast.error(t("aiDraftError"));
      else { setReason(res.text); toast.success(t("aiDraftDone")); }
    } catch { toast.error(t("aiDraftError")); }
    finally { setDrafting(false); }
  };
  const { data: me } = useMember();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const query = useQuery({
    queryKey: ["my-absence", me?.user?.id, activityId],
    enabled: !!me?.user,
    refetchInterval: 30_000,
    queryFn: async () => {
      if (!me?.user) return null;
      const { data, error } = await supabase.from("absences").select("*").eq("activity_id", activityId).eq("user_id", me.user.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!me?.user || !reason.trim() || saving) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("absences").insert({ activity_id: activityId, user_id: me.user.id, reason: reason.trim() });
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["my-absence"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
      setOpen(false);
      setReason("");
      toast.success(t("absencePending"));
    } catch (error) { toast.error(error instanceof Error ? error.message : t("loadError")); }
    finally { setSaving(false); }
  };
  if (query.isPending) return <span className="text-sm text-muted-foreground">…</span>;
  if (query.isError) return <Button size="sm" variant="outline" onClick={() => query.refetch()}>{t("retry")}</Button>;
  const state = absenceState(query.data ?? undefined);
  if (state !== "none") return (
    <div className="w-full space-y-1 text-sm" aria-live="polite">
      <Badge variant={state === "rejected" ? "destructive" : state === "approved" ? "default" : "secondary"}>
        {t(state === "pending" ? "absenceRequested" : state === "approved" ? "absenceApproved" : "absenceRejected")}
      </Badge>
      {state === "pending" && <p className="text-muted-foreground">{t("absencePending")} · {t("absenceWaiting")}</p>}
      {state === "rejected" && <p className="whitespace-pre-wrap break-words"><strong>{t("rejectionReason")}:</strong> {query.data?.rejection_reason}</p>}
    </div>
  );
  return <>
    <Button variant="destructive" size="sm" onClick={() => setOpen(true)}><MailX className="h-4 w-4" />{t("unsubscribe")}</Button>
    <Dialog open={open} onOpenChange={(next) => { if (!saving) setOpen(next); }}>
      <DialogContent>
        <DialogHeader><DialogTitle>{t("unsubscribe")}</DialogTitle><DialogDescription>{title}</DialogDescription></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2"><Label htmlFor={`absence-${activityId}`}>{t("absenceReason")} · {t("required")}</Label>
            <Textarea id={`absence-${activityId}`} required rows={4} value={reason} onChange={(e) => setReason(e.target.value)} disabled={saving || drafting} />
            <p className="text-xs text-muted-foreground">{t("aiDraftHelp")}</p>
            <Button type="button" variant="secondary" size="sm" disabled={saving || drafting || !reason.trim()} onClick={runDraft}><Sparkles className="h-4 w-4" />{drafting ? t("aiDrafting") : t("aiDraft")}</Button>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={saving} onClick={() => setOpen(false)}>{t("cancel")}</Button>
            <Button type="submit" disabled={saving || drafting || !reason.trim()}>{t("submitAbsence")}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  </>;
}