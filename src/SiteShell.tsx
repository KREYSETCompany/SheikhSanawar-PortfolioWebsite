import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeftToLine,
  ArrowRightToLine,
  Bell,
  BookOpen,
  CircleHelp,
  CircleUserRound,
  House,
  Images,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useSettings } from "@/lib/settings";
import { galleryQuery } from "@/lib/queries";
import { Intro } from "./Intro";
import { Ventraze } from "./Ventraze";
import { SeasonalEffects } from "./SeasonalEffects";

const menuLinks = [{ to: "/", label: "Home" },{ to: "/about", label: "About Me" },{ to: "/gallery", label: "Gallery" },{ to: "/stay-connected", label: "Stay Connected" },{ to: "/blog", label: "Blog" },{ to: "/community", label: "Community" },{ to: "/account", label: "Manage Your Account" },{ to: "/help", label: "Help & Support" },{ to: "/legal", label: "Legal" }] as const;
const footerLinks = [{ to: "/about", label: "About Me" },{ to: "/gallery", label: "Gallery" },{ to: "/stay-connected", label: "Stay Connected" },{ to: "/blog", label: "Blog" },{ to: "/community", label: "Community" },{ to: "/help", label: "Help & Support" },{ to: "/legal", label: "Legal" }] as const;

function FooterPhotos() {
  const { data } = useQuery(galleryQuery); const s = useSettings(); const [i,setI]=useState(0); const [mounted,setMounted]=useState(false);
  useEffect(()=>setMounted(true),[]); const n=data?.length??0;
  useEffect(()=>{if(n<2||s.reduceMotion)return;const t=setInterval(()=>setI(x=>(x+1)%n),4000);return()=>clearInterval(t)},[n,s.reduceMotion]);
  if(!mounted||!data||n===0)return null;
  return <div className="mx-auto max-w-3xl px-[1.15rem] pb-24"><Link to="/gallery" aria-label="Open The Gallery" className="card-line relative block aspect-[4/5] overflow-hidden bg-muted rounded-[1.6rem]">{data.map((it,k)=><img key={it.id} src={it.image_url} alt={k===i%n?it.title:''} aria-hidden={k!==i%n} loading="lazy" className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-1000 ${k===i%n?'opacity-100':'opacity-0'}`}/>)}</Link></div>;
}

export function AccountBar() {
  return <>
    <SeasonalEffects />
    <div className="mx-auto max-w-3xl px-[1.15rem] pb-8 pt-10">
    <Link to="/account" className="btn-3d flex w-full items-center justify-center gap-3 rounded-2xl px-5 py-3.5 text-xl"><CircleUserRound className="h-6 w-6 shrink-0"/>Manage Your Account</Link>
    <div className="mt-6 flex items-center justify-between gap-3"><Link to="/settings" className="flex min-w-0 items-center gap-3 px-3 text-lg"><Settings className="h-5 w-5 shrink-0"/><span className="truncate">Website Settings</span></Link><Link to="/notifications" className="btn-3d flex shrink-0 items-center gap-2.5 rounded-2xl px-4 py-2 text-lg"><Bell className="h-5 w-5"/>Notifications</Link></div>
    </div>
  </>;
}

const sidebarItems = [
  { to: "/", label: "Home", icon: House },
  { to: "/about", label: "About Me", icon: UserRound },
  { to: "/gallery", label: "Gallery", icon: Images },
  { to: "/blog", label: "All Work", icon: BookOpen },
  { to: "/community", label: "Community", icon: Users },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/help", label: "Help", icon: CircleHelp },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const settings = useSettings();
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    if (!menu) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menu]);
  return (
    <div className="flex min-h-screen flex-col">
      <Intro />
      <header className={`sticky top-0 z-40 bg-background ${menu ? "border-b-[5px] border-transparent" : "header-bar"}`}>
        <div className="mx-auto flex h-[3.6rem] max-w-[90rem] items-center justify-between gap-4 px-[1.15rem]">
          <Link to="/" onClick={() => setMenu(false)} className="truncate font-serif text-2xl font-bold tracking-tight">Sheikh Sanawar</Link>
          <div className="flex shrink-0 items-center gap-2">
            <Link to="/blog" aria-label="Search Case Studies And Posts" className="btn-3d grid h-10 w-10 place-items-center rounded-full"><Search className="h-5 w-5" /></Link>
            <button
              type="button"
              aria-label={settings.theme === "dark" ? "Switch To Light Theme" : "Switch To Dark Theme"}
              onClick={() => settings.set({ theme: settings.theme === "dark" ? "light" : "dark" })}
              className="btn-3d grid h-10 w-10 place-items-center rounded-full"
            >
              {settings.theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              type="button"
              aria-label={sidebarExpanded ? "Collapse Sidebar" : "Expand Sidebar"}
              aria-pressed={sidebarExpanded}
              onClick={() => setSidebarExpanded((expanded) => !expanded)}
              className="btn-3d hidden h-10 w-10 place-items-center rounded-full lg:grid"
            >
              {sidebarExpanded ? <ArrowLeftToLine className="h-5 w-5" /> : <ArrowRightToLine className="h-5 w-5" />}
            </button>
            <button onClick={() => setMenu(!menu)} aria-label={menu ? "Close Menu" : "Open Menu"} aria-expanded={menu} aria-controls="site-menu" className="btn-3d grid h-10 w-10 place-items-center rounded-full">
              {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menu && (
          <nav id="site-menu" aria-label="Main Menu" className="header-bar absolute inset-x-0 top-full -mt-px bg-background">
            <div className="mx-auto grid max-w-[90rem] grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-1 px-[0.6rem] pb-5 pt-1">
              {menuLinks.map((link, index) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenu(false)}
                  className="rise-in rounded-full px-4 py-3.5 text-lg transition-colors hover:bg-muted"
                  style={{ animationDelay: `${index * 30}ms` }}
                  activeOptions={{ exact: link.to === "/" }}
                  activeProps={{ className: "bg-muted", "aria-current": "page" }}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>
      {menu && <div className="fixed inset-0 z-30" aria-hidden onClick={() => setMenu(false)} />}
      <div className="mx-auto flex w-full max-w-[90rem] flex-1">
        <aside
          aria-label="Portfolio Navigation"
          className={`glass-sidebar sticky top-[4.6rem] my-4 ml-3 hidden h-[calc(100vh-5.6rem)] shrink-0 overflow-y-auto rounded-3xl px-3 py-4 lg:block ${sidebarExpanded ? "w-56" : "w-[4.5rem]"}`}
        >
          <nav className="space-y-2">
            {sidebarItems.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: to === "/" }}
                activeProps={{ className: "bg-muted text-foreground", "aria-current": "page" }}
                title={sidebarExpanded ? undefined : label}
                aria-label={label}
                className={`flex min-h-12 items-center gap-3 rounded-2xl px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${sidebarExpanded ? "" : "justify-center"}`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {sidebarExpanded && <span className="truncate">{label}</span>}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="min-w-0 flex-1">
          <main className="site-main min-h-full">{children}</main>
          <footer className="mt-10 border-t-2 border-ink">
            <AccountBar />
            <div className="border-t-2 border-ink">
              <div className="mx-auto max-w-3xl px-[1.15rem] py-10">
                <p className="text-3xl">Sheikh Sanawar</p>
                <p className="mt-4 text-lg leading-snug">Sheikh Sanawar: Exploring The World Beyond The Imaginations With Some Endless Stories! ✨</p>
                <nav className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3 text-lg">{footerLinks.map((link) => <Link key={link.to} to={link.to} className="hover:underline">{link.label}</Link>)}</nav>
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
        </div>
      </div>
      <Ventraze />
    </div>
  );
}
