import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import defaultLogo from "@/assets/ejo_logo.jpeg.asset.json";

export function useLogo() {
  const { data } = useQuery({
    queryKey: ["site-logo"],
    queryFn: async () => (await supabase.from("site_settings").select("value").eq("key", "logo").maybeSingle()).data?.value ?? null,
  });
  return data || defaultLogo.url;
}
