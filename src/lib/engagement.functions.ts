import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { auth } from "@/lib/community.server";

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
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const user = await auth().catch(() => null);
    const table = data.type === "post" ? "blog_posts" : data.type === "question" ? "questions" : "question_answers";
    const admin = supabaseAdmin as any;
    let query = admin.from(table).select("id").eq("id", data.id).limit(1);
    if (data.type === "post") query = query.eq("status", "published");
    const { data: content, error: contentError } = await query;
    if (contentError || !content?.length) return { ok: false };

    const { error } = await admin.from("content_engagement").upsert({
      content_type: data.type,
      content_id: data.id,
      user_id: user?.id ?? null,
      visitor_id: data.visitorId,
      event_type: data.event,
      dwell_seconds: data.event === "dwell" ? data.seconds : 0,
    }, {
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
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const admin = supabaseAdmin as any;
    let views = 0;
    let dwellSeconds = 0;
    for (let offset = 0; ; offset += 1000) {
      const { data: events, error } = await admin
        .from("content_engagement")
        .select("event_type,dwell_seconds")
        .eq("content_type", data.type)
        .eq("content_id", data.id)
        .range(offset, offset + 999);
      if (error) return { views: 0, dwellSeconds: 0 };
      const rows = (events ?? []) as { event_type: string; dwell_seconds: number }[];
      for (const event of rows) {
        if (event.event_type === "view") views += 1;
        if (event.event_type === "dwell") dwellSeconds += Number(event.dwell_seconds || 0);
      }
      if (rows.length < 1000) break;
    }
    return { views, dwellSeconds };
  });
