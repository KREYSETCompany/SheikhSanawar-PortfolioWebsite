import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { Bell, CircleUserRound, Menu, Pause, Play, Settings, X } from "lucide-react";
import { useMusic } from "@/lib/music";
import { useSettings } from "@/lib/settings";
import { galleryQuery } from "@/lib/queries";
import { Intro } from "./Intro";
import { Ventraze } from "./Ventraze";

export const ACCOUNT_URL = "https://kreyset.lovable.app";

const menuLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Me" },
  { to: "/gallery", label: "Gallery" },
  { to: "/stay-connected", label: "Stay Connected" },
  { to: "/blog", label: "Blog" },
  { to: "/community", label: "Community" },
  { to: "/help", label: "Help & Support" },
  { to: "/legal", label: "Legal" },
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
      className="btn-3d fixed bottom-[5.4rem] right-4 z-50 grid h-12 w-12 place-items-center rounded-2xl">
      {m.playing ? <Pause className="h-5 w-5" strokeWidth={2.2} /> : <Play className="h-5 w-5" strokeWidth={2.2} />}
    </button>
  );
}

/** Rotating Photo Strip At The Very Bottom Of Every Page, Like The Reference. */
function FooterPhotos() {
  const { data } = useQuery(galleryQuery);
  const s = useSettings();
  const [i, setI] = useState(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const n = data?.length ?? 0;
  useEffect(() => {
    if (n < 2 || s.reduceMotion) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), 4000);
    return () => clearInterval(t);
  }, [n, s.reduceMotion]);
  if (!mounted || !data || n === 0) return null;
  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pb-24">
    <Link to="/gallery" aria-label="Open The Gallery" className="card-line relative block aspect-[4/5] overflow-hidden bg-muted rounded-[1.6rem]">
      {data.map((it, k) => (
        <img key={it.id} src={it.image_url} alt={k === i % n ? it.title : ""} aria-hidden={k !== i % n} loading="lazy"
          className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-1000 ${k === i % n ? "opacity-100" : "opacity-0"}`} />
      ))}
    </Link>
    </div>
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
      <header className={`sticky top-0 z-40 bg-background ${menu ? "border-b-[5px] border-transparent" : "header-bar"}`}>
        <div className="mx-auto flex h-[3.6rem] max-w-6xl items-center justify-between gap-4 px-[1.15rem]">
          <Link to="/" onClick={() => setMenu(false)} className="truncate font-serif text-2xl font-bold tracking-tight">Sheikh Sanawar</Link>
          <button onClick={() => setMenu(!menu)} aria-label={menu ? "Close Menu" : "Open Menu"} aria-expanded={menu} aria-controls="site-menu"
            className="btn-3d grid h-9 w-9 shrink-0 place-items-center rounded-full">
            {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menu && (
          <nav id="site-menu" aria-label="Main Menu" className="header-bar absolute inset-x-0 top-full -mt-px bg-background">
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-3 gap-y-1 px-[0.6rem] pb-5 pt-1">
              {menuLinks.map((l, i) => (
                <Link key={l.to} to={l.to} onClick={() => setMenu(false)}
                  className="rise-in rounded-full px-4 py-3.5 text-lg transition-colors hover:bg-muted"
                  style={{ animationDelay: `${i * 30}ms` }} activeOptions={{ exact: l.to === "/" }}
                  activeProps={{ className: "bg-muted", "aria-current": "page" }}>
                  {l.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>
      {menu && <div className="fixed inset-0 z-30" aria-hidden onClick={() => setMenu(false)} />}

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
          <div className="mx-auto max-w-3xl px-[1.15rem] py-6 pb-10 text-base">
            <p>© KREYSET - 2026-2026</p>
            <p className="mt-1">This Website Is A Product/Service From KREYSET</p>
          </div>
          <FooterPhotos />
        </div>
      </footer>
      <MusicButton />
      <Ventraze />
    </div>
  );
}
