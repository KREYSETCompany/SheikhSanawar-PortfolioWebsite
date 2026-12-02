import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useSettings } from "@/lib/settings";

export function HeroSlides({ photos }: { photos: { id: string; url: string; title: string }[] }) {
  const s = useSettings();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = photos.length;
  const run = !paused && !s.reduceMotion && n > 1;
  useEffect(() => {
    if (!run) return;
    const t = setTimeout(() => setI((v) => (v + 1) % n), 5000);
    return () => clearTimeout(t);
  }, [run, i, n]);
  return (
    <>
      {photos.map((p, k) => (
        <img key={p.id} src={p.url} alt={k === i ? p.title : ""} aria-hidden={k !== i}
          loading={k === 0 ? "eager" : "lazy"} fetchPriority={k === 0 ? "high" : "auto"}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${k === i ? "opacity-100" : "opacity-0"}`} />
      ))}
      {n > 1 && (
        <button onClick={() => setPaused(!paused)} aria-label={run ? "Pause Photos" : "Play Photos"}
          className="btn-3d absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-2xl">
          {run ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
      )}
    </>
  );
}
