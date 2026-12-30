import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { api, auth, config, publicProfile, signed, type Profile } from './community.server';
import { ownedPath } from './community-schemas';

export type Relationship = 'friends' | 'incoming' | 'outgoing' | 'none';
export type FriendRequest = { id: string; profile: Profile | null; status: Relationship; created_at: string };
export type CallSession = { id: string; caller_id: string; callee_id: string; call_type: 'voice' | 'video'; status: 'ringing' | 'accepted' | 'declined' | 'ended'; offer: RTCSessionDescriptionInit; answer: RTCSessionDescriptionInit | null; created_at: string };
export type FriendData = { incoming: FriendRequest[]; outgoing: FriendRequest[]; friends: FriendRequest[]; calls: CallSession[] };
type RequestRow = { id: string; requester_id: string; addressee_id: string; status: string; created_at: string };
export type ProfileFollowState = { followers: number; following: number; isFollowing: boolean; followsYou: boolean };
export const getPublicProfileFollowCounts = createServerFn({ method: 'GET' })
  .inputValidator((value: unknown) => z.object({ profileId: z.string().uuid() }).parse(value))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const [followers, following] = await Promise.all([
      supabaseAdmin.from('profile_follows').select('follower_id', { count: 'exact', head: true }).eq('following_id', data.profileId),
      supabaseAdmin.from('profile_follows').select('following_id', { count: 'exact', head: true }).eq('follower_id', data.profileId),
    ]);
    if (followers.error || following.error) throw new Error('Profile Follow Counts Could Not Be Loaded.');
    return { followers: followers.count ?? 0, following: following.count ?? 0 };
  });

export const getProfileFollowState = createServerFn({ method: 'GET' })
  .inputValidator((value: unknown) => z.object({ profileId: z.string().uuid() }).parse(value))
  .handler(async ({ data }): Promise<ProfileFollowState> => {
    const user = await auth();
    const [followers, following, mine, theirs] = await Promise.all([
      api(`/rest/v1/profile_follows?following_id=eq.${data.profileId}&select=follower_id`, 'GET', undefined, user.token),
      api(`/rest/v1/profile_follows?follower_id=eq.${data.profileId}&select=following_id`, 'GET', undefined, user.token),
      api(`/rest/v1/profile_follows?follower_id=eq.${user.id}&following_id=eq.${data.profileId}&select=follower_id&limit=1`, 'GET', undefined, user.token),
      api(`/rest/v1/profile_follows?follower_id=eq.${data.profileId}&following_id=eq.${user.id}&select=follower_id&limit=1`, 'GET', undefined, user.token),
    ]);
    return { followers: followers.length, following: following.length, isFollowing: mine.length > 0, followsYou: theirs.length > 0 };
  });
export const setProfileFollow = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ profileId: z.string().uuid(), follow: z.boolean() }).parse(value))
  .handler(async ({ data }) => {
    const user = await auth();
    if (data.profileId === user.id) throw new Error('You Cannot Follow Your Own Profile.');
    if (data.follow) {
      await api('/rest/v1/profile_follows', 'POST', { follower_id: user.id, following_id: data.profileId }, user.token);
    } else {
      await api(`/rest/v1/profile_follows?follower_id=eq.${user.id}&following_id=eq.${data.profileId}`, 'DELETE', undefined, user.token);
    }
    return { ok: true };
  });


async function requestView(row: RequestRow, userId: string): Promise<FriendRequest> {
  const otherId = row.requester_id === userId ? row.addressee_id : row.requester_id;
  return {
    id: row.id,
    profile: await publicProfile(otherId),
    status: row.status === 'accepted' ? 'friends' : row.addressee_id === userId ? 'incoming' : 'outgoing',
    created_at: row.created_at,
  };
}

