import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Slideshow } from "@/components/Slideshow";
import { galleryQuery } from "@/lib/queries";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Sheikh Sanawar" },
      { name: "description", content: "Photos Of Sheikh Sanawar Also Known As GamerOwlen, With A Swipeable Slideshow And Downloads." },
      { property: "og:title", content: "Gallery — Sheikh Sanawar" },
      { property: "og:description", content: "Photos Of Sheikh Sanawar Also Known As GamerOwlen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(galleryQuery),
  component: Gallery,
  errorComponent: GalleryError,
});

function GalleryError() {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-[3.3rem] font-bold tracking-tight sm:text-6xl">Gallery</h1>
      <p className="mt-8 text-lg">The Gallery Is Temporarily Unavailable.</p>
      <button onClick={() => router.invalidate()} className="btn-solid mt-6 rounded-2xl px-6 py-3">Try Again</button>
    </div>
  );
}

function Gallery() {
  const { data } = useSuspenseQuery(galleryQuery);
  const cats = ["All", ...Array.from(new Set(data.map((d) => d.category)))];
  const [cat, setCat] = useState("All");
  const [idx, setIdx] = useState(0);
  const onIndex = useCallback((i: number) => setIdx(i), []);
  const top = useRef<HTMLDivElement>(null);
  const items = cat === "All" ? data : data.filter((d) => d.category === cat);
  const cur = items[Math.min(idx, items.length - 1)];

  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-[3.3rem] font-bold tracking-tight sm:text-6xl">Gallery</h1>
      <div className="mt-8 flex flex-wrap gap-3">
        {cats.map((c) => (
          <button key={c} onClick={() => { setCat(c); setIdx(0); }} aria-pressed={cat === c}
            className={`rounded-2xl px-5 py-2 text-base ${cat === c ? "btn-solid" : "btn-3d"}`}>{c}</button>
        ))}
        <span className="rounded-2xl border-[1.5px] border-dashed border-ink px-5 py-2 text-base text-muted-foreground" title="Videos Are Not Available Yet">Videos · Coming Soon</span>
      </div>

      <div ref={top} className="mt-10 scroll-mt-24">
        <Slideshow items={items} index={idx} onIndex={onIndex} />
      </div>
      {cur && (
        <a href={cur.image_url} download className="btn-3d mt-8 inline-flex items-center gap-3 rounded-2xl px-5 py-3 text-lg">
          <Download className="h-5 w-5" /> Download This Photo
        </a>
      )}

      <h2 className="mt-14 font-serif text-3xl font-bold">All Photos · {items.length}</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {items.map((it, i) => (
          <button key={it.id} onClick={() => { setIdx(i); top.current?.scrollIntoView({ behavior: "smooth" }); }}
            aria-label={`Show ${it.title}`}
            className={`overflow-hidden rounded-2xl text-left ${i === idx ? "card-ink" : "card-line"}`}>
            <img src={it.image_url} alt={it.title} loading="lazy" className="aspect-[4/5] w-full bg-muted object-cover" />
            <p className="truncate border-t-[1.5px] border-ink px-3 py-2 text-sm">{it.title}</p>
          </button>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">All Photos Belong To Sheikh Sanawar. Downloads Are For Personal Viewing Only.</p>
    </div>
  );
}
