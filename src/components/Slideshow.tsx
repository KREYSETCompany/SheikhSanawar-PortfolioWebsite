import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Settings2 } from "lucide-react";
import { useSettings } from "@/lib/settings";
import { MOTION } from "@/lib/prefs";

export type Slide = { id: string; title: string; caption?: string | null; image_url: string };

export function Slideshow({ items, index, onIndex }: { items: Slide[]; index: number; onIndex: (i: number) => void }) {
  const s = useSettings();
  const [auto, setAuto] = useState(true);
  const [panel, setPanel] = useState(false);
  const touch = useRef(0);
  const n = items.length;
  const go = (d: number) => onIndex((index + d + n) % n);
  const motion = s.reduceMotion ? "none" : s.motion;
  const autoplay = auto && !s.reduceMotion && n > 1;

  useEffect(() => {
    if (!autoplay) return;
    const t = setTimeout(() => onIndex((index + 1) % n), 4500);
    return () => clearTimeout(t);
  }, [autoplay, index, n, onIndex]);

  const cur = items[Math.min(index, n - 1)];
  if (!cur) return <p className="card-line rounded-3xl p-8 text-center">No Photos Yet.</p>;

  return (
    <div className="card-ink overflow-hidden rounded-[1.6rem]"
      onTouchStart={(e) => (touch.current = e.touches[0]?.clientX ?? 0)}
      onTouchEnd={(e) => { const dx = (e.changedTouches[0]?.clientX ?? 0) - touch.current; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
      <div className="relative aspect-[4/5] overflow-hidden bg-muted" role="region" aria-roledescription="Slideshow" aria-label="Photo Slideshow">
        {motion === "slide" ? (
          <div className="flex h-full transition-transform duration-500 ease-out" style={{ transform: `translateX(-${index * 100}%)` }}>
            {items.map((it) => <img key={it.id} src={it.image_url} alt={`Sheikh Sanawar #${items.indexOf(it) + 1}`} className="h-full w-full shrink-0 object-contain" draggable={false} />)}
          </div>
        ) : motion === "fade" ? (
          items.map((it, i) => (
            <img key={it.id} src={it.image_url} alt={i === index ? `Sheikh Sanawar #${i + 1}` : ""} aria-hidden={i !== index} draggable={false}
              className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`} />
          ))
        ) : (
          <img src={cur.image_url} alt={`Sheikh Sanawar #${index + 1}`} className="h-full w-full object-contain" draggable={false} />
        )}

        <button onClick={() => setPanel(!panel)} aria-label="Slideshow Options" aria-expanded={panel}
          className="btn-3d absolute left-3 top-3 grid h-11 w-11 place-items-center rounded-full"><Settings2 className="h-5 w-5" /></button>
        <button onClick={() => setAuto(!auto)} aria-label={autoplay ? "Pause Slideshow" : "Play Slideshow"}
          className="btn-3d absolute !right-3 !left-auto !top-3 !bottom-auto z-10 grid h-11 w-11 place-items-center rounded-full">
          {autoplay ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}</button>
        {n > 1 && <>
          <button onClick={() => go(-1)} aria-label="Previous Photo"
            className="btn-3d absolute !left-3 !right-auto !top-1/2 !bottom-auto z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-glass-edge bg-card/90 p-0 shadow-lg [&_svg]:h-5 [&_svg]:w-5"><ChevronLeft aria-hidden="true" /></button>
          <button onClick={() => go(1)} aria-label="Next Photo"
            className="btn-3d absolute !right-3 !left-auto !top-1/2 !bottom-auto z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-glass-edge bg-card/90 p-0 shadow-lg [&_svg]:h-5 [&_svg]:w-5"><ChevronRight aria-hidden="true" /></button>
        </>}

        {panel && (
          <div className="card-line absolute left-3 top-[4.25rem] z-10 w-56 rounded-2xl p-3">
            <p className="mb-2 text-sm">Slideshow Motion</p>
            <div className="grid gap-1.5">
              {MOTION.map((m) => (
                <button key={m.id} onClick={() => { s.set({ motion: m.id }); setPanel(false); }}
                  className={`rounded-xl px-3 py-2 text-left text-sm ${s.motion === m.id ? "btn-solid" : "btn-soft"}`}>{m.label}</button>
              ))}
            </div>
            {s.reduceMotion && <p className="mt-2 text-xs text-muted-foreground">Reduce Motion Is On, So Photos Change Without Animation.</p>}
          </div>
        )}
      </div>
      <div className="flex flex-col items-center gap-1 border-t border-border bg-card px-6 py-3">
        <p className="text-base font-medium" aria-live="polite">Sheikh Sanawar #{index + 1}</p>
        <p className="text-sm text-muted-foreground"><OdometerValue value={index + 1} /> / <OdometerValue value={n} /></p>
      </div>
    </div>
  );
}

function OdometerValue({ value }: { value: number }) {
  return <span data-odometer aria-label={String(value)}>{String(value).split("").map((digit, i) => <span className="odometer-digit" key={i}><span key={`${i}-${digit}`}>{digit}</span></span>)}</span>;
}
