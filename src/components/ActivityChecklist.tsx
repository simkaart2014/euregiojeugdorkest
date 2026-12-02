import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Backpack, ListChecks, Plus, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useMember } from "@/hooks/use-member";
import { useT } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Kind = "bring" | "prepare";

export function ActivityChecklist({ activityId }: { activityId: string }) {
  const { tt } = useT();
  const qc = useQueryClient();
  const { data: me } = useMember();
  const key = ["checklist", activityId];
  const { data: items = [] } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activity_checklist_items")
        .select("id, kind, text, position")
        .eq("activity_id", activityId)
        .order("position");
      if (error) throw error;
      return data;
    },
  });
  const isAdmin = !!me?.isAdmin;
  if (!isAdmin && items.length === 0) return null;

  const groups: { kind: Kind; label: string; Icon: typeof Backpack }[] = [
    { kind: "bring", label: tt("Meenemen", "What to bring"), Icon: Backpack },
    { kind: "prepare", label: tt("Voorbereiden", "What to prepare"), Icon: ListChecks },
  ];

  const remove = async (id: string) => {
    await supabase.from("activity_checklist_items").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: key });
  };

  return (
    <div className="grid gap-3 rounded-xl bg-muted/50 p-3 sm:grid-cols-2">
      {groups.map(({ kind, label, Icon }) => {
        const list = items.filter((i) => i.kind === kind);
        if (!isAdmin && list.length === 0) return null;
        return (
          <div key={kind} className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Icon className="h-4 w-4 text-primary" /> {label}
            </p>
            <ul className="mt-1 space-y-1 text-sm">
              {list.map((i) => (
                <li key={i.id} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="min-w-0 flex-1">{i.text}</span>
                  {isAdmin && (
                    <button aria-label={tt("Verwijderen", "Delete")} onClick={() => remove(i.id)} className="shrink-0 text-muted-foreground hover:text-destructive">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {isAdmin && <AddItem activityId={activityId} kind={kind} next={items.length} onDone={() => qc.invalidateQueries({ queryKey: key })} />}
          </div>
        );
      })}
    </div>
  );
}

function AddItem({ activityId, kind, next, onDone }: { activityId: string; kind: Kind; next: number; onDone: () => void }) {
  const { tt } = useT();
  const [text, setText] = useState("");
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    await supabase.from("activity_checklist_items").insert({ activity_id: activityId, kind, text: v, position: next });
    setText("");
    onDone();
  };
  return (
    <form onSubmit={add} className="mt-2 flex gap-1">
      <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={tt("Item toevoegen", "Add item")} className="h-8" />
      <Button type="submit" size="sm" variant="outline" aria-label={tt("Toevoegen", "Add")}><Plus className="h-4 w-4" /></Button>
    </form>
  );
}
