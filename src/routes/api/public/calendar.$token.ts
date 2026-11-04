import { createFileRoute } from "@tanstack/react-router";
import { buildIcs } from "@/lib/calendar";

// Personal subscription feed. The secret token identifies the member; access is re-checked on every fetch.
export const Route = createFileRoute("/api/public/calendar/$token")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const token = params.token.replace(/\.ics$/, "");
        if (!/^[a-f0-9]{48}$/.test(token)) return new Response("Not found", { status: 404 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: row } = await supabaseAdmin.from("calendar_tokens").select("user_id").eq("token", token).maybeSingle();
        if (!row) return new Response("Not found", { status: 404 });
        const { data: ok } = await supabaseAdmin.rpc("is_member", { _user_id: row.user_id });
        if (!ok) return new Response("Forbidden", { status: 403 });
        const { data, error } = await supabaseAdmin.from("activities").select("*").order("starts_at");
        if (error) return new Response("Error", { status: 500 });
        return new Response(buildIcs(data ?? []), {
          headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-cache" },
        });
      },
    },
  },
});