export const getFriendData = createServerFn({ method: 'GET' }).handler(async (): Promise<FriendData> => {
  const user = await auth();
  const filter = encodeURIComponent(`(requester_id.eq.${user.id},addressee_id.eq.${user.id})`);
  const rows = await api(`/rest/v1/friend_requests?select=id,requester_id,addressee_id,status,created_at&or=${filter}&order=created_at.desc`, 'GET', undefined, user.token) as RequestRow[];
  const callsFilter = encodeURIComponent(`(caller_id.eq.${user.id},callee_id.eq.${user.id})`);
  const statusFilter = encodeURIComponent('("ringing","accepted")');
  const calls = await api(`/rest/v1/call_sessions?select=id,caller_id,callee_id,call_type,status,offer,answer,created_at&or=${callsFilter}&status=in.${statusFilter}&order=created_at.desc&limit=20`, 'GET', undefined, user.token) as CallSession[];
  const views = await Promise.all(rows.map((row) => requestView(row, user.id)));
  return {
    incoming: views.filter((item) => item.status === 'incoming'),
    outgoing: views.filter((item) => item.status === 'outgoing'),
    friends: views.filter((item) => item.status === 'friends'),
    calls,
  };
});

export const getFriendSearchVisibility = createServerFn({ method: 'GET' }).handler(async () => {
  const user = await auth();
  const rows = await api(`/rest/v1/profiles?id=eq.${user.id}&select=discoverable_by_email,discoverable_by_phone&limit=1`, 'GET', undefined, user.token) as { discoverable_by_email: boolean; discoverable_by_phone: boolean }[];
  return { email: rows[0]?.discoverable_by_email ?? false, phone: rows[0]?.discoverable_by_phone ?? false };
});

export const saveFriendSearchVisibility = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ email: z.boolean(), phone: z.boolean() }).parse(value))
  .handler(async ({ data }) => {
    const user = await auth();
    const rows = await api(`/rest/v1/profiles?id=eq.${user.id}&select=id`, 'PATCH', {
      discoverable_by_email: data.email,
      discoverable_by_phone: data.phone,
    }, user.token) as unknown[];
    if (!rows.length) throw new Error('Your Discovery Preferences Could Not Be Saved.');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error: activityError } = await supabaseAdmin.from('account_activity').insert({ user_id: user.id, event_type: 'privacy_settings_changed', event_data: { source: 'discovery_preferences' } });
    if (activityError) throw new Error('Your Privacy Settings Were Saved, But The Activity Could Not Be Recorded.');
    return { ok: true };
  });

export const searchPeople = createServerFn({ method: 'GET' })
  .inputValidator((value: unknown) => z.object({ query: z.string().trim().min(2).max(100) }).parse(value))
  .handler(async ({ data }): Promise<Profile[]> => {
    const user = await auth();
    const needle = data.query.trim();
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const ids = new Set<string>();

    if (needle.includes('@')) {
      const targetEmail = needle.toLowerCase();
      for (let page = 1; page <= 20; page += 1) {
        const { data: pageData, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) throw new Error('People Search Is Temporarily Unavailable.');
        const match = pageData.users.find((item) => item.email?.toLowerCase() === targetEmail);
        if (match) {
          const { data: profile, error: profileError } = await supabaseAdmin
            .from('profiles').select('id,discoverable_by_email').eq('id', match.id).maybeSingle();
          if (profileError) throw new Error('People Search Is Temporarily Unavailable.');
          if (profile?.discoverable_by_email) ids.add(profile.id);
          break;
        }
        if (pageData.users.length < 1000) break;
      }
    } else if (/^[+0-9()\s-]{7,24}$/.test(needle)) {
      const phone = needle.replace(/[()\s-]/g, '');
      const phoneCandidates = phone.startsWith('+') ? [phone, phone.slice(1)] : [phone, `+${phone}`];
      const { data: contacts, error } = await supabaseAdmin
        .from('account_contacts').select('user_id').in('phone', phoneCandidates).limit(10);
      if (error) throw new Error('People Search Is Temporarily Unavailable.');
      for (const contact of contacts ?? []) {
        const { data: profile, error: profileError } = await supabaseAdmin
          .from('profiles').select('id,discoverable_by_phone').eq('id', contact.user_id).maybeSingle();
        if (profileError) throw new Error('People Search Is Temporarily Unavailable.');
        if (profile?.discoverable_by_phone) ids.add(profile.id);
      }
    } else {
      const safe = needle.replace(/[%_]/g, '').trim();
      if (safe.length < 2) return [];
      const [byName, byUsername] = await Promise.all([
        supabaseAdmin.from('profiles').select('id').ilike('name', `%${safe}%`).limit(12),
        supabaseAdmin.from('profiles').select('id').ilike('username', `%${safe}%`).limit(12),
      ]);
      if (byName.error || byUsername.error) throw new Error('People Search Is Temporarily Unavailable.');
      for (const row of [...(byName.data ?? []), ...(byUsername.data ?? [])]) ids.add(row.id);
    }

    ids.delete(user.id);
    const profiles = await Promise.all([...ids].slice(0, 20).map((id) => publicProfile(id)));
    return profiles.filter((profile): profile is Profile => profile !== null);
  });

