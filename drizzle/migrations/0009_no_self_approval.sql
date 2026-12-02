DROP POLICY "Treasurer manages contributions" ON public.contributions;
CREATE POLICY "Treasurer inserts others contributions" ON public.contributions FOR INSERT TO authenticated
  WITH CHECK (user_id <> (select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'treasurer'))));
CREATE POLICY "Treasurer updates others contributions" ON public.contributions FOR UPDATE TO authenticated
  USING (user_id <> (select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'treasurer'))))
  WITH CHECK (user_id <> (select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'treasurer'))));
CREATE POLICY "Treasurer deletes others contributions" ON public.contributions FOR DELETE TO authenticated
  USING (user_id <> (select auth.uid()) AND ((select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'treasurer'))));
DROP POLICY "Admins decide absences" ON public.absences;
CREATE POLICY "Admins decide others absences" ON public.absences FOR UPDATE TO authenticated
  USING (user_id <> (select auth.uid()) AND (select public.has_role((select auth.uid()),'admin')))
  WITH CHECK (user_id <> (select auth.uid()) AND (select public.has_role((select auth.uid()),'admin')));