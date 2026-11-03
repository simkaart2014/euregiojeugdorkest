import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useMember() {
  return useQuery({
    queryKey: ["member-status"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const user = u.user;
      if (!user) return { user: null, isAdmin: false, isMember: false };
      const [{ data: admin }, { data: member }] = await Promise.all([
        supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }),
        supabase.rpc("is_member", { _user_id: user.id }),
      ]);
      return { user, isAdmin: !!admin, isMember: !!member };
    },
  });
}