export const sendFriendRequest = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ targetId: z.string().uuid() }).parse(value))
  .handler(async ({ data }) => {
    const user = await auth();
    if (data.targetId === user.id) throw new Error('You Cannot Add Yourself.');
    const filter = encodeURIComponent(`(and(requester_id.eq.${user.id},addressee_id.eq.${data.targetId}),and(requester_id.eq.${data.targetId},addressee_id.eq.${user.id}))`);
    const existing = await api(`/rest/v1/friend_requests?select=id,status&or=${filter}&limit=1`, 'GET', undefined, user.token) as { id: string; status: string }[];
    if (existing[0]?.status === 'accepted') return { ok: true };
    if (existing[0]) throw new Error('A Friend Request Already Exists.');
    await api('/rest/v1/friend_requests', 'POST', { requester_id: user.id, addressee_id: data.targetId }, user.token);
    return { ok: true };
  });

export const answerFriendRequest = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ id: z.string().uuid(), accept: z.boolean() }).parse(value))
  .handler(async ({ data }) => {
    const user = await auth();
    await api('/rest/v1/rpc/respond_to_friend_request', 'POST', { p_request_id: data.id, p_accept: data.accept }, user.token);
    return { ok: true };
  });

export const removeFriendRequest = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ id: z.string().uuid() }).parse(value))
  .handler(async ({ data }) => {
    const user = await auth();
    await api(`/rest/v1/friend_requests?id=eq.${data.id}&or=(requester_id.eq.${user.id},addressee_id.eq.${user.id})`, 'DELETE', undefined, user.token);
    return { ok: true };
  });

export type ChatMessage = { id: string; sender_id: string; recipient_id: string; content: string; attachment_path: string | null; attachment_type: 'image' | 'video' | null; attachment_url?: string; created_at: string };

export const getMessages = createServerFn({ method: 'GET' })
  .inputValidator((value: unknown) => z.object({ otherId: z.string().uuid() }).parse(value))
  .handler(async ({ data }): Promise<ChatMessage[]> => {
    const user = await auth();
    const filter = encodeURIComponent(`(and(sender_id.eq.${user.id},recipient_id.eq.${data.otherId}),and(sender_id.eq.${data.otherId},recipient_id.eq.${user.id}))`);
    const rows = await api(`/rest/v1/chat_messages?select=id,sender_id,recipient_id,content,attachment_path,attachment_type,created_at&or=${filter}&order=created_at.asc&limit=300`, 'GET', undefined, user.token) as ChatMessage[];
    return Promise.all(rows.map(async (message): Promise<ChatMessage> => {
      if (!message.attachment_path) return message;
      const attachmentUrl = await signed(message.attachment_path, 'friend-media', user.token).catch(() => undefined);
      return attachmentUrl ? { ...message, attachment_url: attachmentUrl } : message;
    }));
  });

