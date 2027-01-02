import { useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type Slide = { id: string; title: string; caption?: string | null; image_url: string };

export function Slideshow({ items, index, onIndex }: { items: Slide[]; index: number; onIndex: (i: number) => void }) {
  const n = items.length;
  const currentIndex = n > 0 ? ((index % n) + n) % n : 0;
  const current = items[currentIndex];

  useEffect(() => {
    if (n < 2) return;
    const timer = window.setTimeout(() => onIndex((currentIndex + 1) % n), 4500);
    return () => window.clearTimeout(timer);
  }, [currentIndex, n, onIndex]);

  if (!current) return <p className="card-line rounded-3xl p-8 text-center">No Photos Yet.</p>;

  return (
    <div className="card-ink overflow-hidden rounded-[1.6rem]">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted" role="region" aria-roledescription="Slideshow" aria-label="Photo Slideshow">
        {items.map((item, i) => (
          <img
            key={item.id}
            src={item.image_url}
            alt={i === currentIndex ? `Sheikh Sanawar #${i + 1}` : ""}
            aria-hidden={i !== currentIndex}
            draggable={false}
            loading={i === currentIndex ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${i === currentIndex ? "opacity-100" : "pointer-events-none opacity-0"}`}
          />
        ))}
        {n > 1 && <>
          <button type="button" aria-label="Previous Photo" onClick={() => onIndex((currentIndex - 1 + n) % n)} className="btn-3d absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-glass-edge bg-card/90 p-0 leading-none shadow-lg [&_svg]:block [&_svg]:h-5 [&_svg]:w-5"><ChevronLeft aria-hidden="true" /></button>
          <button type="button" aria-label="Next Photo" onClick={() => onIndex((currentIndex + 1) % n)} className="btn-3d absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-glass-edge bg-card/90 p-0 leading-none shadow-lg [&_svg]:block [&_svg]:h-5 [&_svg]:w-5"><ChevronRight aria-hidden="true" /></button>
        </>}
      </div>
      <div className="flex flex-col items-center gap-1 border-t border-border bg-card px-6 py-3">
        <p className="text-base font-medium" aria-live="polite">Sheikh Sanawar #{currentIndex + 1}</p>
        <p className="text-sm text-muted-foreground"><OdometerValue value={currentIndex + 1} /> / <OdometerValue value={n} /></p>
      </div>
    </div>
  );
}

function OdometerValue({ value }: { value: number }) {
  return <span data-odometer aria-label={String(value)}>{String(value).split("").map((digit, i) => <span className="odometer-digit" key={i}><span key={`${i}-${digit}`}>{digit}</span></span>)}</span>;
}
