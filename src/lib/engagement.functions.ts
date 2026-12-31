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
    const targetResult =
      data.type === "post"
        ? await supabaseAdmin
            .from("blog_posts")
            .select("id")
            .eq("id", data.id)
            .eq("status", "published")
            .maybeSingle()
        : data.type === "question"
          ? await supabaseAdmin.from("questions").select("id").eq("id", data.id).maybeSingle()
          : await supabaseAdmin.from("question_answers").select("id").eq("id", data.id).maybeSingle();

    if (targetResult.error || !targetResult.data) return { ok: false };

    const { error } = await supabaseAdmin.from("content_engagement").upsert(
      {
        content_type: data.type,
        content_id: data.id,
        user_id: user?.id ?? null,
        visitor_id: data.visitorId,
        event_type: data.event,
        dwell_seconds: data.event === "dwell" ? data.seconds : 0,
      },
      {
        onConflict: "content_type,content_id,visitor_id,event_type",
        ignoreDuplicates: true,
      },
    );
    if (error) throw new Error("Content Engagement Could Not Be Recorded.");
    return { ok: true };
  });

export const getPublicContentEngagementStats = createServerFn({ method: "GET" })
  .inputValidator((value: unknown) =>
    z
      .object({
        type: z.enum(["post", "question", "answer"]),
        id: z.string().uuid(),
      })
      .parse(value),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let views = 0;
    let dwellSeconds = 0;
    let offset = 0;
    let hasMore = true;

    while (hasMore) {
      const { data: events, error } = await supabaseAdmin
        .from("content_engagement")
        .select("event_type,dwell_seconds")
        .eq("content_type", data.type)
        .eq("content_id", data.id)
        .range(offset, offset + 999);
      if (error) return { views: 0, dwellSeconds: 0 };

      const rows = events ?? [];
      for (const event of rows) {
        if (event.event_type === "view") views += 1;
        if (event.event_type === "dwell") dwellSeconds += Number(event.dwell_seconds || 0);
      }
      hasMore = rows.length === 1000;
      offset += 1000;
    }
    return { views, dwellSeconds };
  });