export const sendChatMessage = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({
    recipientId: z.string().uuid(),
    content: z.string().trim().max(5000),
    attachmentPath: z.string().max(300).nullable(),
    attachmentType: z.enum(['image', 'video']).nullable(),
  }).refine((value) => value.content.length > 0 || value.attachmentPath, 'Write A Message Or Choose A Photo Or Video.').parse(value))
  .handler(async ({ data }) => {
    const user = await auth();
    if (data.recipientId === user.id) throw new Error('Choose A Friend To Message.');
    if (data.attachmentPath && (!ownedPath(data.attachmentPath, user.id) || !data.attachmentType)) throw new Error('Invalid Attachment.');
    await api('/rest/v1/chat_messages', 'POST', {
      sender_id: user.id,
      recipient_id: data.recipientId,
      content: data.content,
      attachment_path: data.attachmentPath,
      attachment_type: data.attachmentType,
    }, user.token);
    return { ok: true };
  });

export const startCall = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ calleeId: z.string().uuid(), callType: z.enum(['voice', 'video']), offer: z.object({ type: z.literal('offer'), sdp: z.string().min(1).max(100000) }) }).parse(value))
  .handler(async ({ data }): Promise<CallSession> => {
    const user = await auth();
    if (data.calleeId === user.id) throw new Error('Choose A Friend To Call.');
    const rows = await api('/rest/v1/call_sessions', 'POST', { caller_id: user.id, callee_id: data.calleeId, call_type: data.callType, offer: data.offer }, user.token) as CallSession[];
    const call = rows[0];
    if (!call) throw new Error('The Call Could Not Be Started.');
    return call;
  });

export const respondCall = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ id: z.string().uuid(), action: z.enum(['accept', 'decline', 'end']), answer: z.object({ type: z.literal('answer'), sdp: z.string().min(1).max(100000) }).nullable() }).parse(value))
  .handler(async ({ data }) => {
    const user = await auth();
    await api('/rest/v1/rpc/respond_to_call', 'POST', { p_call_id: data.id, p_action: data.action, p_answer: data.answer }, user.token);
    return { ok: true };
  });

export const sendCallSignal = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ callId: z.string().uuid(), recipientId: z.string().uuid(), candidate: z.string().max(50000) }).parse(value))
  .handler(async ({ data }) => {
    const user = await auth();
    await api('/rest/v1/call_signals', 'POST', { call_id: data.callId, sender_id: user.id, recipient_id: data.recipientId, signal_type: 'ice', payload: JSON.parse(data.candidate) }, user.token);
    return { ok: true };
  });

export const getCallSignals = createServerFn({ method: 'GET' })
  .inputValidator((value: unknown) => z.object({ callId: z.string().uuid() }).parse(value))
  .handler(async ({ data }) => {
    const user = await auth();
    return api(`/rest/v1/call_signals?select=id,sender_id,payload,created_at&call_id=eq.${data.callId}&recipient_id=eq.${user.id}&order=created_at.asc`, 'GET', undefined, user.token);
  });

export const getAccountContact = createServerFn({ method: 'GET' }).handler(async () => {
  const user = await auth();
  const rows = await api(`/rest/v1/account_contacts?user_id=eq.${user.id}&select=phone&limit=1`, 'GET', undefined, user.token) as { phone: string }[];
  return { phone: rows[0]?.phone ?? '' };
});

export const saveAccountContact = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ phone: z.string().trim().regex(/^\+?[0-9]{7,15}$/, 'Use 7–15 Digits, With An Optional Leading +.') }).parse(value))
  .handler(async ({ data }) => {
    const user = await auth();
    const updated = await api(`/rest/v1/account_contacts?user_id=eq.${user.id}`, 'PATCH', { phone: data.phone }, user.token) as unknown[];
    if (!updated.length) await api('/rest/v1/account_contacts', 'POST', { user_id: user.id, phone: data.phone }, user.token);
    return { ok: true };
  });

