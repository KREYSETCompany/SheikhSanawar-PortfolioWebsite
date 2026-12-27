import { loginWithId } from "@/lib/login.functions";
import { FcGoogle } from "react-icons/fc";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeftRight, UserRound } from "lucide-react";
import { getProfile } from "@/lib/community.functions";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/lib/account";
import { Button } from "@/components/ui/button";

type Saved = { id: string; email: string; access_token: string; refresh_token: string };
const KEY = "ss-saved-accounts";
export const readAccounts = (): Saved[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } };
const write = (list: Saved[]) => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage blocked */ } };
export const forgetAccount = (id: string) => write(readAccounts().filter((a) => a.id !== id));

export function AccountSwitcher() {
  const { user } = useAccount();
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<Saved[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const loadProfile = useServerFn(getProfile);
  const [people, setPeople] = useState<Record<string, { name: string; avatar_url?: string | null }>>({});

  useEffect(() => {
    if (!open) return;
    for (const a of list) void loadProfile({ data: { id: a.id } }).then((p) => { if (p) setPeople((all) => ({ ...all, [a.id]: { name: p.name || p.username, avatar_url: p.avatar_url ?? null } })); }).catch(() => {});
  }, [open, list, loadProfile]);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (s) write([...readAccounts().filter((a) => a.id !== s.user.id), { id: s.user.id, email: s.user.email ?? "Account", access_token: s.access_token, refresh_token: s.refresh_token }]);
      setList(readAccounts());
    });
  }, [user, open]);

  async function use(a: Saved) {
    const { error } = await supabase.auth.setSession(a);
    if (error) { forgetAccount(a.id); setList(readAccounts()); setMsg("Please Add This Account Again."); } else setOpen(false);
  }

  return (
    <>
      <Button variant="outline" size="icon" className="rounded-full" aria-label="Switch Account" title="Switch Account" onClick={() => setOpen(true)}><ArrowLeftRight /></Button>
      {open && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Switch Account" className="glass-panel pop max-h-[85vh] w-full max-w-sm space-y-2 overflow-y-auto rounded-3xl p-5 text-center" onClick={(e) => e.stopPropagation()}>
            <p className="text-xl font-semibold">Your Accounts</p>
            {list.map((a) => (
              <button key={a.id} data-preserve-case onClick={() => void use(a)} className="btn-soft flex w-full items-center gap-3 rounded-full px-3 py-2 text-left">
                {people[a.id]?.avatar_url ? <img src={people[a.id]?.avatar_url ?? ""} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" /> : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-muted"><UserRound className="h-5 w-5" /></span>}
                <span className="min-w-0 flex-1 truncate">{people[a.id]?.name ?? a.email}</span>{a.id === user?.id ? "✓" : ""}
              </button>
            ))}
            <form className="space-y-2 pt-3" onSubmit={async (e) => {
              e.preventDefault();
              const { error } = await loginWithId({ data: { id: email, password } }).then((t) => supabase.auth.setSession(t)).catch((e: Error) => ({ error: e }));
              if (error) setMsg(error.message); else { setEmail(""); setPassword(""); setOpen(false); }
            }}>
              <input data-preserve-case type="text" autoComplete="username" required aria-label="Username, Email, Or Phone Number" placeholder="Username, Email, Or Phone Number" className="field w-full px-4 py-3" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input data-preserve-case type="password" required aria-label="Password" placeholder="Password" className="field w-full px-4 py-3" value={password} onChange={(e) => setPassword(e.target.value)} />
              <Button className="w-full rounded-full">Add Account</Button>
            </form>
            <a href="/auth?mode=up" className="btn-3d mt-2 block rounded-full px-4 py-2 text-center">Log In Or Create An Account?</a>
            <a href="/auth?mode=up" className="btn-3d mt-2 flex items-center justify-center gap-2 rounded-full px-4 py-2"><FcGoogle aria-hidden className="h-5 w-5" />Continue With Google</a>
            <Button variant="outline" className="w-full rounded-full" onClick={() => void supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/account`, queryParams: { prompt: "select_account" } } })}>Add With Google</Button>
            <p role="status" className="text-sm">{msg}</p>
            <Button variant="ghost" onClick={() => setOpen(false)}>Close</Button>
          </div>
        </div>
      )}
    </>
  );
}
