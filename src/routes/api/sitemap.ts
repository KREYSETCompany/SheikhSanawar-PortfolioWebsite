import { createFileRoute } from "@tanstack/react-router";

const SITE = "https://sheikhsanawar.lovable.app";
const xml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");

export const Route = createFileRoute("/api/sitemap")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const [posts, questions, profiles] = await Promise.all([
            supabaseAdmin.from("blog_posts").select("slug,published_at,updated_at").eq("status", "published").lte("published_at", new Date().toISOString()).order("published_at", { ascending: false }).limit(5000),
            supabaseAdmin.from("questions").select("slug,updated_at,created_at").order("updated_at", { ascending: false }).limit(5000),
            supabaseAdmin.from("profiles").select("username").order("created_at", { ascending: false }).limit(5000),
          ]);
          if (posts.error || questions.error || profiles.error) throw new Error("Sitemap Data Could Not Be Loaded.");
          const urls = [
            ...["/", "/about", "/fun-facts", "/blog", "/questions", "/community", "/gallery", "/stay-connected", "/help", "/legal"].map((path) => ({ loc: `${SITE}${path}` })),
            ...(posts.data ?? []).map((post) => ({ loc: `${SITE}/blog/${encodeURIComponent(post.slug)}`, lastmod: post.updated_at || post.published_at })),
            ...(questions.data ?? []).map((question) => ({ loc: `${SITE}/questions/${encodeURIComponent(question.slug)}`, lastmod: question.updated_at || question.created_at })),
            ...(profiles.data ?? []).map((profile) => ({ loc: `${SITE}/profile/${encodeURIComponent(profile.username)}` })),
          ];
          const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((item) => `  <url><loc>${xml(item.loc)}</loc>${item.lastmod ? `<lastmod>${new Date(item.lastmod).toISOString()}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>`;
          return new Response(body, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=900, s-maxage=900" } });
        } catch {
          return new Response("Sitemap Temporarily Unavailable.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
        }
      },
    },
  },
});
