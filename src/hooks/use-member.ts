import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useMember() {
  return useQuery({
    queryKey: ["member-status"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const user = u.user;
      if (!user) return { user: null, isAdmin: false, isMember: false, isStaff: false, isTreasurer: false };
      const [{ data: admin }, { data: member }, { data: staff }, { data: treas }] = await Promise.all([
        supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }),
        supabase.rpc("is_member", { _user_id: user.id }),
        supabase.rpc("is_staff", { _user_id: user.id }),
        supabase.rpc("has_role", { _user_id: user.id, _role: "treasurer" }),
      ]);
      return { user, isAdmin: !!admin, isMember: !!member, isStaff: !!staff || !!admin, isTreasurer: !!treas || !!admin };
    },
  });
}
