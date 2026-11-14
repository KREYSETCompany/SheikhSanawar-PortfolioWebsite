import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Bell, CircleUserRound, Menu, Pause, Play, Settings, X } from "lucide-react";
import { useMusic } from "@/lib/music";
import { Intro } from "./Intro";

export const ACCOUNT_URL = "https://kreyset.lovable.app";

const menuLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Me" },
  { to: "/gallery", label: "Gallery" },
  { to: "/stay-connected", label: "Stay Connected" },
  { to: "/blog", label: "Blog" },
  { to: "/community", label: "Community" },
  { to: "/help", label: "Help & Support" },
  { to: "/legal", label: "Legal Documentation" },
] as const;

const footerLinks = [
  { to: "/about", label: "About Me" },
  { to: "/gallery", label: "Gallery" },
  { to: "/stay-connected", label: "Stay Connected" },
  { to: "/blog", label: "Blog" },
  { to: "/community", label: "Community" },
  { to: "/help", label: "Help & Support" },
  { to: "/legal", label: "Legal" },
] as const;

function MusicButton() {
  const m = useMusic();
  if (!m.enabled) return null;
  return (
    <button onClick={m.toggle} aria-label={m.playing ? "Pause Background Music" : "Play Background Music"}
      className="btn-3d fixed bottom-5 right-4 z-50 grid h-12 w-12 place-items-center rounded-2xl">
      {m.playing ? <Pause className="h-5 w-5" strokeWidth={2.2} /> : <Play className="h-5 w-5" strokeWidth={2.2} />}
    </button>
  );
}

export function AccountBar() {
  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pb-8 pt-10">
      <a href={ACCOUNT_URL} target="_blank" rel="noreferrer"
        className="btn-3d flex w-full items-center justify-center gap-3 rounded-2xl px-5 py-3.5 text-xl">
        <CircleUserRound className="h-6 w-6 shrink-0" /> Manage Your Account
      </a>
      <div className="mt-6 flex items-center justify-between gap-3">
        <Link to="/settings" className="flex min-w-0 items-center gap-3 px-3 text-lg">
          <Settings className="h-5 w-5 shrink-0" /> <span className="truncate">Website Settings</span>
        </Link>
        <Link to="/notifications" className="btn-3d flex shrink-0 items-center gap-2.5 rounded-2xl px-4 py-2 text-lg">
          <Bell className="h-5 w-5" /> Notifications
        </Link>
      </div>
    </div>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    if (!menu) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [menu]);

  return (
    <div className="flex min-h-screen flex-col">
      <Intro />
      <header className="header-bar sticky top-0 z-40 bg-background">
        <div className="mx-auto flex h-[3.6rem] max-w-6xl items-center justify-between gap-4 px-[1.15rem]">
          <Link to="/" onClick={() => setMenu(false)} className="truncate font-serif text-2xl font-bold tracking-tight">Sheikh Sanawar</Link>
          <button onClick={() => setMenu(!menu)} aria-label={menu ? "Close Menu" : "Open Menu"} aria-expanded={menu}
            className="btn-3d grid h-9 w-9 shrink-0 place-items-center rounded-xl">
            {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {menu && (
        <div className="fixed inset-x-0 bottom-0 top-[calc(3.6rem+5px)] z-30 overflow-y-auto bg-background" role="dialog" aria-label="Menu">
          <nav className="mx-auto flex max-w-3xl flex-col px-[1.15rem] pt-6">
            {menuLinks.map((l, i) => (
              <Link key={l.to} to={l.to} onClick={() => setMenu(false)}
                className="rise-in flex items-baseline justify-between border-b border-border py-4 text-3xl font-semibold"
                style={{ animationDelay: `${i * 40}ms` }} activeOptions={{ exact: true }}
                activeProps={{ className: "underline underline-offset-8" }}>
                {l.label}<span className="text-sm font-normal text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
              </Link>
            ))}
          </nav>
          <div onClick={() => setMenu(false)}><AccountBar /></div>
        </div>
      )}

      <main className="flex-1">{children}</main>

      <footer className="mt-10 border-t-2 border-ink">
        <AccountBar />
        <div className="border-t-2 border-ink">
          <div className="mx-auto max-w-3xl px-[1.15rem] py-10">
            <p className="text-3xl">Sheikh Sanawar</p>
            <p className="mt-4 text-lg leading-snug">Sheikh Sanawar: Exploring The World Beyond The Imaginations With Some Endless Stories! ✨</p>
            <nav className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3 text-lg">
              {footerLinks.map((l) => <Link key={l.to} to={l.to} className="hover:underline">{l.label}</Link>)}
            </nav>
          </div>
        </div>
        <div className="border-t-2 border-ink">
          <div className="mx-auto max-w-3xl px-[1.15rem] py-6 pb-20 text-base">
            <p>© KREYSET - 2026-2026</p>
            <p className="mt-1">This Website Is A Product/Service From KREYSET</p>
          </div>
        </div>
      </footer>
      <MusicButton />
    </div>
  );
}
