import { createFileRoute, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import { getGallery } from "@/lib/portfolio.functions";

const galleryQuery = queryOptions({ queryKey: ["gallery"], queryFn: () => getGallery() });

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Sheikh Sanawar" },
      { name: "description", content: "Photos Of Sheikh Sanawar Also Known As GamerOwlen." },
      { property: "og:title", content: "Gallery — Sheikh Sanawar" },
      { property: "og:description", content: "Photos Of Sheikh Sanawar Also Known As GamerOwlen." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(galleryQuery),
  component: Gallery,
  errorComponent: GalleryError,
  notFoundComponent: () => <p className="p-10 text-center">No Photos Found.</p>,
});

function GalleryError() {
  const router = useRouter();
  return (
    <div className="p-10 text-center">
      <p>The Gallery Is Temporarily Unavailable.</p>
      <button onClick={() => router.invalidate()} className="mt-4 rounded-md bg-brand px-4 py-2 text-brand-foreground">Try Again</button>
    </div>
  );
}

function Gallery() {
  const { data } = useSuspenseQuery(galleryQuery);
  const cats = ["All", ...Array.from(new Set(data.map((d) => d.category)))];
  const [cat, setCat] = useState("All");
  const items = cat === "All" ? data : data.filter((d) => d.category === cat);
  const [idx, setIdx] = useState<number | null>(null);
  const touch = useRef(0);
  const go = (d: number) => setIdx((i) => (i === null ? i : (i + d + items.length) % items.length));

  useEffect(() => {
    if (idx === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Escape") setIdx(null);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const cur = idx !== null ? items[idx] : null;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-20">
      <h1 className="text-4xl font-bold md:text-6xl">Gallery</h1>
      <div className="mt-8 flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)}
            className={`rounded-full border px-4 py-1.5 text-sm ${cat === c ? "border-brand bg-brand text-brand-foreground" : "border-border"}`}>{c}</button>
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((it, i) => (
          <button key={it.id} onClick={() => setIdx(i)} className="group overflow-hidden rounded-xl border border-border text-left">
            <img src={it.image_url} alt={it.title} loading="lazy" className="aspect-[4/5] w-full object-cover transition group-hover:scale-105" />
            <p className="p-2 text-sm">{it.title}</p>
          </button>
        ))}
      </div>
      {cur && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-background/95" role="dialog" aria-label="Slideshow"
          onTouchStart={(e) => (touch.current = (e.touches[0]?.clientX ?? 0))}
          onTouchEnd={(e) => { const dx = (e.changedTouches[0]?.clientX ?? 0) - touch.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
          <div className="flex items-center justify-between p-4">
            <p className="text-sm">{cur.title} <span className="text-muted-foreground">· {cur.category}</span></p>
            <div className="flex gap-3">
              <a href={cur.image_url} download aria-label="Download Photo"><Download className="h-5 w-5" /></a>
              <button onClick={() => setIdx(null)} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
          </div>
          <div className="relative flex flex-1 items-center justify-center px-4 pb-6">
            <button onClick={() => go(-1)} aria-label="Previous" className="absolute left-2 rounded-full bg-card p-2"><ChevronLeft /></button>
            <img src={cur.image_url} alt={cur.title} className="max-h-full max-w-full rounded-xl object-contain" />
            <button onClick={() => go(1)} aria-label="Next" className="absolute right-2 rounded-full bg-card p-2"><ChevronRight /></button>
          </div>
        </div>
      )}
    </div>
  );
}
