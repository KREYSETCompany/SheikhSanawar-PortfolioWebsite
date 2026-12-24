import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { getMembers, getPinnedProfiles } from '@/lib/community.functions';
import { ProfileIdentity } from './ProfileIdentity';

export function CommunityMembers() {
  const [search, setSearch] = useState('');
  const list = useServerFn(getMembers);
  const pinnedList = useServerFn(getPinnedProfiles);
  const members = useQuery({ queryKey: ['members'], queryFn: () => list() });
  const pinned = useQuery({ queryKey: ['pinned-profiles'], queryFn: () => pinnedList() });
  const pinnedIds = new Set((pinned.data ?? []).map((profile) => profile.id));
  const profiles = [...(pinned.data ?? []), ...(members.data ?? []).filter((profile) => !pinnedIds.has(profile.id))];
  const visibleProfiles = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term ? profiles.filter((profile) => `${profile.name} ${profile.username}`.toLowerCase().includes(term)) : profiles;
  }, [profiles, search]);
  const isPending = members.isPending || pinned.isPending;
  const isError = members.isError || pinned.isError;
  return (
    <div>
      <label className="glass-panel mb-6 flex items-center gap-3 rounded-full px-5 py-3.5">
        <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search People"
          aria-label="Search Community Members"
          maxLength={60}
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
        />
      </label>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProfiles.map((profile) => (
          <Link
            key={profile.id}
            to="/profile/$username"
            params={{ username: profile.username }}
            className="card-line rounded-2xl p-5 transition-colors hover:bg-muted/50"
          >
            <ProfileIdentity profile={profile} />
          </Link>
        ))}
        {isPending && <p className="text-muted-foreground">Loading Members...</p>}
        {isError && <p role="status">Members Could Not Be Loaded.</p>}
        {!isPending && !isError && profiles.length === 0 && <p className="text-muted-foreground">No Other Members Yet.</p>}
        {!isPending && !isError && profiles.length > 0 && visibleProfiles.length === 0 && <p className="text-muted-foreground">No Members Match Your Search.</p>}
      </div>
    </div>
  );
}
