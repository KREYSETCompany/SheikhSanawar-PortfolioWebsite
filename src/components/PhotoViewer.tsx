import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import type { GalleryItem } from "@/lib/portfolio.functions";

/** Full-Screen Photo Viewer: Arrows, Swipe, Keyboard, And Download. */
export function PhotoViewer({ items, index, onIndex, onClose }: { items: GalleryItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const n = items.length;
  const cur = items[index];
  const touch = useRef(0);
  const go = (d: number) => onIndex((index + d + n) % n);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % n);
      if (e.key === "ArrowLeft") onIndex((index - 1 + n) % n);
    };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [index, n, onClose, onIndex]);

  if (!cur) return null;
  const ext = cur.image_url.split(".").pop()?.split("?")[0] || "jpg";

  return (
    <div role="dialog" aria-modal="true" aria-label={`Photo: ${cur.title}`} className="fixed inset-0 z-[70] flex flex-col bg-background"
      onTouchStart={(e) => (touch.current = e.touches[0]?.clientX ?? 0)}
      onTouchEnd={(e) => { const dx = (e.changedTouches[0]?.clientX ?? 0) - touch.current; if (Math.abs(dx) > 40 && n > 1) go(dx < 0 ? 1 : -1); }}>
      <div className="header-bar flex h-[3.6rem] shrink-0 items-center justify-between gap-3 px-[1.15rem]">
        <p className="min-w-0 truncate font-serif text-xl font-bold">{cur.title}</p>
        <div className="flex shrink-0 items-center gap-2">
          <a href={cur.image_url} download={`${cur.title.replace(/\s+/g, "-")}.${ext}`} aria-label="Download This Photo" className="btn-3d grid h-9 w-9 place-items-center rounded-full"><Download className="h-4 w-4" /></a>
          <button onClick={onClose} aria-label="Close Photo" autoFocus className="btn-3d grid h-9 w-9 place-items-center rounded-full"><X className="h-5 w-5" /></button>
        </div>
      </div>
      <div className="relative min-h-0 flex-1 bg-muted">
        <img src={cur.image_url} alt={cur.title} className="h-full w-full object-contain" draggable={false} />
        {n > 1 && <>
          <button onClick={() => go(-1)} aria-label="Previous Photo" className="btn-3d absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full"><ChevronLeft className="h-5 w-5" /></button>
          <button onClick={() => go(1)} aria-label="Next Photo" className="btn-3d absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full"><ChevronRight className="h-5 w-5" /></button>
        </>}
      </div>
      <div className="flex items-end justify-between gap-4 border-t-2 border-ink px-[1.15rem] py-4">
        <div className="min-w-0">
          {cur.caption && <p className="text-base">{cur.caption}</p>}
          <p className="text-sm text-muted-foreground">{cur.category}{cur.tags.length > 0 && ` · ${cur.tags.map((t) => `#${t}`).join(" ")}`}</p>
        </div>
        <p className="shrink-0 text-base" aria-live="polite">{index + 1} / {n}</p>
      </div>
    </div>
  );
}
