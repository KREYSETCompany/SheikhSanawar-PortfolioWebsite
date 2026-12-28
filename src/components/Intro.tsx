import { useEffect, useRef, useState } from "react";
import { getGallery } from "@/lib/portfolio.functions";

const ORDER = ["childhood in red", "memory 17", "everyday", "navy shirt", "black shirt", "red jacket", "black and white", "signature look", "white polo"];

/** Film Reel, Then A Glass Title Card. First Visit Only. Double Tap, Double Click Or Double Space Skips. */
export function Intro() {
  const [show, setShow] = useState(false);
  const [card, setCard] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const last = useRef(0);
  const skip = () => setShow(false);
  const tap = () => { if (Date.now() - last.current < 400) skip(); last.current = Date.now(); };

  useEffect(() => {
    try {
      if (localStorage.getItem("ss-intro-seen")) return;
      localStorage.setItem("ss-intro-seen", "1");
    } catch { /* Storage Is Blocked */ }
    setShow(true);
    getGallery().then((items) => setPhotos(ORDER.flatMap((t) => items.find((i) => i.title.trim().toLowerCase() === t)?.image_url ?? []))).catch(() => setCard(true));
  }, []);

  useEffect(() => {
    if (!show) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = setTimeout(() => setCard(true), still ? 0 : 6000);
    const b = setTimeout(skip, still ? 3000 : 10500);
    let pressed = 0;
    const key = (e: KeyboardEvent) => { if (e.code !== "Space") return; e.preventDefault(); if (Date.now() - pressed < 500) skip(); pressed = Date.now(); };
    window.addEventListener("keydown", key);
    return () => { clearTimeout(a); clearTimeout(b); window.removeEventListener("keydown", key); };
  }, [show]);

  if (!show) return null;
  return (
    <div onClick={tap} className="fixed inset-0 z-[110] flex touch-manipulation select-none items-center justify-center overflow-hidden bg-background text-center">
      {!card ? (
        <div className="w-full -rotate-3 bg-black py-3">
          <div className="reel-holes" />
          {photos.length > 0 && (
            <div className="reel flex w-max gap-3 py-3">
              {photos.map((src) => <img key={src} src={src} alt="" className="h-[48vh] w-[64vw] max-w-sm rounded-lg object-cover" />)}
            </div>
          )}
          <div className="reel-holes" />
        </div>
      ) : (
        <>
          <div className="absolute inset-0 bg-[linear-gradient(135deg,#8ec5fc55,#e0c3fc66,#ffd1dc55)]" />
          <div className="relative mx-5 max-w-2xl rounded-3xl border border-white/40 bg-white/25 p-8 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-700">
            <h1 className="font-serif text-4xl font-bold md:text-6xl">Sheikh Sanawar - Portfolio Website</h1>
            <p className="mt-5 text-lg md:text-2xl">Exploring The World Beyond Imagination With Endless Stories.&nbsp;&nbsp;✨</p>
          </div>
        </>
      )}
    </div>
  );
}
