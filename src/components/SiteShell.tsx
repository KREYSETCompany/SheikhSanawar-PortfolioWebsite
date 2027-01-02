import { useVersion, LATEST } from "@/lib/versions";
import { Translator } from "@/components/LanguagePicker";
import { Extras } from "@/components/Extras";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Bell, BookOpen, CircleHelp, CircleUserRound, Flame, Home, Images, Menu, MessageCircleQuestion, Scale, Search, Send, Settings, UserRound, Users, X } from "lucide-react";
import { useAccount } from "@/lib/account";
import { useAccountRealtime } from "@/lib/live";
import { useServerFn } from "@tanstack/react-start";
import { ensureSiteUpdate, getProfile } from "@/lib/community.functions";
import { Intro } from "./Intro";
import { DeveloperTheme } from "./DeveloperTheme";
import { Ventraze } from "./Ventraze";

const footerLinks = [{ to: "/about", label: "About Me" },{ to: "/gallery", label: "Gallery" },{ to: "/stay-connected", label: "Stay Connected" },{ to: "/blog", label: "Blog" },{ to: "/questions", label: "Questions And Answers" },{ to: "/community", label: "Community" },{ to: "/help", label: "Help & Support" },{ to: "/legal", label: "Legal" }] as const;

export function AccountBar() {
  return <>
    <div className="mx-auto max-w-3xl px-[1.15rem] pb-8 pt-10">
    <Link to="/account" className="btn-3d flex w-full items-center justify-center gap-3 rounded-2xl px-5 py-3.5 text-xl"><CircleUserRound className="h-6 w-6 shrink-0"/>Manage Your Account</Link>
    <div className="mt-6 flex items-center justify-between gap-3"><Link to="/settings" className="flex min-w-0 items-center gap-3 px-3 text-lg"><Settings className="h-5 w-5 shrink-0"/><span className="truncate">Website Settings</span></Link><Link to="/notifications" className="btn-3d flex shrink-0 items-center gap-2.5 rounded-2xl px-4 py-2 text-lg"><Bell className="h-5 w-5"/>Notifications</Link></div>
    </div>
  </>;
}

const pages = [
  { to: "/", label: "Home", icon: Home },
  { to: "/about", label: "About Me", icon: UserRound },
  { to: "/gallery", label: "Gallery", icon: Images },
  { to: "/blog", label: "Blog", icon: BookOpen },
  { to: "/questions", label: "Q&A", icon: MessageCircleQuestion },
  { to: "/community", label: "Community", icon: Users },
  { to: "/stay-connected", label: "Stay Connected", icon: Send },
  { to: "/hotboard", label: "Hotboard", icon: Flame },
  { to: "/search", label: "Search", icon: Search },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/account", label: "Account", icon: CircleUserRound },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/help", label: "Help", icon: CircleHelp },
  { to: "/legal", label: "Legal", icon: Scale },
] as const;

