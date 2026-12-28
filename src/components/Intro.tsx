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
        <div className="absolute inset-0 grid place-items-center overflow-hidden bg-[#dfe6ff] px-6 text-black animate-in fade-in duration-700">
          <div className="absolute -left-20 -top-20 h-72 w-72 animate-pulse rounded-[45%] bg-[#b9c8ff]" />
          <div className="absolute -bottom-24 -right-16 h-80 w-80 animate-pulse rounded-[40%] bg-[#e6d0ff]" />
          <p className="relative max-w-2xl rounded-3xl border border-white/60 bg-white/40 p-8 font-serif text-2xl font-bold backdrop-blur-xl md:text-4xl">Exploring The World Beyond The Imagination With Some Endless Stories!&nbsp;&nbsp;✨</p>
        </div>
      )}
    </div>
  );
}
