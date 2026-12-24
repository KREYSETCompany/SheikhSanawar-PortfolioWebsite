import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { getMembers } from '@/lib/community.functions';
import { useAccount } from '@/lib/account';
import { ProfileIdentity } from './ProfileIdentity';
import { FriendAction, useFriendRelationships } from './FriendAction';

export function CommunityMembers() {
  const { user } = useAccount();
  const list = useServerFn(getMembers);
  const { data = [], isPending, isError } = useQuery({ queryKey: ['members'], queryFn: () => list() });
  const relationships = useFriendRelationships(!!user);
  return (
    <div className="space-y-3">
      {data.map((profile) => (
        <div key={profile.id} className="card-line flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4">
          <Link to="/profile/$username" params={{ username: profile.username }} className="min-w-0"><ProfileIdentity profile={profile} /></Link>
          <FriendAction targetId={profile.id} {...(relationships.has(profile.id) ? { relationship: relationships.get(profile.id)! } : {})} />
        </div>
      ))}
      {isPending && <p className="text-muted-foreground">Loading Members...</p>}
      {isError && <p role="status">Members Could Not Be Loaded.</p>}
      {!isPending && !isError && data.length === 0 && <p className="text-muted-foreground">No Other Members Yet.</p>}
    </div>
  );
}
