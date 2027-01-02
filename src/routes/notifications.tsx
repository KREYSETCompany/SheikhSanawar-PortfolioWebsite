import { AccountGate } from '@/components/AccountGate';
import { getAccountAccess } from '@/lib/access.functions';
import { UpdateNotice } from '@/components/Versions';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useRef } from 'react';
import { Bell, Heart, MessageCircle, Phone, ShieldAlert, UserCheck, UserPlus, Video, Sparkles, Trash2 } from 'lucide-react';
import { Page } from '@/components/PageIntro';
import { ProfileIdentity } from '@/components/ProfileIdentity';
import { useAccount } from '@/lib/account';
import { getNotifications, markNotificationsRead, clearNotification, clearAllNotifications, type Notice } from '@/lib/community.functions';
import { fullDate } from '@/lib/dates';

export const Route = createFileRoute('/notifications')({
  beforeLoad: async () => ({ accountAccess: await getAccountAccess() }),
  head: () => ({ meta: [{ name: "robots", content: "noindex" }, 
    { title: 'Notifications — Sheikh Sanawar' },
    { name: 'description', content: 'Live Friend, Message, Call, Community, And Moderation Notifications.' },
    { property: 'og:title', content: 'Notifications — Sheikh Sanawar' },
    { property: 'og:description', content: 'Live Friend, Message, Call, Community, And Moderation Notifications.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: () => <AccountGate><Notifications /></AccountGate>,
});

const text: Record<Notice['kind'], string> = {
  like: 'Liked Your Post.', comment: 'Commented On Your Post.',
  friend_request: 'Sent You A Friend Request.', friend_accepted: 'Accepted Your Friend Request.',
  message: 'Sent You A Message.', call: 'Started A Call.', moderation: 'Community Moderation Update.', site_update: 'A New Website Update Is Available.',
};
const icons = { like: Heart, comment: MessageCircle, friend_request: UserPlus, friend_accepted: UserCheck, message: MessageCircle, call: Phone, moderation: ShieldAlert, site_update: Sparkles };
const iconStyles: Record<Notice["kind"], string> = { like: "bg-rose-500/15 text-rose-500", comment: "bg-sky-500/15 text-sky-500", friend_request: "bg-violet-500/15 text-violet-500", friend_accepted: "bg-emerald-500/15 text-emerald-500", message: "bg-blue-500/15 text-blue-500", call: "bg-cyan-500/15 text-cyan-500", moderation: "bg-amber-500/15 text-amber-600", site_update: "bg-fuchsia-500/15 text-fuchsia-500" };

function Notifications() {
  const { user, ready } = useAccount();
  const load = useServerFn(getNotifications);
  const mark = useServerFn(markNotificationsRead);
  const clearOne = useServerFn(clearNotification);
  const clearAll = useServerFn(clearAllNotifications);
  const touchStart = useRef<Record<string, number>>({});
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['notifications', user?.id], queryFn: () => load(), enabled: !!user });
  const dismiss = async (id: string) => { await clearOne({ data: { id } }); await queryClient.invalidateQueries({ queryKey: ['notifications'] }); };
  const dismissAll = async () => { await clearAll(); await queryClient.invalidateQueries({ queryKey: ['notifications'] }); };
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
        : <><div className="mt-8 flex justify-end"><button type="button" onClick={() => void dismissAll()} className="btn-3d inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm"><Trash2 className="h-4 w-4"/>Clear All</button></div><ul className="mt-4 space-y-3">
          {query.data.map((notice) => {
            const Icon = icons[notice.kind] ?? Bell;
            const content = <div className="flex items-start gap-3">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-current/10 ${iconStyles[notice.kind]}`}><Icon className="h-5 w-5" strokeWidth={2.4}/></span>
              <div className="min-w-0 flex-1">
                {notice.kind === 'site_update' ? <p className="font-semibold">Website Update</p> : <ProfileIdentity profile={notice.actor} />}
                <p className="mt-3 text-base">{notice.message || text[notice.kind]}{notice.post_title ? ` ${notice.post_title}` : ''}</p>
                <p className="mt-1 text-sm text-muted-foreground">{fullDate(notice.created_at)}</p>
              </div>
              {notice.kind === 'call' && <Video className="h-5 w-5 shrink-0 text-muted-foreground" />}
            </div>;
            return (
              <li key={notice.id} onTouchStart={(event) => { touchStart.current[notice.id] = event.touches[0]?.clientX ?? 0; }} onTouchEnd={(event) => { const end = event.changedTouches[0]?.clientX ?? 0; const start = touchStart.current[notice.id] ?? end; if (Math.abs(end - start) > 85) void dismiss(notice.id); delete touchStart.current[notice.id]; }} className={`card-line note-card touch-pan-y overflow-hidden rounded-[1.5rem] transition-all duration-300 ${notice.read ? '' : 'border-gold/60 bg-muted'}`}>
                {notice.post_slug ? <Link to="/blog/$slug" params={{ slug: notice.post_slug }} className="block">{content}</Link> : notice.kind === 'site_update' ? <Link to="/" className="block">{content}</Link> : <Link to="/account" className="block">{content}</Link>}
              </li>
            );
          })}
        </ul></>}
    </Page>
  );
}
