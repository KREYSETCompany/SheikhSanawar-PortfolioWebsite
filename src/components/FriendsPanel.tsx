import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Check, MessageCircle, Phone, Search, Video, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProfileIdentity } from '@/components/ProfileIdentity';
import { FriendAction } from '@/components/FriendAction';
import { ChatPanel } from '@/components/ChatPanel';
import { CallPanel } from '@/components/CallPanel';
import { answerFriendRequest, getFriendData, getFriendSearchVisibility, removeFriendRequest, respondCall, saveFriendSearchVisibility, searchPeople, type CallSession, type Relationship } from '@/lib/friends.functions';
import type { Profile } from '@/lib/community.functions';

export function FriendsPanel({ userId }: { userId: string }) {
  const load = useServerFn(getFriendData);
  const answer = useServerFn(answerFriendRequest);
  const remove = useServerFn(removeFriendRequest);
  const search = useServerFn(searchPeople);
  const loadVisibility = useServerFn(getFriendSearchVisibility);
  const saveVisibility = useServerFn(saveFriendSearchVisibility);
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['friends'], queryFn: () => load() });
  const [selected, setSelected] = useState<Profile | null>(null);
  const [call, setCall] = useState<{ friend: Profile; initialCall?: CallSession; callType: 'voice' | 'video' } | null>(null);
  const [message, setMessage] = useState('');
  const [searchText, setSearchText] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [emailDiscoverable, setEmailDiscoverable] = useState(false);
  const [phoneDiscoverable, setPhoneDiscoverable] = useState(false);
  const [savingVisibility, setSavingVisibility] = useState(false);
  const visibilityQuery = useQuery({ queryKey: ['friend-search-visibility', userId], queryFn: () => loadVisibility() });
  const peopleQuery = useQuery({ queryKey: ['friend-search', submittedSearch], queryFn: () => search({ data: { query: submittedSearch } }), enabled: submittedSearch.length >= 2 });
  useEffect(() => {
    if (!visibilityQuery.data) return;
    setEmailDiscoverable(visibilityQuery.data.email);
    setPhoneDiscoverable(visibilityQuery.data.phone);
  }, [visibilityQuery.data]);

  async function update(action: () => Promise<unknown>) {
    setMessage('');
    try { await action(); await queryClient.invalidateQueries({ queryKey: ['friends'] }); await queryClient.invalidateQueries({ queryKey: ['account-activity'] }); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'The Request Could Not Be Updated.'); }
  }
  const friends = query.data?.friends ?? [];
  const incomingCalls = (query.data?.calls ?? []).filter((item) => item.callee_id === userId && item.status === 'ringing');
  const profileForCall = (call: CallSession) => friends.find((item) => item.profile?.id === call.caller_id)?.profile ?? null;
  const relationshipFor = (profileId: string): { status: Relationship; requestId: string } | undefined => {
    const found = [...friends, ...(query.data?.incoming ?? []), ...(query.data?.outgoing ?? [])].find((item) => item.profile?.id === profileId);
    return found ? { status: found.status, requestId: found.id } : undefined;
  };
  async function saveVisibilitySettings() {
    setSavingVisibility(true);
    setMessage('');
    try {
      await saveVisibility({ data: { email: emailDiscoverable, phone: phoneDiscoverable } });
      setMessage('Friend Discovery Preferences Saved.');
      await visibilityQuery.refetch();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Discovery Preferences Could Not Be Saved.');
    } finally { setSavingVisibility(false); }
  }

  return (
    <div className="space-y-5">
      <section className="glass-panel rounded-2xl p-5 sm:p-7">
        <h2 className="text-xl font-semibold">Find People</h2>
        <p className="mt-2 text-sm text-muted-foreground">Search Public Names And Usernames. Email And Phone Searches Only Work When The Account Owner Allows Them.</p>
        <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={(event) => { event.preventDefault(); setSubmittedSearch(searchText.trim()); }}>
          <input aria-label="Search People By Name, Username, Email, Or Phone" className="field min-w-0 flex-1 px-4 py-3" value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Name, Username, Email, Or Phone" maxLength={100} />
          <Button type="submit" disabled={searchText.trim().length < 2}><Search className="h-4 w-4"/>Search</Button>
        </form>
        {submittedSearch && <div className="mt-4 space-y-3">
          {peopleQuery.isLoading && <p className="text-sm text-muted-foreground">Searching...</p>}
          {peopleQuery.error && <p role="alert" className="text-sm text-destructive">People Could Not Be Found Right Now.</p>}
          {!peopleQuery.isLoading && !peopleQuery.error && !peopleQuery.data?.length && <p className="text-sm text-muted-foreground">No Matching Accounts Were Found Or The Account Is Not Discoverable By That Contact Detail.</p>}
          {peopleQuery.data?.map((profile) => <article key={profile.id} className="card-line flex flex-wrap items-center justify-between gap-3 rounded-xl p-3">
            <ProfileIdentity profile={profile}/>
            <FriendAction targetId={profile.id} relationship={relationshipFor(profile.id)}/>
          </article>)}
        </div>}
        <div className="mt-6 border-t border-glass-edge pt-4">
          <h3 className="font-semibold">Search Privacy</h3>
          <p className="mt-1 text-sm text-muted-foreground">These Settings Control Whether Other People Can Find Your Profile Using Your Exact Email Address Or Phone Number. Your Contact Details Are Never Shown In Search Results.</p>
          <label className="mt-3 flex items-center gap-3 text-sm"><input type="checkbox" checked={emailDiscoverable} onChange={(event) => setEmailDiscoverable(event.target.checked)}/>Allow Search By Email Address</label>
          <label className="mt-3 flex items-center gap-3 text-sm"><input type="checkbox" checked={phoneDiscoverable} onChange={(event) => setPhoneDiscoverable(event.target.checked)}/>Allow Search By Phone Number</label>
          <Button className="mt-4" size="sm" variant="outline" disabled={savingVisibility || visibilityQuery.isLoading} onClick={() => void saveVisibilitySettings()}>{savingVisibility ? 'Saving...' : 'Save Search Privacy'}</Button>
        </div>
      </section>
      <section className="glass-panel rounded-2xl p-5 sm:p-7">
        <h2 className="text-xl font-semibold">Friend Requests</h2>
        <div className="mt-4 space-y-3">
          {query.data?.incoming.map((request) => <div key={request.id} data-lift-row data-lift-row className="card-line rounded-xl p-4">
            <ProfileIdentity profile={request.profile} />
            <div className="mt-3 flex gap-2"><Button size="sm" onClick={() => void update(() => answer({ data: { id: request.id, accept: true } }))}><Check />Accept</Button><Button size="sm" variant="outline" onClick={() => void update(() => answer({ data: { id: request.id, accept: false } }))}><X />Decline</Button></div>
          </div>)}
          {!query.isLoading && !query.data?.incoming.length && <p className="text-sm text-muted-foreground">No Incoming Friend Requests.</p>}
        </div>
        {!!query.data?.outgoing.length && <div className="mt-6"><h3 className="font-semibold">Sent Requests</h3><div className="mt-3 space-y-3">{query.data.outgoing.map((request) => <div key={request.id} data-lift-row className="card-line flex flex-wrap items-center justify-between gap-3 rounded-xl p-4"><ProfileIdentity profile={request.profile} /><Button size="sm" variant="outline" onClick={() => void update(() => remove({ data: { id: request.id } }))}>Cancel Request</Button></div>)}</div></div>}
      </section>

      {incomingCalls.map((incoming) => {
        const caller = profileForCall(incoming);
        return caller ? <section key={incoming.id} className="glass-panel rounded-2xl border-gold/60 p-5"><ProfileIdentity profile={caller} /><p className="mt-3">Incoming {incoming.call_type === 'video' ? 'Video' : 'Voice'} Call</p><div className="mt-3 flex gap-2"><Button size="icon" aria-label={`Answer ${incoming.call_type} call from ${caller.name || caller.username}`} title="Answer Call" onClick={() => setCall({ friend: caller, initialCall: incoming, callType: incoming.call_type })}><Phone /></Button><DeclineCall id={incoming.id} onDone={() => void queryClient.invalidateQueries({ queryKey: ['friends'] })} /></div></section> : null;
      })}

      <section className="glass-panel rounded-2xl p-5 sm:p-7">
        <h2 className="text-xl font-semibold">Friends</h2>
        <p className="mt-2 text-sm text-muted-foreground">Accepted Friends Can Message, Share Photos, Videos, Links, And Call Each Other.</p>
        <div className="mt-4 space-y-3">
          {friends.map((item) => item.profile && <article key={item.id} className="card-line rounded-xl p-4">
            <ProfileIdentity profile={item.profile} />
            <div className="mt-3 flex flex-wrap gap-2"><Button size="icon" variant="outline" aria-label={`Message ${item.profile.name || item.profile.username}`} title="Message" onClick={() => { setSelected(item.profile); setCall(null); }}><MessageCircle /></Button><Button size="icon" variant="outline" aria-label={`Start Voice Call With ${item.profile.name || item.profile.username}`} title="Voice Call" onClick={() => setCall({ friend: item.profile!, callType: 'voice' })}><Phone /></Button><Button size="icon" variant="outline" aria-label={`Start Video Call With ${item.profile.name || item.profile.username}`} title="Video Call" onClick={() => setCall({ friend: item.profile!, callType: 'video' })}><Video /></Button><Button size="sm" variant="ghost" onClick={() => void update(() => remove({ data: { id: item.id } }))}>Remove Friend</Button></div>
          </article>)}
          {query.isLoading && <p>Loading Friends...</p>}
          {query.error && <p role="alert">Friends Could Not Be Loaded.</p>}
          {!query.isLoading && !query.error && !friends.length && <p className="text-sm text-muted-foreground">No Accepted Friends Yet. Add Friends From The Community Page.</p>}
        </div>
      </section>
      {message && <p role="status">{message}</p>}
      {call && <CallPanel key={`${call.friend.id}-${call.initialCall?.id ?? call.callType}`} userId={userId} friend={call.friend} {...(call.initialCall ? { initialCall: call.initialCall } : {})} callType={call.callType} onClose={() => { setCall(null); void queryClient.invalidateQueries({ queryKey: ['friends'] }); }} />}
      {selected && <ChatPanel key={selected.id} friend={selected} onClose={() => setSelected(null)} />}

    </div>
  );
}

function DeclineCall({ id, onDone }: { id: string; onDone: () => void }) {
  const respond = useServerFn(respondCall);
  return <Button size="icon" variant="outline" aria-label="Decline Call" title="Decline Call" onClick={() => void respond({ data: { id, action: 'decline', answer: null } }).then(onDone)}><X /></Button>;
}
