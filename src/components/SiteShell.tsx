import { Link } from "@tanstack/react-router";
import { useRef, useState, type ReactNode } from "react";
import { Menu, Settings, X } from "lucide-react";
import { Wordmark } from "./Wordmark";
import { MusicPlayer } from "./MusicPlayer";
import { useSettings, type FontChoice } from "@/lib/settings";

const ACCOUNT_URL = "https://kreyset.lovable.app";
const links = [
  { to: "/about", label: "About Me" },
  { to: "/gallery", label: "Gallery" },
  { to: "/stay-connected", label: "Stay Connected" },
  { to: "/legal", label: "Legal Documentation" },
] as const;

function SettingsPanel({ onClose }: { onClose: () => void }) {
  const s = useSettings();
  const clicks = useRef<number[]>([]);
  const onFontsClick = () => {
    const now = Date.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 600), now];
    if (clicks.current.length >= 3) { s.setCapitalised(!s.capitalised); clicks.current = []; }
  };
  const fonts: { id: FontChoice; label: string }[] = [
    { id: "pixel", label: "Pixel" }, { id: "modern", label: "Modern" }, { id: "classic", label: "Classic" },
  ];
  return (
    <div className="absolute right-4 top-16 z-50 w-64 rounded-xl border border-border bg-card p-4 shadow-glow">
      <div className="mb-3 flex justify-between"><p className="font-semibold">Website Settings</p>
        <button onClick={onClose} aria-label="Close Settings"><X className="h-4 w-4" /></button></div>
      <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Theme</p>
      <div className="mb-4 grid grid-cols-2 gap-2">
        {(["dark", "light"] as const).map((t) => (
          <button key={t} onClick={() => s.setTheme(t)}
            className={`rounded-md border px-3 py-2 text-sm ${s.theme === t ? "border-brand text-brand" : "border-border"}`}>
            {t === "dark" ? "Dark" : "Light"}</button>
        ))}
      </div>
      <p onClick={onFontsClick} className="mb-2 cursor-default select-none text-xs uppercase tracking-widest text-muted-foreground">Fonts</p>
      <div className="grid grid-cols-3 gap-2">
        {fonts.map((f) => (
          <button key={f.id} onClick={() => s.setFont(f.id)}
            className={`rounded-md border px-2 py-2 text-xs ${s.font === f.id ? "border-brand text-brand" : "border-border"}`}>{f.label}</button>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">Settings Are Saved On This Device Only.</p>
    </div>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const [settings, setSettings] = useState(false);
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
        <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/" className="text-base" onClick={() => setMenu(false)}><Wordmark /></Link>
          <nav className="hidden items-center gap-6 text-sm md:flex">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="text-muted-foreground hover:text-foreground" activeProps={{ className: "text-foreground" }}>{l.label}</Link>
            ))}
            <a href={ACCOUNT_URL} target="_blank" rel="noreferrer" className="rounded-md bg-brand px-3 py-1.5 text-brand-foreground">Manage Your Account</a>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setSettings(!settings)} aria-label="Website Settings" className="p-2"><Settings className="h-5 w-5" /></button>
            <button onClick={() => setMenu(!menu)} aria-label="Menu" className="p-2 md:hidden">{menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </div>
          {settings && <SettingsPanel onClose={() => setSettings(false)} />}
        </div>
        {menu && (
          <nav className="flex flex-col gap-1 border-t border-border px-4 py-3 md:hidden">
            {links.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setMenu(false)} className="py-2 text-muted-foreground" activeProps={{ className: "text-foreground" }}>{l.label}</Link>
            ))}
            <a href={ACCOUNT_URL} target="_blank" rel="noreferrer" className="py-2 text-brand">Manage Your Account</a>
          </nav>
        )}
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        <p>© 2026 Sheikh Sanawar</p>
        <p className="mt-1">A Product By <a href="https://kreyset.lovable.app" target="_blank" rel="noreferrer" className="text-foreground">KREYSET</a></p>
      </footer>
      <MusicPlayer />
    </div>
  );
}
