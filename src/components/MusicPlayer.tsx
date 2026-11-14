import { useEffect, useRef, useState } from "react";
import { Music, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import track from "@/assets/velvet-love.mp3.asset.json";

export function MusicPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (audio.current) {
      audio.current.volume = volume;
      audio.current.muted = muted;
    }
  }, [volume, muted]);

  const toggle = async () => {
    const a = audio.current;
    if (!a) return;
    if (playing) { a.pause(); return; }
    try { setError(false); await a.play(); } catch { setError(true); }
  };
  const setOn = (on: boolean) => {
    setEnabled(on);
    if (!on) audio.current?.pause();
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <audio ref={audio} src={track.url} loop preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setError(true)} />
      {open ? (
        <div className="w-72 rounded-xl border border-border bg-card p-4 shadow-glow">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Audios By KREYSET</p>
            <button onClick={() => setOpen(false)} aria-label="Close Music Player"><X className="h-4 w-4" /></button>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggle} disabled={!enabled} aria-label={playing ? "Pause" : "Play"}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-brand-foreground disabled:opacity-40">
              {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </button>
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-semibold">Velvet Love
                <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-brand">KREYSET AI</span></p>
              <p className="text-xs text-muted-foreground">Velvet Love By KREYSET (AI)</p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <button onClick={() => setMuted(!muted)} aria-label={muted ? "Unmute" : "Mute"}>
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <input type="range" min={0} max={1} step={0.05} value={volume} aria-label="Volume"
              onChange={(e) => setVolume(Number(e.target.value))} className="w-full accent-[var(--brand)]" />
          </div>
          <label className="mt-3 flex items-center justify-between text-sm">
            Background Music
            <input type="checkbox" checked={enabled} onChange={(e) => setOn(e.target.checked)} className="accent-[var(--brand)]" />
          </label>
          {error && <p className="mt-2 text-xs text-destructive">The Music Could Not Play Right Now. Please Try Again.</p>}
          <p className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">More Musics — Coming Soon</p>
        </div>
      ) : (
        <button onClick={() => setOpen(true)} aria-label="Open Music Player"
          className={`grid h-12 w-12 place-items-center rounded-full border border-border bg-card shadow-glow ${playing ? "text-brand" : ""}`}>
          <Music className={`h-5 w-5 ${playing ? "animate-pulse" : ""}`} />
        </button>
      )}
    </div>
  );
}