export const signInWithIdentifier = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ identifier: z.string().trim().min(3).max(255), password: z.string().min(1).max(72) }).parse(value))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    let email = data.identifier.toLowerCase();
    if (!data.identifier.includes('@')) {
      const isPhone = /^\+?[0-9]{7,15}$/.test(data.identifier);
      let userId: string | undefined;
      if (isPhone) {
        const { data: contacts, error } = await supabaseAdmin.from('account_contacts').select('user_id').eq('phone', data.identifier).limit(2);
        if (error) throw new Error('Sign-In Is Temporarily Unavailable.');
        if ((contacts?.length ?? 0) > 1) throw new Error('This Phone Number Is Shared. Please Sign In With Your Email Or Username.');
        userId = contacts?.[0]?.user_id;
      } else if (/^[A-Za-z0-9_]{3,40}$/.test(data.identifier)) {
        const { data: profile, error } = await supabaseAdmin.from('profiles').select('id').ilike('username', data.identifier).limit(1).maybeSingle();
        if (error) throw new Error('Sign-In Is Temporarily Unavailable.');
        userId = profile?.id;
      }
      if (!userId) throw new Error('Invalid Sign-In Details.');
      const { data: account, error } = await supabaseAdmin.auth.admin.getUserById(userId);
      if (error || !account.user.email) throw new Error('Invalid Sign-In Details.');
      email = account.user.email.toLowerCase();
    }
    const { url, key } = config();
    const response = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: data.password }),
    });
    if (!response.ok) throw new Error('Invalid Sign-In Details.');
    const session = await response.json() as { access_token: string; refresh_token: string };
    if (!session.access_token || !session.refresh_token) throw new Error('Invalid Sign-In Details.');
    return session;
  });

async function requireAdmin() {
  const user = await auth();
  const roles = await api(`/rest/v1/user_roles?user_id=eq.${user.id}&role=eq.admin&select=role&limit=1`, 'GET', undefined, user.token) as unknown[];
  if (!roles.length) throw new Error('Administrator Access Is Required.');
  return user;
}

export const getAdminAccess = createServerFn({ method: 'GET' }).handler(async () => {
  const user = await auth();
  const roles = await api(`/rest/v1/user_roles?user_id=eq.${user.id}&role=eq.admin&select=role&limit=1`, 'GET', undefined, user.token) as unknown[];
  return { allowed: roles.length > 0 };
});

export type AdminOverview = {
  posts: { id: string; title: string; author_id: string | null; author: Profile | null }[];
  comments: { id: string; body: string; user_id: string; author: Profile | null }[];
  accounts: Profile[];
};

export const getAdminOverview = createServerFn({ method: 'GET' }).handler(async (): Promise<AdminOverview> => {
  await requireAdmin();
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const [{ data: posts, error: postError }, { data: comments, error: commentError }, { data: accounts, error: accountError }] = await Promise.all([
    supabaseAdmin.from('blog_posts').select('id,title,author_id').order('created_at', { ascending: false }).limit(60),
    supabaseAdmin.from('post_comments').select('id,body,user_id').order('created_at', { ascending: false }).limit(60),
    supabaseAdmin.from('profiles').select('id').order('created_at', { ascending: false }).limit(100),
  ]);
  if (postError || commentError || accountError) throw new Error('Administrator Data Could Not Be Loaded.');
  return {
    posts: await Promise.all((posts ?? []).map(async (post) => ({ ...post, author: post.author_id ? await publicProfile(post.author_id) : null }))),
    comments: await Promise.all((comments ?? []).map(async (comment) => ({ ...comment, author: await publicProfile(comment.user_id) }))),
    accounts: (await Promise.all((accounts ?? []).map((account) => publicProfile(account.id)))).filter((profile): profile is Profile => profile !== null),
  };
});

