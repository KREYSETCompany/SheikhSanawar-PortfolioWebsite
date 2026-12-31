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
    const targetResult = data.type === "post"
      ? await supabaseAdmin.from("blog_posts").select("id").eq("id", data.id).eq("status", "published").maybeSingle()
      : data.type === "question"
        ? await supabaseAdmin.from("questions").select("id").eq("id", data.id).maybeSingle()
        : await supabaseAdmin.from("question_answers").select("id").eq("id", data.id).maybeSingle();
    if (targetResult.error || !targetResult.data) return { ok: false, skipped: true };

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
