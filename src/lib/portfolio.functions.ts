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

export type GalleryItem = { id: string; title: string; caption: string | null; category: string; image_url: string };

export const getGallery = createServerFn({ method: "GET" }).handler(async (): Promise<GalleryItem[]> => {
  const { url, key } = cfg();
  const res = await fetch(`${url}/rest/v1/gallery_items?select=id,title,caption,category,image_url&order=sort_order`, {
    headers: { apikey: key },
  });
  if (!res.ok) throw new Error("The Gallery Is Temporarily Unavailable");
  return (await res.json()) as GalleryItem[];
});

export const contactSchema = z.object({
  category: z.enum(["WorkWithKREYSET", "WorkWithOwlen", "Inquiries"]),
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
      body: JSON.stringify(data),
    });
    if (!res.ok) return { ok: false as const };
    return { ok: true as const };
  });
