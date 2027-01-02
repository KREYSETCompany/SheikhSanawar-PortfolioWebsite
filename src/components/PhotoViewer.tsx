import { useEffect } from "react";
import { ChevronLeft, ChevronRight, Download, X, ZoomIn, ZoomOut } from "lucide-react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import type { GalleryItem } from "@/lib/portfolio.functions";

/** Full-Screen Photo Viewer: Arrows, Swipe, Keyboard, And Download. */
export function PhotoViewer({ items, index, onIndex, onClose }: { items: GalleryItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const n = items.length;
  const cur = items[index];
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
>
      <div className="header-bar flex h-[3.6rem] shrink-0 items-center justify-between gap-3 px-[1.15rem]">
        <p className="min-w-0 truncate font-serif text-xl font-bold">{cur.title}</p>
        <div className="flex shrink-0 items-center gap-2">
          <a href={cur.image_url} download={`${cur.title.replace(/\s+/g, "-")}.${ext}`} aria-label="Download This Photo" className="btn-3d grid h-9 w-9 place-items-center rounded-full"><Download className="h-4 w-4" /></a>
          <button onClick={onClose} aria-label="Close Photo" autoFocus className="btn-3d grid h-9 w-9 place-items-center rounded-full"><X className="h-5 w-5" /></button>
        </div>
      </div>
      <div className="relative min-h-0 flex-1 bg-muted">
        <TransformWrapper key={cur.id} minScale={1} maxScale={5} doubleClick={{ mode: "toggle" }} panning={{ disabled: false }}>
          {({ zoomIn, zoomOut }) => (<>
            <TransformComponent wrapperClass="!h-full !w-full" contentClass="!h-full !w-full">
              <img src={cur.image_url} alt={cur.title} className="h-full w-full object-contain" draggable={false} />
            </TransformComponent>
            <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-2">
              <button onClick={() => zoomOut()} aria-label="Zoom Out" className="btn-3d grid h-11 w-11 place-items-center rounded-full"><ZoomOut className="h-5 w-5" /></button>
              <button onClick={() => zoomIn()} aria-label="Zoom In" className="btn-3d grid h-11 w-11 place-items-center rounded-full"><ZoomIn className="h-5 w-5" /></button>
            </div>
          </>)}
        </TransformWrapper>
        {n > 1 && <>
          <button onClick={() => go(-1)} aria-label="Previous Photo" className="btn-3d absolute !left-3 !right-auto !top-1/2 !bottom-auto z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-glass-edge bg-card/90 p-0 shadow-lg [&_svg]:h-5 [&_svg]:w-5"><ChevronLeft aria-hidden="true" /></button>
          <button onClick={() => go(1)} aria-label="Next Photo" className="btn-3d absolute !right-3 !left-auto !top-1/2 !bottom-auto z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-glass-edge bg-card/90 p-0 shadow-lg [&_svg]:h-5 [&_svg]:w-5"><ChevronRight aria-hidden="true" /></button>
        </>}
      </div>
      <div className="flex items-end justify-between gap-4 border-t-2 border-ink px-[1.15rem] py-4">
        <p className="min-w-0 text-sm text-muted-foreground">Pinch, Scroll, Or Double Tap To Zoom.</p>
        <p className="shrink-0 text-base" aria-live="polite">{index + 1} / {n}</p>
      </div>
    </div>
  );
}
