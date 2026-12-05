import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const input = z.object({
  kind: z.enum(["request", "offer"]),
  activity: z.string().trim().min(1).max(300),
  seats: z.number().int().min(1).max(100),
  departure: z.string().trim().min(1).max(300),
  notes: z.string().trim().max(2000),
  lang: z.enum(["nl", "en"]),
});

export const draftCarpoolMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => input.parse(data))
  .handler(async ({ data }) => {
    const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    const language = data.lang === "nl" ? "Dutch" : "English";
    const choice = data.kind === "offer" ? "The member offers a ride with available seats." : "The member is looking for a ride.";
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6.1-sol",
        instructions:
          `You help a member of the Euregio Youth Orchestra write a carpool message to a fellow traveller (the person they will ride with), not to the orchestra manager. ` +
          `Write in ${language}. Output only a complete, warm and concise message with a greeting and a simple closing, without a subject line. ` +
          `Clearly state whether the member seeks or offers a ride, and include the activity, number of people or available seats, and departure place. ` +
          `Include the supplied notes when relevant. Never invent names, times, phone numbers, arrangements or other facts.`,
        input:
          `Activity: ${data.activity}\nChoice: ${choice}\nNumber of people or available seats: ${data.seats}\n` +
          `Departure place: ${data.departure}\nAdditional notes: ${data.notes || "None"}`,
      });
      let text = "";
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") text += event.delta;
      }
      return { text: text.trim(), error: null as string | null };
    } catch (error) {
      console.error("draftCarpoolMessage failed", error instanceof GatewayError ? error.code : error);
      const code = error instanceof GatewayError ? error.code : "unknown";
      return { text: "", error: String(code) };
    }
  });
