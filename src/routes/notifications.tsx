import { UpdateNotice } from '@/components/Versions';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect } from 'react';
import { Bell, Heart, MessageCircle, Phone, ShieldAlert, UserCheck, UserPlus, Video, Sparkles } from 'lucide-react';
import { Page } from '@/components/PageIntro';
import { ProfileIdentity } from '@/components/ProfileIdentity';
import { useAccount } from '@/lib/account';
import { getNotifications, markNotificationsRead, type Notice } from '@/lib/community.functions';
import { useAccountRealtime } from '@/lib/live';
import { fullDate } from '@/lib/dates';

export const Route = createFileRoute('/notifications')({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }, 
    { title: 'Notifications — Sheikh Sanawar' },
    { name: 'description', content: 'Live Friend, Message, Call, Community, And Moderation Notifications.' },
    { property: 'og:title', content: 'Notifications — Sheikh Sanawar' },
    { property: 'og:description', content: 'Live Friend, Message, Call, Community, And Moderation Notifications.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: Notifications,
});

const text: Record<Notice['kind'], string> = {
  like: 'Liked Your Post.', comment: 'Commented On Your Post.',
  friend_request: 'Sent You A Friend Request.', friend_accepted: 'Accepted Your Friend Request.',
  message: 'Sent You A Message.', call: 'Started A Call.', moderation: 'Community Moderation Update.', site_update: 'A New Website Update Is Available.',
};
const icons = { like: Heart, comment: MessageCircle, friend_request: UserPlus, friend_accepted: UserCheck, message: MessageCircle, call: Phone, moderation: ShieldAlert, site_update: Sparkles };

function Notifications() {
  const { user, ready } = useAccount();
  const load = useServerFn(getNotifications);
  const mark = useServerFn(markNotificationsRead);
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['notifications', user?.id], queryFn: () => load(), enabled: !!user });
  useAccountRealtime(user?.id);
  useEffect(() => {
    if (query.data?.some((notice) => !notice.read)) {
      void mark().then(() => queryClient.invalidateQueries({ queryKey: ['notifications'] }));
    }
  }, [query.data, mark, queryClient]);

  return (
    <Page title="Notifications">
      <UpdateNotice />
      {!ready ? null : !user ? (
        <div className="card-line mt-10 rounded-[1.6rem] px-7 py-10 text-center">
          <Bell className="mx-auto h-8 w-8" />
          <p className="mt-4 text-lg">Sign In To See Your Live Community Notifications.</p>
          <Link to="/auth" className="btn-solid mt-6 inline-flex rounded-2xl px-6 py-3">Sign In</Link>
        </div>
      ) : query.isLoading ? <p className="mt-10 text-lg">Loading...</p>
        : query.error ? <p role="alert" className="mt-10 text-lg text-destructive">Notifications Could Not Be Loaded.</p>
        : !query.data?.length ? <div className="card-line mt-10 rounded-[1.6rem] px-7 py-10 text-center"><Bell className="mx-auto h-8 w-8" /><p className="mt-4 text-lg">No Notifications Yet.</p></div>
        : <ul className="mt-10 space-y-4">
          {query.data.map((notice) => {
            const Icon = icons[notice.kind] ?? Bell;
            const content = <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-glass-edge bg-muted"><Icon className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                {notice.kind === 'site_update' ? <p className="font-semibold">Website Update</p> : <ProfileIdentity profile={notice.actor} />}
                <p className="mt-3 text-base">{notice.message || text[notice.kind]}{notice.post_title ? ` ${notice.post_title}` : ''}</p>
                <p className="mt-1 text-sm text-muted-foreground">{fullDate(notice.created_at)}</p>
              </div>
              {notice.kind === 'call' && <Video className="h-5 w-5 shrink-0 text-muted-foreground" />}
            </div>;
            return (
              <li key={notice.id} className={`card-line note-card ${notice.read ? '' : 'border-gold/60 bg-muted'}`}>
                {notice.post_slug ? <Link to="/blog/$slug" params={{ slug: notice.post_slug }} className="block">{content}</Link> : notice.kind === 'site_update' ? <Link to="/" className="block">{content}</Link> : <Link to="/account" className="block">{content}</Link>}
              </li>
            );
          })}
        </ul>}
    </Page>
  );
}
