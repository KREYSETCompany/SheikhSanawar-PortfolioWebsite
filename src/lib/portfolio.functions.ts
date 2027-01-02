import { auth } from './community.server';
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

function cfg() {
  const url = (process.env['SUPABASE_URL'] || process.env['VITE_SUPABASE_URL'] || "").replace(/\/+$/, "");
  const key =
    process.env['SUPABASE_PUBLISHABLE_KEY'] ||
    process.env['VITE_SUPABASE_PUBLISHABLE_KEY'] ||
    process.env['SUPABASE_ANON_KEY'] ||
    "";
  if (!url || !key) throw new Error("Database Is Not Configured");
  return { url, key };
}

export type GalleryItem = { id: string; title: string; caption: string | null; category: string; image_url: string; tags: string[]; sort_order: number; created_at: string };

export const getGallery = createServerFn({ method: "GET" }).handler(async (): Promise<GalleryItem[]> => {
  const { url, key } = cfg();
  const res = await fetch(`${url}/rest/v1/gallery_items?select=id,title,caption,category,image_url,tags,sort_order,created_at&order=sort_order`, {
    headers: { apikey: key },
  });
  if (!res.ok) throw new Error("The Gallery Is Temporarily Unavailable");
  const hidden = new Set(["memory 16", "memory 18", "maroon shirt", "green tee", "maroon blazer", "vintage tone", "childhood classic"]);
  return ((await res.json()) as GalleryItem[])
    .filter((i) => !hidden.has(i.title.trim().toLowerCase()))
    .map((i) => (i.title === "White Polo" ? { ...i, image_url: "/white-polo.jpg" } : i));
});

export const contactSchema = z.object({
  category: z.enum(["WorkWithKREYSET", "WorkWithOwlen", "Inquiries", "Email", "Help", "Support"]),
  name: z.string().trim().min(1, "Please Enter Your Name").max(100),
  email: z.string().trim().email("Please Enter A Valid Email").max(255),
  message: z.string().trim().min(1, "Please Write A Message").max(2000),
});

export const sendMessage = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => contactSchema.parse(d))
  .handler(async ({ data }) => {
    const { url, key } = cfg();
    const res = await fetch(`${url}/rest/v1/contact_messages`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
      // The Database Allows Three Categories, So The Others Are Saved As Inquiries With A Tag.
      body: JSON.stringify(["Email", "Help", "Support"].includes(data.category) ? { ...data, category: "Inquiries", message: `[${data.category}] ${data.message}`.slice(0, 2000) } : data),
    });
    if (!res.ok) return { ok: false as const };
    return { ok: true as const };
  });

export type BlogPost = {
  id: string; slug: string; title: string; excerpt: string; body: string; category: string; tags: string[];
  published_at: string; updated_at: string; author_id: string | null; code: string; media: import("./community.functions").Media[]; author?: import("./community.functions").Profile | null; seo_title: string | null; seo_description: string | null;
};
const BLOG_FIELDS = "id,slug,title,excerpt,body,category,tags,published_at,updated_at,author_id,code,media,seo_title,seo_description";
async function withAuthors(rows: BlogPost[]) { const { publicProfile } = await import("./community.server"); return Promise.all(rows.map(async (p) => ({ ...p, author: p.author_id ? await publicProfile(p.author_id) : null }))); }

/** Published Posts Only — Readable Publicly; Drafts Remain Excluded. */
export const getBlogPosts = createServerFn({ method: "GET" }).handler(async (): Promise<BlogPost[]> => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("blog_posts").select(BLOG_FIELDS).eq("status", "published").lte("published_at", new Date().toISOString()).order("published_at", { ascending: false });
  if (error) throw new Error("The Blog Is Temporarily Unavailable");
  return withAuthors((data ?? []) as unknown as BlogPost[]);
});

export const getBlogPost = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().regex(/^[a-z0-9-]{1,120}$/) }).parse(d))
  .handler(async ({ data }): Promise<BlogPost | null> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("blog_posts").select(BLOG_FIELDS).eq("status", "published").lte("published_at", new Date().toISOString()).eq("slug", data.slug).maybeSingle();
    if (error) throw new Error("The Blog Is Temporarily Unavailable");
    return row ? (await withAuthors([row as unknown as BlogPost]))[0] ?? null : null;
  });
