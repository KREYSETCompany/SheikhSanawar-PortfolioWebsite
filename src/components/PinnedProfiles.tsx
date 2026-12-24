import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { getPinnedProfiles } from '@/lib/community.functions';
import { ProfileIdentity } from './ProfileIdentity';

export function PinnedProfiles() {
  const list = useServerFn(getPinnedProfiles);
  const { data: profiles = [], isPending, isError } = useQuery({ queryKey: ['pinned-profiles'], queryFn: () => list() });
  return (
    <section aria-label="Featured Profiles">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {profiles.map((profile) => (
          <Link key={profile.id} to="/profile/$username" params={{ username: profile.username }} className="card-line rounded-2xl p-5">
            <ProfileIdentity profile={profile} />
          </Link>
        ))}
        {isPending && <p className="text-muted-foreground">Loading Profiles...</p>}
        {isError && <p role="status">Profiles Could Not Be Loaded.</p>}
        {!isPending && !isError && profiles.length === 0 && <p className="text-sm text-muted-foreground">Owner Profiles Will Appear After Their Accounts Are Registered And Confirmed.</p>}
      </div>
    </section>
  );
}
