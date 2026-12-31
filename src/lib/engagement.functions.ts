import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { auth } from "@/lib/community.server";

const inputSchema = z.object({
  type: z.enum(["post", "question", "answer"]),
  id: z.string().uuid(),
  sessionId: z.string().uuid(),
  event: z.enum(["view", "dwell"]),
  seconds: z.number().int().min(0).max(30).default(0),
});

export const recordPublicContentEngagement = createServerFn({ method: "POST" })
  .inputValidator((value: unknown) => inputSchema.parse(value))
  .handler(async ({ data }) => {
    if (data.event === "dwell" && data.seconds < 1) return { ok: true, skipped: true };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const table = data.type === "post" ? "blog_posts" : data.type === "question" ? "questions" : "question_answers";
    let targetQuery = supabaseAdmin.from(table).select("id").eq("id", data.id);
    if (data.type === "post") targetQuery = targetQuery.eq("status", "published");
    const { data: target, error: targetError } = await targetQuery.maybeSingle();
    if (targetError || !target) return { ok: false, skipped: true };

    const user = await auth().catch(() => null);
    const { error } = await supabaseAdmin.from("content_engagement").insert({
      content_type: data.type,
      content_id: data.id,
      user_id: user?.id ?? null,
      session_id: data.sessionId,
      event_type: data.event,
      dwell_seconds: data.event === "dwell" ? data.seconds : 0,
    });
    if (data.event === "view" && error?.code === "23505") return { ok: true, duplicate: true };
    if (error) throw new Error("Content Engagement Could Not Be Recorded.");
    return { ok: true };
  });
