import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { recordAccountSession } from '@/lib/community.functions';
import { supabase } from '@/integrations/supabase/client';

const Account = createContext<{ user: User | null; ready: boolean }>({ user: null, ready: false });

function clientDetails() {
  const ua = navigator.userAgent;
  const browser = /Edg[/]/.test(ua) ? 'Microsoft Edge' : /Firefox[/]/.test(ua) ? 'Firefox' : /Chrome[/]/.test(ua) ? 'Chrome' : /Safari[/]/.test(ua) ? 'Safari' : 'Other';
  const operatingSystem = /Windows NT/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /(iPhone|iPad|iPod)/.test(ua) ? 'iOS' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const device = /(iPad|Tablet)/i.test(ua) ? 'Tablet' : /(Mobile|Android|iPhone|iPod)/i.test(ua) ? 'Mobile' : 'Desktop';
  return { device, operatingSystem, browser };
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const cache = useQueryClient();
  const router = useRouter();
  const recordSession = useServerFn(recordAccountSession);

  useEffect(() => {
    let active = true;
    let authRevision = 0;

    // Subscribe Before Reading The Initial Snapshot. This Prevents A Slow Initial
    // getSession() Result From Overwriting A Newer Sign-In Or Account Switch.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      authRevision += 1;

      if (event === 'INITIAL_SESSION') {
        setUser(session?.user ?? null);
        setReady(true);
        return;
      }

      if (session?.user) {
        setUser(session.user);
        try { sessionStorage.setItem(`ss-account-session:${session.user.id}`, JSON.stringify(session)); } catch { /* Session Storage Unavailable */ }
      }
      else if (event === 'SIGNED_OUT') setUser(null);

      if (event === 'SIGNED_IN') {
        window.dispatchEvent(new CustomEvent('account-auth-transition', { detail: { kind: 'welcome' } }));
        const details = clientDetails();
        queueMicrotask(() => { void recordSession({ data: details }).catch(() => {}); });
      }

      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
        queueMicrotask(() => {
          void router.invalidate();
          void cache.invalidateQueries();
        });
      }
    });

    const snapshotRevision = authRevision;
    void supabase.auth.getSession().then(async ({ data: { session }, error }) => {
      if (!active || authRevision !== snapshotRevision) return;
      if (!error) {
        setUser(session?.user ?? null);
        if (session?.user) {
          try { sessionStorage.setItem(`ss-account-session:${session.user.id}`, JSON.stringify(session)); } catch { /* Session Storage Unavailable */ }
        }
      }
      setReady(true);
      void router.invalidate();

      // getSession() Reads The Persisted Session. getUser() Verifies It With
      // Auth, But A Temporary Network Failure Must Not Sign The User Out.
      if (session) {
        try {
          const { data, error: userError } = await supabase.auth.getUser();
          if (active && authRevision === snapshotRevision && !userError && data.user) {
            setUser(data.user);
          }
        } catch {
          // Keep The Valid Locally Persisted Session During A Temporary Auth Outage.
        }
      }
    }).catch(() => {
      if (!active || authRevision !== snapshotRevision) return;
      setReady(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [cache, router, recordSession]);

  return <Account.Provider value={{ user, ready }}>{children}</Account.Provider>;
}

export const useAccount = () => useContext(Account);
