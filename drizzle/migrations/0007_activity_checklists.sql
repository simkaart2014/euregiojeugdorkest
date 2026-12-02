CREATE TABLE public.activity_checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id uuid NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'bring' CHECK (kind IN ('bring','prepare')),
  text text NOT NULL,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX activity_checklist_items_activity_idx ON public.activity_checklist_items (activity_id, position);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.activity_checklist_items TO authenticated;
GRANT ALL ON public.activity_checklist_items TO service_role;
ALTER TABLE public.activity_checklist_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members and admins read checklists" ON public.activity_checklist_items FOR SELECT TO authenticated
  USING ((select public.is_member((select auth.uid()))) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins insert checklists" ON public.activity_checklist_items FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update checklists" ON public.activity_checklist_items FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete checklists" ON public.activity_checklist_items FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));