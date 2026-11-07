import type { Database } from "@/integrations/supabase/types";

export type Absence = Database["public"]["Tables"]["absences"]["Row"];
export function canDecideAbsence(status: string, decision: "approved" | "rejected", reason = "") {
  return status === "pending" && (decision === "approved" || reason.trim().length > 0);
}
export function absenceState(absence?: Pick<Absence, "status">) {
  if (!absence) return "none";
  if (absence.status === "approved" || absence.status === "rejected") return absence.status;
  return "pending";
}