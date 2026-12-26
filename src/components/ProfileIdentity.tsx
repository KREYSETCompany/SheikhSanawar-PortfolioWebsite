import { useEffect, useState, type SyntheticEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { BadgeCheck, UserRound } from 'lucide-react';
import type { Profile } from '@/lib/community.functions';

export function ProfileIdentity({ profile }: { profile: Profile | null | undefined }) {
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [profile?.id, profile?.avatar_url]);
  const navigate = useNavigate();
  if (!profile) return null;
  const visit = (e: SyntheticEvent) => { e.preventDefault(); e.stopPropagation(); void navigate({ to: '/profile/$username', params: { username: profile.username } }); };

  return (
    <div className="flex min-w-0 items-center gap-3">
      <span role="link" tabIndex={0} aria-label={`Visit @${profile.username}`} className="shrink-0 cursor-pointer rounded-full" onClick={visit} onKeyDown={(e) => { if (e.key === 'Enter') visit(e); }}>
      {profile.avatar_url && !imageFailed ? (
        <img
          src={profile.avatar_url}
          alt={`${profile.name || profile.username} Profile Picture`}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-11 w-11 shrink-0 rounded-full border border-glass-edge object-cover"
        />
      ) : (
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-glass-edge bg-muted" aria-hidden="true">
          <UserRound className="h-6 w-6" />
        </span>
      )}
      </span>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2 break-words">
          {profile.name || profile.username}
          {profile.badge === 'Verified' && <BadgeCheck className="h-5 w-5 fill-gold text-background" aria-label="Verified" />}
        </p>
        <p className="flex items-center gap-1 whitespace-nowrap text-sm text-muted-foreground"><UserRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span className="truncate">@{profile.username}</span></p>
      </div>
    </div>
  );
}
