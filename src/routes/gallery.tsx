import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, GalleryVertical, LayoutGrid, Search } from "lucide-react";
import { PhotoViewer } from "@/components/PhotoViewer";
import { galleryQuery } from "@/lib/queries";
import { filterGallery, SORTS, type GallerySort } from "@/lib/gallery-filter";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Sheikh Sanawar" },
      { name: "description", content: "Photos, Videos, BTS - Behind-The-Scenes From Sheikh Sanawar. You Can Find And Download." },
      { property: "og:title", content: "Gallery — Sheikh Sanawar" },
      { property: "og:description", content: "Photos, Videos, BTS - Behind-The-Scenes From Sheikh Sanawar. You Can Find And Download." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(galleryQuery),
  component: Gallery,
  errorComponent: GalleryError,
  notFoundComponent: () => <p className="mx-auto max-w-3xl px-[1.15rem] pt-12 text-lg">No Photos Found.</p>,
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
  const [q, setQ] = useState("");
  const cat = "All";
  const [sort, setSort] = useState<GallerySort>("newest");
  const [view, setView] = useState<"grid" | "swipe">("swipe");
  const [activeSlide, setActiveSlide] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const items = useMemo(() => filterGallery(data, { q, cat, sort }), [data, q, cat, sort]);
  const close = useCallback(() => setOpen(null), []);
  const onIndex = useCallback((i: number) => setOpen(i), []);

  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-[3.3rem] font-bold tracking-tight sm:text-6xl">Gallery</h1>
      <p className="mt-3 text-xl">Tap Any Photo To Zoom In, Zoom Out, Or Download It.</p>

      <div className="mt-8 flex gap-3">
        <label className="field flex min-w-0 flex-1 items-center gap-2 rounded-full px-4 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Photos" aria-label="Search Photos"
            maxLength={60} className="w-full min-w-0 bg-transparent text-base outline-none" />
        </label>
        <select value={sort} onChange={(e) => setSort(e.target.value as GallerySort)} aria-label="Sort Photos"
          className="field shrink-0 rounded-full px-4 py-2.5 text-base">
          {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="btn-3d inline-flex rounded-full p-1" role="group" aria-label="Photo View">
          <button onClick={() => setView("grid")} aria-pressed={view === "grid"} aria-label="Grid View"
            className={`grid h-9 w-9 place-items-center rounded-full ${view === "grid" ? "bg-muted" : ""}`}><LayoutGrid className="h-4 w-4" /></button>
          <button onClick={() => setView("swipe")} aria-pressed={view === "swipe"} aria-label="Swipe View"
            className={`grid h-9 w-9 place-items-center rounded-full ${view === "swipe" ? "bg-muted" : ""}`}><GalleryVertical className="h-4 w-4" /></button>
        </div>
        <span className="rounded-full border-[1.5px] border-dashed border-ink px-4 py-2 text-base text-muted-foreground">Videos · Coming Soon</span>
      </div>

      {items.length === 0 ? (
        <p className="card-line mt-10 rounded-3xl p-8 text-center text-lg">No Photos Match {q ? `"${q}"` : "This Filter"}.</p>
      ) : view === "grid" ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((it, i) => (
            <button key={it.id} onClick={() => setOpen(i)} aria-label={`Open ${it.title}`}
              className="group overflow-hidden rounded-2xl bg-muted shadow-[0_10px_22px_-12px_oklch(0_0_0/0.5)]">
              <img src={it.image_url} alt={`Sheikh Sanawar #${i + 1}`} loading="lazy" className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <div className="gallery-stack mx-auto w-[min(100%,34rem)]" aria-label="Layered Photo Carousel">
            {items.length > 1 && (
              <>
                {[{ position: "left", index: (activeSlide - 1 + items.length) % items.length }, { position: "right", index: (activeSlide + 1) % items.length }].map(({ position, index }) => {
                  const it = items[index];
                  if (!it) return null;
                  return <button key={position} type="button" data-position={position} onClick={() => setActiveSlide(index)} aria-label={`Show Sheikh Sanawar #${index + 1}`} className="gallery-stack-card gallery-stack-side bg-muted shadow-2xl">
                    <img src={it.image_url} alt={`Sheikh Sanawar #${index + 1}`} loading="lazy" className="h-full w-full object-cover" draggable={false}/>
                  </button>;
                })}
              </>
            )}
            {items[activeSlide] && <button type="button" data-position="active" onClick={() => setOpen(activeSlide)} aria-label={`Open Sheikh Sanawar #${activeSlide + 1}`} className="gallery-stack-card gallery-stack-active bg-muted shadow-2xl">
              <img src={items[activeSlide].image_url} alt={`Sheikh Sanawar #${activeSlide + 1}`} loading="eager" className="h-full w-full object-cover" draggable={false}/>
            </button>}
          </div>
          <p className="mt-3 text-center font-medium" aria-live="polite">Sheikh Sanawar #{activeSlide + 1}</p>
          <div className="mt-5 flex items-center justify-between gap-3">
            <button type="button" disabled={activeSlide===0} onClick={()=>setActiveSlide(i=>Math.max(0,i-1))} className="btn-3d inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full px-4 py-2.5 leading-none disabled:opacity-40"><ArrowLeft className="h-4 w-4 shrink-0"/>Previous</button>
            <span className="text-sm text-muted-foreground">{activeSlide+1} / {items.length}</span>
            <button type="button" disabled={activeSlide>=items.length-1} onClick={()=>setActiveSlide(i=>Math.min(items.length-1,i+1))} className="btn-3d inline-flex items-center gap-2 rounded-full px-4 py-2.5 disabled:opacity-40">Next<ArrowRight className="h-4 w-4 shrink-0"/></button>
          </div>
        </div>
      )}

      <p className="mt-8 text-sm text-muted-foreground">{items.length} Of {data.length} Photos · Tap A Photo To View Full Screen Or Download It. All Photos Belong To Sheikh Sanawar And Are For Personal Viewing Only.</p>
      {open !== null && items[open] && <PhotoViewer items={items} index={open} onIndex={onIndex} onClose={close} />}
    </div>
  );
}