export const adminAction = createServerFn({ method: 'POST' })
  .inputValidator((value: unknown) => z.object({ kind: z.enum(['delete_post', 'delete_comment', 'delete_account']), id: z.string().uuid() }).parse(value))
  .handler(async ({ data }) => {
    const admin = await requireAdmin();
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    if (data.kind === 'delete_account') {
      if (data.id === admin.id) throw new Error('You Cannot Delete Your Own Administrator Account Here.');
      const { data: protectedRoles, error: roleError } = await supabaseAdmin.from('user_roles').select('role').eq('user_id', data.id).eq('role', 'admin').limit(1);
      if (roleError) throw new Error('Administrator Protection Could Not Be Verified.');
      if (protectedRoles?.length) throw new Error('Another Administrator Account Cannot Be Deleted.');

      // Remove profile-linked content first because these legacy foreign keys do not cascade.
      const { data: authoredPosts, error: postsReadError } = await supabaseAdmin.from('blog_posts').select('id').eq('author_id', data.id);
      if (postsReadError) throw new Error('The Account Content Could Not Be Checked For Deletion.');
      const postIds = (authoredPosts ?? []).map((post) => post.id);
      const { error: ownCommentsError } = await supabaseAdmin.from('post_comments').delete().eq('user_id', data.id);
      if (ownCommentsError) throw new Error('The Account Comments Could Not Be Removed.');
      if (postIds.length) {
        const { error: relatedCommentsError } = await supabaseAdmin.from('post_comments').delete().in('post_id', postIds);
        if (relatedCommentsError) throw new Error('Comments On The Account Posts Could Not Be Removed.');
      }
      const { error: postsDeleteError } = await supabaseAdmin.from('blog_posts').delete().eq('author_id', data.id);
      if (postsDeleteError) throw new Error('The Account Posts Could Not Be Removed.');
      const { error: engagementError } = await supabaseAdmin.from('content_engagement').delete().eq('user_id', data.id);
      if (engagementError) throw new Error('The Account Activity Could Not Be Removed.');

      // Remove the account's uploaded media through the Storage API before deleting Auth.
      // Direct SQL deletion from storage.objects only removes metadata and can orphan files.
      for (const bucket of ['blog-media', 'friend-media', 'account-audio']) {
        const paths: string[] = [];
        for (let offset = 0; ; offset += 1000) {
          const { data: files, error: listError } = await supabaseAdmin.storage.from(bucket).list(data.id, { limit: 1000, offset });
          if (listError) throw new Error('The Account Media Could Not Be Checked For Deletion.');
          paths.push(...(files ?? []).filter((file) => file.name).map((file) => `${data.id}/${file.name}`));
          if (!files || files.length < 1000) break;
        }
        for (let offset = 0; offset < paths.length; offset += 1000) {
          const { error: removeError } = await supabaseAdmin.storage.from(bucket).remove(paths.slice(offset, offset + 1000));
          if (removeError) throw new Error('The Account Media Could Not Be Removed.');
        }
      }

      const { error } = await supabaseAdmin.auth.admin.deleteUser(data.id);
      if (error) throw new Error('The Account Could Not Be Deleted.');
      return { ok: true };
    }
    let ownerId: string | null;
    if (data.kind === 'delete_post') {
      const { data: target, error: readError } = await supabaseAdmin.from('blog_posts').select('id,author_id').eq('id', data.id).maybeSingle();
      if (readError || !target) throw new Error('That Item Is No Longer Available.');
      ownerId = target.author_id;
    } else {
      const { data: target, error: readError } = await supabaseAdmin.from('post_comments').select('id,user_id').eq('id', data.id).maybeSingle();
      if (readError || !target) throw new Error('That Item Is No Longer Available.');
      ownerId = target.user_id;
    }
    if (ownerId) {
      await supabaseAdmin.from('notifications').insert({
        user_id: ownerId,
        actor_id: admin.id,
        kind: 'moderation',
        message: data.kind === 'delete_post' ? 'Your Post Has Been Deleted. It May Violate Our Legal Documentation.' : 'Your Comment Has Been Deleted. It May Violate Our Legal Documentation.',
        related_user_id: admin.id,
      });
    }
    const { error } = data.kind === 'delete_post'
      ? await supabaseAdmin.from('blog_posts').delete().eq('id', data.id)
      : await supabaseAdmin.from('post_comments').delete().eq('id', data.id);
    if (error) throw new Error('The Item Could Not Be Deleted.');
    return { ok: true };
  });
