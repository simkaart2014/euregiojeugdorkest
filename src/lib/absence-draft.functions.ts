import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const input = z.object({
  notes: z.string().trim().min(1).max(2000),
  activity: z.string().trim().min(1).max(300),
  lang: z.enum(["nl", "en"]),
});

export const draftAbsence = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }) => {
    const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    const language = data.lang === "nl" ? "Dutch" : "English";
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6.1-sol",
        instructions:
          `You help a member of the Euregio Youth Orchestra write an absence notice for the orchestra manager. ` +
          `Write in ${language}. Output only the reason text (no greeting, no signature, no subject), 2-5 polite, clear sentences. ` +
          `Mention the activity, the reason, and anything relevant the member gave (e.g. partial attendance, catching up on parts). ` +
          `Never invent facts the member did not give.`,
        input: `Activity: ${data.activity}\nMember's notes: ${data.notes}`,
      });
      let text = "";
      for await (const ev of stream) {
        if (ev.type === "response.output_text.delta") text += ev.delta;
      }
      return { text: text.trim(), error: null as string | null };
    } catch (e) {
      console.error("draftAbsence failed", e instanceof GatewayError ? e.code : e);
      const code = e instanceof GatewayError ? e.code : "unknown";
      return { text: "", error: String(code) };
    }
  });
