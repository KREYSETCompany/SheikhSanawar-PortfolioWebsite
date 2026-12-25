import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { Bell, BookOpen, CircleHelp, CircleUserRound, Images, Menu, Scale, Send, Settings, UserRound, Users, X } from "lucide-react";
import { useAccount } from "@/lib/account";
import { useServerFn } from "@tanstack/react-start";
import { getProfile } from "@/lib/community.functions";
import { useSettings } from "@/lib/settings";
import { galleryQuery } from "@/lib/queries";
import { Intro } from "./Intro";
import { Ventraze } from "./Ventraze";
import { SeasonalEffects } from "./SeasonalEffects";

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

const pages = [
  { to: "/about", label: "About Me", icon: UserRound },
  { to: "/gallery", label: "Gallery", icon: Images },
  { to: "/blog", label: "Blog", icon: BookOpen },
  { to: "/community", label: "Community", icon: Users },
  { to: "/help", label: "Help", icon: CircleHelp },
  { to: "/stay-connected", label: "Stay Connected", icon: Send },
  { to: "/legal", label: "Legal", icon: Scale },
] as const;

function HeaderProfile() {
  const { user } = useAccount();
  const loadProfile = useServerFn(getProfile);
  const { data } = useQuery({
    queryKey: ["account-profile", user?.id],
    queryFn: () => (user ? loadProfile({ data: { id: user.id } }) : Promise.resolve(null)),
    enabled: !!user,
  });
  if (!user || !data) return null;
  return (
    <Link to="/profile/$username" params={{ username: data.username }} aria-label="Visit Your Profile" className="block h-10 w-10 overflow-hidden rounded-full border border-glass-edge">
      {data.avatar_url
        ? <img src={data.avatar_url} alt="" className="h-full w-full object-cover" />
        : <span className="grid h-full w-full place-items-center bg-muted"><UserRound className="h-5 w-5" /></span>}
    </Link>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    document.body.style.overflow = menu && window.innerWidth < 1024 ? "hidden" : "";
    if (!menu) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menu]);
  return (
    <div className="flex min-h-screen flex-col">
      <Intro />
      <header className={`sticky top-0 z-40 bg-background ${menu ? "border-b-[5px] border-transparent" : "header-bar"}`}>
        <div className="mx-auto flex h-[3.6rem] max-w-6xl items-center justify-between gap-4 px-[1.15rem]">
          <Link to="/" onClick={() => setMenu(false)} className="truncate font-serif text-2xl font-bold tracking-tight">Sheikh Sanawar</Link>
          <div className="flex shrink-0 items-center gap-2">
            <HeaderProfile />
            <button type="button" onClick={() => setMenu(!menu)} aria-label={menu ? "Close Menu" : "Open Menu"} aria-expanded={menu} aria-controls="site-menu" className="btn-3d grid h-10 w-10 place-items-center rounded-full">
              {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>
      {menu && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" aria-hidden onClick={() => setMenu(false)} />}
      <div className="mx-auto flex w-full max-w-[90rem] flex-1">
        {menu && (
          <aside id="site-menu" className="glass-sidebar fixed bottom-3 left-3 top-[4.4rem] z-40 w-60 shrink-0 overflow-y-auto rounded-3xl bg-background p-3 lg:sticky lg:bottom-auto lg:left-auto lg:my-4 lg:ml-3 lg:h-[calc(100vh-5.6rem)]">
            <nav aria-label="Pages" className="space-y-2">
              {pages.map(({ to, label, icon: Icon }) => (
                <Link key={to} to={to} onClick={() => { if (window.innerWidth < 1024) setMenu(false); }}
                  activeProps={{ className: "bg-muted text-foreground", "aria-current": "page" }}
                  className="flex min-h-12 items-center gap-3 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                  <Icon className="h-5 w-5 shrink-0" />{label}
                </Link>
              ))}
            </nav>
          </aside>
        )}
        <div className="min-w-0 flex-1">
          <main className="min-h-full">{children}</main>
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