function HeaderProfile() {
  const { user } = useAccount();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const loadProfile = useServerFn(getProfile);
  const { data } = useQuery({
    queryKey: ["account-profile", user?.id],
    queryFn: () => (user ? loadProfile({ data: { id: user.id } }) : Promise.resolve(null)),
    enabled: !!user,
  });
  useEffect(() => setAvatarFailed(false), [data?.avatar_url, user?.id]);
  if (!user) return null;
  return (
    <Link to={data?.username ? "/profile/$username" : "/account"} params={data?.username ? { username: data.username } : {}} aria-label="Visit Your Profile" className="inline-flex h-10 items-center gap-2 rounded-full border border-glass-edge px-2">
      {data?.avatar_url && !avatarFailed
        ? <img src={data.avatar_url} alt="" onError={() => setAvatarFailed(true)} className="h-7 w-7 rounded-full object-cover" />
        : <span className="grid h-7 w-7 place-items-center rounded-full bg-muted"><UserRound className="h-4 w-4" /></span>}
    </Link>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const [liveToast, setLiveToast] = useState<{title:string;message:string}|null>(null);
  const [authTransition, setAuthTransition] = useState<"welcome" | "created" | null>(null);
  const version = useVersion();
  const { user } = useAccount();
  useAccountRealtime(user?.id);
  const publishRelease = useServerFn(ensureSiteUpdate);
  useEffect(() => {
    let timer = 0;
    const onAuthTransition = (event: Event) => {
      const detail = (event as CustomEvent<{ kind?: string }>).detail;
      setAuthTransition(detail?.kind === "account-created" ? "created" : "welcome");
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setAuthTransition(null), 1900);
    };
    window.addEventListener("account-auth-transition", onAuthTransition);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("account-auth-transition", onAuthTransition);
    };
  }, []);

  useEffect(() => {
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<{title?:string;message?:string}>).detail;
      setLiveToast({ title: detail?.title || "New Notification", message: detail?.message || "You Have A New Update." });
      window.setTimeout(() => setLiveToast(null), 5200);
    };
    window.addEventListener("account-live-toast", onToast);
    return () => window.removeEventListener("account-live-toast", onToast);
  }, []);

  
  useEffect(() => {
    if (user?.id === "a30f2156-5ded-4d60-8604-b2a24f48d57d") {
      void publishRelease({ data: { version: LATEST, title: `Version ${LATEST} Is Live`, message: "The Website Has A New Version With Updated Features And Improvements." } }).catch(() => {});
    }
  }, [user?.id, publishRelease]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    if (!menu) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menu]);
  return (
    <div className="flex min-h-screen flex-col">
      <DeveloperTheme />
      <Intro />
      <header className={`sticky top-0 z-[100] bg-background ${menu ? "border-b border-transparent" : "header-bar"}`}>
        <div className="relative flex h-16 w-full flex-nowrap items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" onClick={() => setMenu(false)} className="min-w-0 truncate font-sans text-xl font-semibold leading-none tracking-tight sm:text-2xl">Sheikh Sanawar</Link>
          <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-2.5">
            <HeaderProfile />
            <Link to="/search" search={{ query: "" }} aria-label="Search" title="Search" className="btn-3d grid h-10 w-10 place-items-center rounded-full"><Search className="h-5 w-5" /></Link>
            <Link to="/hotboard" aria-label="Hotboard" title="Hotboard" className="btn-3d grid h-10 w-10 place-items-center rounded-full"><Flame className="hotboard-fire h-5 w-5" /></Link>
            <button type="button" onClick={() => setMenu(!menu)} aria-label={menu ? "Close Menu" : "Open Menu"} aria-expanded={menu} aria-controls="site-menu" className="btn-3d relative z-[70] grid h-10 w-10 shrink-0 place-items-center rounded-full">{menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </div>
        </div>
      </header>
      {menu && createPortal(
        <nav id="site-menu" aria-label="Main" onClick={() => setMenu(false)} className="fixed inset-0 z-[110] flex min-h-[100dvh] items-center justify-center overflow-y-auto bg-black/80 px-3 py-8 pt-20 backdrop-blur-xl sm:px-6">
          <button type="button" aria-label="Close Page Menu" onClick={() => setMenu(false)} className="absolute right-4 top-4 z-[2] grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-card text-foreground shadow-xl"><X className="h-5 w-5" /></button>
          <div onClick={(event) => event.stopPropagation()} className="mx-auto my-auto grid w-full max-w-5xl grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
            {pages.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} onClick={() => setMenu(false)} activeProps={{ className: "border-foreground bg-muted", "aria-current": "page" }} className="card-line flex min-h-28 flex-col items-center justify-center gap-2.5 rounded-2xl bg-card/95 px-2 py-4 text-center transition hover:-translate-y-0.5 hover:bg-muted sm:min-h-32 sm:rounded-3xl">
                <Icon className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" aria-hidden="true" />
                <span className="text-sm font-semibold leading-tight sm:text-base">{label}</span>
              </Link>
            ))}
          </div>
        </nav>,
        document.body,
      )}
      {authTransition && createPortal(
        <div role="status" aria-live="polite" className="fixed inset-0 z-[120] grid place-items-center bg-background/85 px-5 text-center backdrop-blur-xl animate-in fade-in duration-300 motion-reduce:animate-none">
          <div className="auth-scene card-ink w-full max-w-md rounded-[2rem] p-8 shadow-2xl animate-in zoom-in-95 duration-500 motion-reduce:animate-none">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-border bg-card">
              <UserRound className="h-8 w-8" aria-hidden="true" />
            </div>
            <p className="mt-5 font-serif text-3xl font-bold">{authTransition === "created" ? "Account Created" : "Welcome Back"}</p>
            <p className="mt-2 text-sm text-muted-foreground">{authTransition === "created" ? "Your New Account Is Ready." : "Your Account Is Ready."}</p>
            <div className="mx-auto mt-6 h-1 w-24 overflow-hidden rounded-full bg-muted"><div className="h-full w-full origin-left animate-[auth-progress_1.7s_ease-out_forwards] bg-foreground motion-reduce:animate-none" /></div>
          </div>
        </div>,
        document.body,
      )}

      {version.isLatest && <><Extras /><Translator /></>}

      <div className="mx-auto flex w-full max-w-[90rem] flex-1">
        <div className="min-w-0 flex-1">
          <main className="pb-4">{children}</main>
          <footer className="mt-6 border-t-2 border-ink">
            <AccountBar />
            <div className="border-t-2 border-ink">
              <div className="mx-auto max-w-3xl px-[1.15rem] py-10">
                <p className="text-3xl">Sheikh Sanawar</p>
                <p className="mt-4 text-lg leading-snug">Sheikh Sanawar: Exploring The World Beyond The Imaginations With Some Endless Stories! ✨</p>
                <nav className="mt-10 grid grid-cols-2 gap-x-6 gap-y-3 text-lg">{footerLinks.map((link) => <Link key={link.to} to={link.to} className="hover:underline">{link.label}</Link>)}</nav>
              </div>
            </div>
            <div className="border-t-2 border-ink">
              <div className="mx-auto max-w-3xl px-[1.15rem] py-6 text-base">
                <p>© KREYSET - 2027</p>
                <p className="mt-1">This Website Is A Product/Service From KREYSET</p>
              </div>
            </div>
          </footer>
        </div>

      </div>
      {liveToast && <div role="status" aria-live="polite" className="fixed right-4 top-20 z-[130] w-[min(24rem,calc(100vw-2rem))] animate-in slide-in-from-right-4 rounded-[1.5rem] border border-glass-edge bg-card/85 p-4 shadow-2xl backdrop-blur-2xl"><div className="flex items-start gap-3"><Bell className="mt-0.5 h-5 w-5 shrink-0"/><div className="min-w-0 flex-1"><p className="font-semibold">{liveToast.title}</p><p className="mt-1 text-sm text-muted-foreground">{liveToast.message}</p><Link to="/notifications" onClick={() => setLiveToast(null)} className="mt-3 inline-block text-sm font-semibold underline underline-offset-4">View Notifications</Link></div><button type="button" aria-label="Dismiss Notification" onClick={() => setLiveToast(null)} className="rounded-full p-1 hover:bg-muted"><X className="h-4 w-4"/></button></div></div>}
      <Ventraze />
    </div>
  );
}
