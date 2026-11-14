import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import track from "@/assets/velvet-love.mp3.asset.json";

type Music = {
  enabled: boolean; playing: boolean; muted: boolean; volume: number; error: boolean;
  toggle: () => void; setEnabled: (v: boolean) => void; setMuted: (v: boolean) => void; setVolume: (v: number) => void;
};
const MusicCtx = createContext<Music | null>(null);
const KEY = "ss-portfolio-music";

export function MusicProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [enabled, setEnabledState] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [error, setError] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "{}");
      if (typeof s.enabled === "boolean") setEnabledState(s.enabled);
      if (typeof s.muted === "boolean") setMuted(s.muted);
      if (typeof s.volume === "number") setVolume(Math.min(1, Math.max(0, s.volume)));
    } catch { /* Keep Defaults */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (audio.current) { audio.current.volume = volume; audio.current.muted = muted; }
    if (ready) localStorage.setItem(KEY, JSON.stringify({ enabled, muted, volume }));
  }, [volume, muted, enabled, ready]);

  const toggle = async () => {
    const a = audio.current;
    if (!a || !enabled) return;
    if (!a.paused) { a.pause(); return; }
    try { setError(false); await a.play(); } catch { setError(true); }
  };
  const setEnabled = (v: boolean) => { setEnabledState(v); if (!v) audio.current?.pause(); };

  return (
    <MusicCtx.Provider value={{ enabled, playing, muted, volume, error, toggle, setEnabled, setMuted, setVolume }}>
      <audio ref={audio} src={track.url} loop preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setError(true)} />
      {children}
    </MusicCtx.Provider>
  );
}

export function useMusic() {
  const c = useContext(MusicCtx);
  if (!c) throw new Error("MusicProvider Missing");
  return c;
}
