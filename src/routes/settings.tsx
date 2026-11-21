import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, type ReactNode } from "react";
import { Accessibility, Box, Check, ChevronDown, Layers, Monitor, Moon, Music, Pause, Play, RotateCcw, SkipBack, SkipForward, SlidersHorizontal, Star, Sun, Trash2, Type, Upload, Volume2, VolumeX } from "lucide-react";
import { useSettings } from "@/lib/settings";
import { useMusic } from "@/lib/music";
import { AccountAudios } from "@/components/AccountAudios";
import { FONT_IDS, FONT_LABELS, LANGUAGES, MOTION, QUALITY, TEXT_MAX, TEXT_MIN, type Motion, type Quality } from "@/lib/prefs";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Website Settings — Sheikh Sanawar" },
      { name: "description", content: "Choose Theme, Visuals, Fonts, Accessibility, And Background Music For The Sheikh Sanawar Portfolio Website." },
      { property: "og:title", content: "Website Settings — Sheikh Sanawar" },
      { property: "og:description", content: "Theme, Visuals, Fonts, Accessibility, And Music." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

const fontFamily: Record<string, string> = {
  default: "'Playfair Display', serif", seasons: "'Bodoni Moda', serif", comic: "'Comic Sans MS', 'Comic Neue', cursive",
  pixel: "'Pixelify Sans', monospace", signature: "'Dancing Script', cursive", roboto: "Roboto, sans-serif", verdana: "Verdana, sans-serif",
};

function Label({ children }: { children: ReactNode }) { return <p className="mb-3 mt-7 text-lg">{children}</p>; }
function Heading({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return <h2 className="mt-12 flex items-center gap-4 font-serif text-[2.1rem]">{icon}{children}</h2>;
}
function Choice({ on, onClick, icon, children }: { on: boolean; onClick: () => void; icon: ReactNode; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on} className={`flex items-center gap-3 rounded-2xl px-6 py-3 text-lg ${on ? "btn-solid" : "btn-3d"}`}>
      {icon}{children}
    </button>
  );
}
function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly { id: T; label: string; disabled?: boolean }[]; onChange: (v: T) => void }) {
  return (
    <div className="relative">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}
        className="field w-full appearance-none px-6 py-3 pr-12 text-lg">
        {options.map((o) => <option key={o.id} value={o.id} disabled={o.disabled}>{o.label}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2" />
    </div>
  );
}
function Toggle({ label, checked, onChange, note }: { label: string; checked: boolean; onChange: (v: boolean) => void; note?: string }) {
  return (
    <div className="py-3">
      <div className="flex items-center justify-between gap-4">
        <span className="text-lg">{label}</span>
        <button role="checkbox" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-md border-2 ${checked ? "border-ink bg-ink text-background" : "border-muted-foreground/60 bg-card"}`}>
          {checked && <Check className="h-6 w-6" strokeWidth={3.5} />}
        </button>
      </div>
      {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
    </div>
  );
}

function SettingsPage() {
  const s = useSettings();
  const m = useMusic();
  const clicks = useRef<number[]>([]);
  const onFonts = () => {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 700), now];
    if (clicks.current.length >= 3) { s.set({ capitalised: !s.capitalised }); clicks.current = []; }
  };
  const fill = ((s.textSize - TEXT_MIN) / (TEXT_MAX - TEXT_MIN)) * 100;

  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-[2.45rem] font-bold leading-[1.1] tracking-tight sm:text-6xl">Website Settings</h1>

      <Heading icon={<SlidersHorizontal className="h-8 w-8" />}>Appearance</Heading>
      <Label>Theme</Label>
      <div className="flex flex-wrap gap-4">
        <Choice on={s.theme === "light"} onClick={() => s.set({ theme: "light" })} icon={<Sun className="h-5 w-5" />}>Light</Choice>
        <Choice on={s.theme === "dark"} onClick={() => s.set({ theme: "dark" })} icon={<Moon className="h-5 w-5" />}>Dark</Choice>
        <Choice on={s.theme === "system"} onClick={() => s.set({ theme: "system" })} icon={<Monitor className="h-5 w-5" />}>System</Choice>
      </div>
      <Label>Website Visuals</Label>
      <div className="flex flex-wrap gap-4">
        <Choice on={s.visuals === "2d"} onClick={() => s.set({ visuals: "2d" })} icon={<Layers className="h-5 w-5" />}>2D</Choice>
        <Choice on={s.visuals === "3d"} onClick={() => s.set({ visuals: "3d" })} icon={<Box className="h-5 w-5" />}>3D</Choice>
      </div>
      <Label>Quality & Effects</Label>
      <Select<Quality> label="Quality & Effects" value={s.quality} options={QUALITY} onChange={(v) => s.set({ quality: v })} />
      <p className="mt-2 text-sm text-muted-foreground">2K And 4K Show Every Effect. 480P To 1080P Remove Blur Effects. 142P To 360P Also Remove Shadows And Animations To Save Battery. Photos Always Load In Their Original Quality.</p>
      <Label>Slideshow Motion</Label>
      <Select<Motion> label="Slideshow Motion" value={s.motion} options={MOTION} onChange={(v) => s.set({ motion: v })} />

      <hr className="mt-14 border-t-2 border-ink" />
      <h2 className="mt-12 font-serif text-[2.1rem]">Fonts & Language</h2>
      <div className="mt-6 flex items-center gap-4">
        <Type className="h-9 w-9" strokeWidth={2.2} />
        <p onClick={onFonts} className="cursor-default select-none text-lg">Fonts</p>
      </div>
      <div className="mt-5 flex flex-wrap gap-x-3 gap-y-4">
        {FONT_IDS.map((f) => (
          <button key={f} onClick={() => s.set({ font: f })} aria-pressed={s.font === f} style={{ fontFamily: fontFamily[f] }}
            className={`btn-3d rounded-full px-6 py-2 text-lg ${s.font === f ? "bg-muted" : ""}`}>{FONT_LABELS[f]}</button>
        ))}
      </div>
      <Label>Preferred Language</Label>
      <Select label="Preferred Language" value="en" onChange={() => s.set({ language: "en" })} options={LANGUAGES.map((l) => ({ id: l.id, label: l.id === "en" ? l.label : `${l.label} — Coming Soon`, disabled: l.id !== "en" }))} />
      <p className="mt-3 text-base">Full Website Translations Need Reviewed Language Content. Legal Documents Remain In English.</p>

      <hr className="mt-14 border-t-2 border-ink" />
      <Heading icon={<Accessibility className="h-8 w-8" />}>Accessibility</Heading>
      <Label>Text Size · {s.textSize}%</Label>
      <input type="range" min={TEXT_MIN} max={TEXT_MAX} step={5} value={s.textSize} aria-label="Text Size"
        onChange={(e) => s.set({ textSize: Number(e.target.value) })}
        className="range-ink w-full" style={{ ["--fill" as string]: `${fill}%` }} />
      <div className="mt-5">
        <Toggle label="Reduce Motion" checked={s.reduceMotion} onChange={(v) => s.set({ reduceMotion: v })} />
        <Toggle label="High Contrast" checked={s.highContrast} onChange={(v) => s.set({ highContrast: v })} />
        <Toggle label="Custom Cursor" checked={s.customCursor} onChange={(v) => s.set({ customCursor: v })} note="Shows A Star Cursor On Devices With A Mouse." />
        <Toggle label="Optional Cookies" checked={s.optionalCookies} onChange={(v) => s.set({ optionalCookies: v })} note="Saves Your Choice Only. This Website Uses No Optional Cookies Right Now." />
      </div>

      <hr className="mt-10 border-t-2 border-ink" />
      <Heading icon={<Music className="h-8 w-8" />}>Background Music</Heading>
      <Toggle label="Background Music" checked={m.enabled} onChange={m.setEnabled} />
      <MusicLibrary />


      <hr className="mt-10 border-t-2 border-ink" />
      <button onClick={() => { s.reset(); m.setEnabled(true); m.setMuted(false); m.setVolume(0.5); }}
        className="btn-3d mt-12 inline-flex items-center gap-4 rounded-2xl px-6 py-3 text-xl">
        <RotateCcw className="h-6 w-6" /> Reset To Default
      </button>
      <p className="mt-6 text-sm text-muted-foreground">Settings Are Saved On This Device Only And Do Not Sync To Other Devices.</p>
    </div>
  );
}

function TrackRow({ id }: { id: string }) {
  const m = useMusic();
  const t = m.tracks.find((x) => x.id === id);
  if (!t) return null;
  const on = m.current.id === t.id && m.playing;
  return (
    <div className="card-line flex items-center gap-4 rounded-2xl p-4">
      <button onClick={() => m.play(t.id)} disabled={!m.enabled} aria-label={on ? `Pause ${t.name}` : `Play ${t.name}`}
        className="btn-solid grid h-12 w-12 shrink-0 place-items-center rounded-2xl disabled:opacity-40">
        {on ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}</button>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-lg"><span className="truncate">{t.name}</span>
          {t.label && <span className="rounded-md border-[1.5px] border-ink px-2 py-0.5 text-xs">{t.label}</span>}</p>
        <p className="truncate text-sm text-muted-foreground">{t.description}{t.size ? ` · ${(t.size / 1048576).toFixed(1)} MB` : ""}</p>
      </div>
      <button onClick={() => m.setDefault(t.id)} aria-label={`Make ${t.name} The Default Track`} aria-pressed={m.defaultId === t.id}
        title="Default Track" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl">
        <Star className={`h-5 w-5 ${m.defaultId === t.id ? "fill-current" : ""}`} /></button>
      {t.local && <button onClick={() => { if (window.confirm(`Remove ${t.name} From This Device?`)) void m.removeLocal(t.id); }}
        aria-label={`Remove ${t.name}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-destructive"><Trash2 className="h-5 w-5" /></button>}
    </div>
  );
}

function MusicLibrary() {
  const m = useMusic();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true); setMsg(null);
    const err = await m.addLocal(f);
    setBusy(false);
    setMsg(err ? { ok: false, text: err } : { ok: true, text: `${f.name} Was Added To This Device.` });
    if (file.current) file.current.value = "";
  };
  const local = m.tracks.filter((t) => t.local);
  return (
    <>
      <p className="mb-3 mt-6 text-sm tracking-[0.08em]">Now Playing · {m.current.name}</p>
      <div className="flex items-center gap-3">
        <button onClick={m.prev} disabled={!m.enabled || m.tracks.length < 2} aria-label="Previous Track" className="btn-3d grid h-11 w-11 place-items-center rounded-xl disabled:opacity-40"><SkipBack className="h-5 w-5" /></button>
        <button onClick={m.toggle} disabled={!m.enabled} aria-label={m.playing ? "Pause" : "Play"} className="btn-solid grid h-12 w-12 place-items-center rounded-2xl disabled:opacity-40">
          {m.playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}</button>
        <button onClick={m.next} disabled={!m.enabled || m.tracks.length < 2} aria-label="Next Track" className="btn-3d grid h-11 w-11 place-items-center rounded-xl disabled:opacity-40"><SkipForward className="h-5 w-5" /></button>
      </div>

      <p className="mb-3 mt-8 text-sm tracking-[0.08em]">Audios By KREYSET</p>
      <TrackRow id="velvet-love" />
      <p className="mt-4 text-base text-muted-foreground">More Musics — Coming Soon</p>

      <p className="mb-3 mt-8 text-sm tracking-[0.08em]">Your Music · This Device Only</p>
      <div className="space-y-3">{local.map((t) => <TrackRow key={t.id} id={t.id} />)}</div>
      {local.length === 0 && <p className="text-base text-muted-foreground">No Uploaded Music Yet.</p>}
      <input ref={file} type="file" accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg" className="hidden" onChange={(e) => void onFile(e.target.files?.[0])} />
      <button onClick={() => file.current?.click()} disabled={busy} className="btn-3d mt-4 inline-flex items-center gap-3 rounded-2xl px-5 py-3 text-lg disabled:opacity-50">
        <Upload className="h-5 w-5" /> {busy ? "Adding..." : "Upload Music"}</button>
      {msg && <p role="status" className={`mt-3 text-sm ${msg.ok ? "text-success" : "text-destructive"}`}>{msg.text}</p>}
      <p className="mt-3 text-sm text-muted-foreground">MP3, WAV, Or OGG Up To 20 MB. Uploaded Music Stays Private In This Browser — It Is Not Sent To Any Server And Does Not Sync To Other Devices.</p>
      <p className="mb-1 mt-8 text-sm tracking-[0.08em]">Your Audios · Saved In Account</p>
      <AccountAudios />
    </>
  );
}
