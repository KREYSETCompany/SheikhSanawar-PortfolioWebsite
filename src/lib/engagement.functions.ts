import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { auth } from "@/lib/community.server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const inputSchema = z.object({
  type: z.enum(["post", "question", "answer"]),
  id: z.string().uuid(),
  event: z.enum(["view", "dwell"]),
  visitorId: z.string().uuid(),
  seconds: z.number().int().min(0).max(3600).default(0),
});

export const recordPublicContentEngagement = createServerFn({ method: "POST" })
  .inputValidator((value: unknown) => inputSchema.parse(value))
  .handler(async ({ data }) => {
    const user = await auth().catch(() => null);
    const table = data.type === "post" ? "blog_posts" : data.type === "question" ? "questions" : "question_answers";
    let query = supabaseAdmin.from(table as "blog_posts").select("id").eq("id", data.id).limit(1);
    if (data.type === "post") query = query.eq("status", "published");
    const { data: content, error: contentError } = await query;
    if (contentError || !content?.length) return { ok: false };

    const { error } = await supabaseAdmin.from("content_engagement" as never).upsert({
      content_type: data.type,
      content_id: data.id,
      user_id: user?.id ?? null,
      visitor_id: data.visitorId,
      event_type: data.event,
      dwell_seconds: data.event === "dwell" ? data.seconds : 0,
    } as never, {
      onConflict: "content_type,content_id,visitor_id,event_type",
      ignoreDuplicates: true,
    });
    if (error) throw new Error("Content Engagement Could Not Be Recorded.");
    return { ok: true };
  });

export const getPublicContentEngagementStats = createServerFn({ method: "GET" })
  .inputValidator((value: unknown) => z.object({
    type: z.enum(["post", "question", "answer"]),
    id: z.string().uuid(),
  }).parse(value))
  .handler(async ({ data }) => {
    const { data: stats, error } = await supabaseAdmin
      .from("content_engagement_totals" as never)
      .select("views,dwell_seconds")
      .eq("content_type", data.type)
      .eq("content_id", data.id)
      .maybeSingle();
    if (error) return { views: 0, dwellSeconds: 0 };
    const row = stats as unknown as { views?: number; dwell_seconds?: number } | null;
    return { views: Number(row?.views ?? 0), dwellSeconds: Number(row?.dwell_seconds ?? 0) };
  });
