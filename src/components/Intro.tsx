import { useEffect, useRef, useState } from "react";

/** Full-Screen Intro On The First Visit Only. Double Tap, Double Click Or Double Space Skips It. */
export function Intro() {
  const [gone, setGone] = useState(false);
  const [card, setCard] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    try {
      if (localStorage.getItem("ss-intro-seen")) { setGone(true); return; }
      localStorage.setItem("ss-intro-seen", "1");
    } catch { /* Storage Is Blocked */ }
    const a = setTimeout(() => setCard(true), 3300);
    const b = setTimeout(() => setGone(true), 7300);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  useEffect(() => {
    if (gone) return;
    let pressed = 0;
    const key = (e: KeyboardEvent) => { if (e.code !== "Space") return; e.preventDefault(); if (Date.now() - pressed < 500) setGone(true); pressed = Date.now(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [gone]);
  if (gone) return null;
  const tap = () => {
    const now = Date.now();
    if (now - last.current < 400) setGone(true);
    last.current = now;
  };
  return (
    <div className="intro fixed inset-0 z-[100] flex touch-manipulation select-none flex-col items-center justify-center bg-background px-6 text-center" onClick={tap}>
      <p className="intro-name font-serif text-5xl font-bold tracking-tight md:text-7xl">Sheikh Sanawar</p>
      <p className="intro-sub mt-4 text-xl text-muted-foreground md:text-2xl">Portfolio Website</p>
      <div className="mt-10 h-1 w-40 overflow-hidden rounded-full bg-muted">
        <div className="intro-line h-full w-full bg-ink" />
      </div>
      {card && (
        <div className="absolute inset-0 grid place-items-center overflow-hidden bg-background px-6 text-foreground animate-in fade-in duration-700">
          <p className="relative max-w-2xl rounded-3xl border border-border bg-background/40 p-8 font-serif text-2xl font-bold backdrop-blur-xl md:text-4xl">Exploring The World Beyond The Imagination With Some Endless Stories!&nbsp;&nbsp;✨</p>
        </div>
      )}
    </div>
  );
}
