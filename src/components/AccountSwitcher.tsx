import { loginWithId, loginWithPin } from "@/lib/login.functions";
import { FcGoogle } from "react-icons/fc";
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeftRight, Check, Fingerprint, KeyRound, ScanFace, ShieldCheck, UserRound, X } from "lucide-react";
import { getProfile } from "@/lib/community.functions";
import { supabase, activeAccount, setActiveAccount, savedSession, dropSavedSession } from "@/integrations/supabase/client";
import { useAccount } from "@/lib/account";
import { Button } from "@/components/ui/button";

type Saved = { id: string; email: string };
const KEY = "ss-saved-accounts";
export const readAccounts = (): Saved[] => {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Saved[]; } catch { return []; }
};
const write = (list: Saved[]) => {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* Storage Blocked */ }
};
export const forgetAccount = (id: string) => { dropSavedSession(id); write(readAccounts().filter((a) => a.id !== id)); };

export function AccountSwitcher() {
  const { user } = useAccount();
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<Saved[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginPin, setLoginPin] = useState("");
  const [loginMethod, setLoginMethod] = useState<"password" | "pin" | "passkey">("password");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const loadProfile = useServerFn(getProfile);
  const [people, setPeople] = useState<Record<string, { name: string; avatar_url?: string | null }>>({});

  useEffect(() => {
    if (!open) return;
    for (const a of list) {
      void loadProfile({ data: { id: a.id } })
        .then((p) => { if (p) setPeople((all) => ({ ...all, [a.id]: { name: p.name || p.username, avatar_url: p.avatar_url ?? null } })); })
        .catch(() => {});
    }
  }, [open, list, loadProfile]);

  useEffect(() => {
    let cancelled = false;
    void supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled) return;
      if (session) {
        const next = [...readAccounts().filter((a) => a.id !== session.user.id), { id: session.user.id, email: session.user.email ?? "Account" }];
        write(next);
      }
      setList(readAccounts());
    });
    const syncSaved = () => setList(readAccounts());
    window.addEventListener("storage", syncSaved);
    return () => { cancelled = true; window.removeEventListener("storage", syncSaved); };
  }, [user, open]);

  async function signInto(a: Saved) {
    if (a.id === user?.id) {
      setOpen(false);
      return;
    }
    try {
      const raw = savedSession(a.id);
      if (raw) {
        const saved = JSON.parse(raw) as { access_token?: string; refresh_token?: string };
        if (saved.access_token && saved.refresh_token) {
          setBusy(true);
          const previous = activeAccount() ?? "";
          setActiveAccount(a.id); // A Failed Restore Must Only Drop This Account, Never The Current One.
          const { error } = await supabase.auth.setSession({
            access_token: saved.access_token,
            refresh_token: saved.refresh_token,
          });
          if (error) { setActiveAccount(previous); throw error; }
          window.location.assign("/account");
          return;
        }
      }
    } catch (error) {
      setMsg(error instanceof Error ? error.message : "The Saved Session Could Not Be Restored.");
      return;
    } finally {
      setBusy(false);
    }
    setEmail(a.email);
    setPassword("");
    setMsg("This Saved Login Has Ended. Sign In Again To Restore It.");
  }

  async function submitLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      if (loginMethod === "password") {
        const tokens = await loginWithId({ data: { id: email, password } });
        const { error } = await supabase.auth.setSession(tokens);
        if (error) throw error;
      } else if (loginMethod === "pin") {
        const result = await loginWithPin({ data: { id: email, pin: loginPin } });
        const { error } = await supabase.auth.verifyOtp({ token_hash: result.tokenHash, type: "magiclink" });
        if (error) throw error;
      } else {
        if (!window.isSecureContext || !("PublicKeyCredential" in window)) throw new Error("Passkeys Require A Supported Browser And A Secure HTTPS Connection.");
        const { error } = await supabase.auth.signInWithPasskey();
        if (error) throw error;
      }
      setPassword("");
      setLoginPin("");
      setOpen(false);
    } catch (error) {
      setMsg(error instanceof Error ? error.message : "Unable To Sign In. Check Your Details And Try Again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="outline" size="icon" className="rounded-full" aria-label="Switch Account" title="Switch Account" onClick={() => { setMsg(""); setOpen(true); }}>
        <ArrowLeftRight />
      </Button>
      {open && createPortal((
        <div className="fixed inset-0 z-[9999] flex min-h-[100dvh] flex-col overflow-y-auto bg-background/95 text-foreground backdrop-blur-2xl animate-in fade-in duration-200 motion-reduce:animate-none" role="dialog" aria-modal="true" aria-label="Account Switcher">
          <header className="flex items-center justify-between border-b border-glass-edge px-5 py-4 sm:px-8">
            <div>
              <p className="text-lg font-semibold">Account Switcher</p>
              <p className="text-xs text-muted-foreground">Manage Your Saved Accounts.</p>
            </div>
            <Button type="button" variant="outline" size="icon" className="rounded-full" aria-label="Close Account Switcher" onClick={() => setOpen(false)}><X /></Button>
          </header>
          <main className="mx-auto grid w-full max-w-5xl flex-1 content-center gap-8 px-5 py-8 animate-in zoom-in-95 duration-300 motion-reduce:animate-none sm:px-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
            <section className="space-y-4">
              <div>
                <p className="text-2xl font-semibold">Your Accounts</p>
                <p className="mt-1 text-sm text-muted-foreground">Choose A Saved Account To Switch.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {list.map((a) => (
                  <button key={a.id} type="button" onClick={() => void signInto(a)} className="flex min-w-0 items-center gap-3 rounded-2xl border border-glass-edge bg-card/60 p-4 text-left transition hover:bg-muted/70">
                    {people[a.id]?.avatar_url ? <img src={people[a.id]?.avatar_url ?? ""} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" /> : <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-muted"><UserRound className="h-5 w-5" /></span>}
                    <span className="min-w-0 flex-1"><span className="block truncate font-medium">{people[a.id]?.name ?? a.email}</span><span className="block truncate text-sm text-muted-foreground">{a.email}</span></span>
                    {a.id === user?.id && <Check className="h-5 w-5 shrink-0 text-primary" />}
                  </button>
                ))}
                {list.length === 0 && <div className="rounded-2xl border border-dashed border-glass-edge p-6 text-sm text-muted-foreground">No Saved Accounts Yet.</div>}
              </div>
            </section>
            <section className="space-y-5 rounded-3xl border border-glass-edge bg-card/60 p-5 shadow-2xl backdrop-blur-xl sm:p-7">
              <div>
                <p className="text-xl font-semibold">Sign In To An Account</p>
                <p className="mt-1 text-sm text-muted-foreground">Sign In To Switch Your Active Account.</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => setLoginMethod("password")} aria-pressed={loginMethod === "password"} className="rounded-xl border border-border px-2 py-3 text-xs"><KeyRound className="mx-auto mb-1 h-4 w-4"/>Password</button>
                <button type="button" onClick={() => setLoginMethod("pin")} aria-pressed={loginMethod === "pin"} className="rounded-xl border border-border px-2 py-3 text-xs"><ShieldCheck className="mx-auto mb-1 h-4 w-4"/>Login Passcode</button>
                <button type="button" onClick={() => setLoginMethod("passkey")} aria-pressed={loginMethod === "passkey"} className="rounded-xl border border-border px-2 py-3 text-xs"><Fingerprint className="mx-auto mb-1 h-4 w-4"/>Passkey</button>
              </div>
              <form className="space-y-3" onSubmit={submitLogin}>
                {loginMethod !== "passkey" && <label className="block space-y-2 text-sm font-medium">Username, Email, Or Phone Number
                  <input data-preserve-case type="text" autoComplete="username" required placeholder="Enter Your Account Details" className="field w-full px-4 py-3" value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>}
                {loginMethod === "password" && <label className="block space-y-2 text-sm font-medium">Password
                  <input data-preserve-case type="password" autoComplete="current-password" required placeholder="Enter Password" className="field w-full px-4 py-3" value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>}
                {loginMethod === "pin" && <label className="block space-y-2 text-sm font-medium">Six-Digit Login Passcode<input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required className="field w-full px-4 py-3" value={loginPin} onChange={(e) => setLoginPin(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))} /></label>}
                {loginMethod === "passkey" && <p className="text-sm text-muted-foreground">Your Browser Will Offer Available Passkeys. Your Device May Use Fingerprint, Face Recognition, Windows Hello, Or A Registered Security Key.</p>}
                <Button className="w-full rounded-full" disabled={busy}>{busy ? "Signing In..." : "Switch Account"}</Button>
              </form>
              <div className="rounded-xl border border-border bg-background/50 p-3"><p className="flex items-center gap-2 text-sm font-medium"><ScanFace className="h-4 w-4"/>FaceRIFY</p><p className="mt-1 text-xs text-muted-foreground">FaceRIFY Requires Its Approved Verification Provider And Privacy Setup Before It Can Be Enabled.</p><Button type="button" variant="outline" disabled className="mt-3 w-full rounded-full">FaceRIFY Not Yet Available</Button></div>
              <Button type="button" variant="outline" className="w-full rounded-full" onClick={() => void supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/account`, queryParams: { prompt: "select_account" } } })}><FcGoogle aria-hidden className="h-5 w-5" />Continue With Google</Button>
              <a href="/auth?mode=up" className="btn-3d block rounded-full px-4 py-3 text-center">Create An Account</a>
              <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">{msg}</p>
            </section>
          </main>
          <footer className="border-t border-glass-edge px-5 py-4 text-center text-xs text-muted-foreground sm:px-8">
            Your Saved Accounts Are Kept Separate. Sign In To Switch Accounts.
          </footer>
        </div>
      ), document.body)}
    </>
  );
}
