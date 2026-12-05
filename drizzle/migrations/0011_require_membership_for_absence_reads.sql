ALTER POLICY "Read own or admin absences" ON public.absences
USING (
  (user_id = (SELECT auth.uid()) AND (SELECT public.is_member((SELECT auth.uid()))))
  OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
);