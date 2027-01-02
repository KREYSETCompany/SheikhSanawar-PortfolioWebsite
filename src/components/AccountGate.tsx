import { Link } from '@tanstack/react-router';
import { useAccount } from '@/lib/account';
import { Button } from './ui/button';
import type { ReactNode } from 'react';
export function AccountGate({ children }: { children: ReactNode }) {
  const { user, ready } = useAccount();
  if (!ready) return <p className="mx-auto max-w-3xl px-5 py-12" role="status">Checking account access…</p>;
  if (!user) return <section className="glass-panel mx-auto my-12 max-w-3xl rounded-3xl p-8 text-center">
    <h1 className="text-3xl font-semibold">Sign in to continue</h1>
    <p className="mt-4">This section is for registered members. Sign in or create an account to access it.</p>
    <Button asChild className="mt-6"><Link to="/auth">Sign In Or Register</Link></Button>
  </section>;
  return children;
}
