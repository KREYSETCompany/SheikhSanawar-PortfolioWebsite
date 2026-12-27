import { useEffect, useRef, useState } from "react";

/** Full-Screen Intro On The First Visit Only. Double-Tap Or Double-Click Skips It. */
export function Intro() {
  const [gone, setGone] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    try {
      if (localStorage.getItem("ss-intro-seen")) { setGone(true); return; }
      localStorage.setItem("ss-intro-seen", "1");
    } catch { /* storage blocked */ }
    const t = setTimeout(() => setGone(true), 3300);
  useEffect(() => {
    let last = 0;
    const key = (e: KeyboardEvent) => { if (e.code !== "Space") return; e.preventDefault(); if (Date.now() - last < 500) setGone(true); last = Date.now(); };
    if (!gone) window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [gone]);
    return () => clearTimeout(t);
  }, []);
  if (gone) return null;
  const tap = () => {
    const now = Date.now();
    if (now - last.current < 350) setGone(true);
    last.current = now;
  };
  return (
    <div className="intro fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background px-6 text-center"
      onClick={tap} onDoubleClick={() => setGone(true)} onTouchEnd={(e) => { const el = e.currentTarget, now = Date.now(); if (now - Number(el.dataset["tap"] || 0) < 400) setGone(true); el.dataset["tap"] = String(now); }} aria-hidden="true">
      <p className="intro-name font-serif text-5xl font-bold tracking-tight md:text-7xl">Sheikh Sanawar</p>
      <p className="intro-sub mt-4 text-xl text-muted-foreground md:text-2xl">GamerOwlen</p>
      <div className="mt-10 h-1 w-40 overflow-hidden rounded-full bg-muted">
        <div className="intro-line h-full w-full bg-ink" />
      </div>
    </div>
  );
}
