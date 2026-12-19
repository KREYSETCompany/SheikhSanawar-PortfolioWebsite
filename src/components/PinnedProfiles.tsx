import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { UserCheck, UserPlus } from 'lucide-react';
import { getPinnedProfiles, interact } from '@/lib/community.functions';
import { useAccount } from '@/lib/account';
import { Button } from '@/components/ui/button';
import { ProfileIdentity } from './ProfileIdentity';
import { FriendAction, useFriendRelationships } from './FriendAction';

export function PinnedProfiles() {
  const { user } = useAccount();
  const list = useServerFn(getPinnedProfiles);
  const follow = useServerFn(interact);
  const { data: profiles = [], refetch, isPending, isError } = useQuery({ queryKey: ['pinned-profiles'], queryFn: () => list() });
  const relationships = useFriendRelationships(!!user);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  return (
    <section aria-labelledby="pinned-heading">
      <h2 id="pinned-heading" className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Verified Owner Profiles</h2>
      <div className="space-y-3">
        {profiles.map((profile) => (
          <div key={profile.id} className="card-line rounded-2xl border-gold/50 px-5 py-4">
            <Link to="/profile/$username" params={{ username: profile.username }} className="block min-w-0"><ProfileIdentity profile={profile} /></Link>
            <div className="mt-4 flex flex-wrap gap-2">
              {user && user.id !== profile.id ? <Button variant="outline" size="sm" disabled={busy === profile.id} onClick={async () => {
                setBusy(profile.id);
                setMessage('');
                try { await follow({ data: { kind: 'follow', id: profile.id, remove: profile.followers.includes(user.id) } }); await refetch(); }
                catch (error) { setMessage(error instanceof Error ? error.message : 'Could Not Follow.'); }
                finally { setBusy(null); }
              }}>{profile.followers.includes(user.id) ? <UserCheck /> : <UserPlus />}{profile.followers.includes(user.id) ? 'Following' : 'Follow'}</Button> : null}
              <FriendAction targetId={profile.id} {...(relationships.has(profile.id) ? { relationship: relationships.get(profile.id)! } : {})} />
            </div>
          </div>
        ))}
        {isPending && <p className="text-muted-foreground">Loading Profiles...</p>}
        {isError && <p role="status">Profiles Could Not Be Loaded.</p>}
        {!isPending && !isError && profiles.length === 0 && <p className="text-sm text-muted-foreground">Owner Profiles Will Appear After Their Accounts Are Registered And Confirmed.</p>}
        {message && <p role="status">{message}</p>}
      </div>
    </section>
  );
}
