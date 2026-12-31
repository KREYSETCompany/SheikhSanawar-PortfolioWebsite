import { createFileRoute } from "@tanstack/react-router";

const site = "https://sheikhsanawar.lovable.app";
const xml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const now = new Date().toISOString();
        const [profiles, posts, questions] = await Promise.all([
          supabaseAdmin.from("profiles").select("username,updated_at").not("username", "is", null).order("updated_at", { ascending: false }).range(0, 49999),
          supabaseAdmin.from("blog_posts").select("slug,updated_at,published_at").eq("status", "published").not("published_at", "is", null).lte("published_at", now).order("published_at", { ascending: false }).range(0, 49999),
          supabaseAdmin.from("questions").select("slug,updated_at").order("created_at", { ascending: false }).range(0, 49999),
        ]);
        const failure = profiles.error || posts.error || questions.error;
        if (failure) return new Response("Sitemap Temporarily Unavailable.", { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" } });

        const entries: { url: string; lastmod?: string; priority: string; frequency: string }[] = [
          ...["/", "/about", "/fun-facts", "/blog", "/gallery", "/stay-connected", "/help", "/legal", "/questions", "/community", "/hotboard"].map(path => ({ url: site + path, priority: path === "/" ? "1.0" : "0.7", frequency: path === "/" ? "daily" : "weekly" })),
          ...(profiles.data || []).map(row => ({ url: site + "/profile/" + encodeURIComponent(row.username), lastmod: row.updated_at, priority: "0.6", frequency: "weekly" })),
          ...(posts.data || []).map(row => ({ url: site + "/blog/" + encodeURIComponent(row.slug), lastmod: row.updated_at || row.published_at, priority: "0.8", frequency: "monthly" })),
          ...(questions.data || []).map(row => ({ url: site + "/questions/" + encodeURIComponent(row.slug), lastmod: row.updated_at, priority: "0.7", frequency: "weekly" })),
        ];
        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map(entry => `  <url><loc>${xml(entry.url)}</loc>${entry.lastmod ? `<lastmod>${xml(new Date(entry.lastmod).toISOString())}</lastmod>` : ""}<changefreq>${entry.frequency}</changefreq><priority>${entry.priority}</priority></url>`).join("\n")}\n</urlset>`;
        return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=300, s-maxage=300" } });
      },
    },
  },
});
