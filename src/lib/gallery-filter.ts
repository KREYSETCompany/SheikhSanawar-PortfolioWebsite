export type Filterable = { title: string; caption: string | null; category: string; tags: string[]; sort_order: number; created_at: string };
export type GallerySort = "newest" | "oldest" | "az";
export const SORTS: { id: GallerySort; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "oldest", label: "Oldest" },
  { id: "az", label: "A – Z" },
];

/** Search Matches Title, Caption, Category, Or Any Tag (Case-Insensitive). Ties Keep The Curated Order. */
export function filterGallery<T extends Filterable>(items: T[], opts: { q?: string; cat?: string; sort?: GallerySort }): T[] {
  const q = (opts.q ?? "").trim().toLowerCase();
  const cat = opts.cat && opts.cat !== "All" ? opts.cat : null;
  const out = items.filter((it) => {
    if (cat && it.category !== cat) return false;
    if (!q) return true;
    return [it.title, it.caption ?? "", it.category, ...it.tags].some((v) => v.toLowerCase().includes(q));
  });
  const time = (s: string) => Date.parse(s) || 0;
  const sort = opts.sort ?? "newest";
  return out.sort((a, b) => {
    if (sort === "az") return a.title.localeCompare(b.title) || a.sort_order - b.sort_order;
    const d = sort === "newest" ? time(b.created_at) - time(a.created_at) : time(a.created_at) - time(b.created_at);
    return d || (sort === "newest" ? a.sort_order - b.sort_order : b.sort_order - a.sort_order);
  });
}
