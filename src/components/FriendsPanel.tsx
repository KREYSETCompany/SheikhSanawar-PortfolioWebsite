import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Check, MessageCircle, Phone, Video, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProfileIdentity } from '@/components/ProfileIdentity';
import { ChatPanel } from '@/components/ChatPanel';
import { CallPanel } from '@/components/CallPanel';
import { answerFriendRequest, getFriendData, removeFriendRequest, respondCall, type CallSession } from '@/lib/friends.functions';
import type { Profile } from '@/lib/community.functions';

export function FriendsPanel({ userId }: { userId: string }) {
  const load = useServerFn(getFriendData);
  const answer = useServerFn(answerFriendRequest);
  const remove = useServerFn(removeFriendRequest);
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['friends'], queryFn: () => load() });
  const [selected, setSelected] = useState<Profile | null>(null);
  const [call, setCall] = useState<{ friend: Profile; initialCall?: CallSession; callType: 'voice' | 'video' } | null>(null);
  const [message, setMessage] = useState('');

  async function update(action: () => Promise<unknown>) {
    setMessage('');
    try { await action(); await queryClient.invalidateQueries({ queryKey: ['friends'] }); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'The Request Could Not Be Updated.'); }
  }
  const friends = query.data?.friends ?? [];
  const incomingCalls = (query.data?.calls ?? []).filter((item) => item.callee_id === userId && item.status === 'ringing');
  const profileForCall = (call: CallSession) => friends.find((item) => item.profile?.id === call.caller_id)?.profile ?? null;

  return (
    <div className="space-y-5">
      <section className="glass-panel rounded-2xl p-5 sm:p-7">
        <h2 className="text-xl font-semibold">Friend Requests</h2>
        <div className="mt-4 space-y-3">
          {query.data?.incoming.map((request) => <div key={request.id} className="card-line rounded-xl p-4">
            <ProfileIdentity profile={request.profile} />
            <div className="mt-3 flex gap-2"><Button size="sm" onClick={() => void update(() => answer({ data: { id: request.id, accept: true } }))}><Check />Accept</Button><Button size="sm" variant="outline" onClick={() => void update(() => answer({ data: { id: request.id, accept: false } }))}><X />Decline</Button></div>
          </div>)}
          {!query.isLoading && !query.data?.incoming.length && <p className="text-sm text-muted-foreground">No Incoming Friend Requests.</p>}
        </div>
        {!!query.data?.outgoing.length && <div className="mt-6"><h3 className="font-semibold">Sent Requests</h3><div className="mt-3 space-y-3">{query.data.outgoing.map((request) => <div key={request.id} className="card-line flex flex-wrap items-center justify-between gap-3 rounded-xl p-4"><ProfileIdentity profile={request.profile} /><Button size="sm" variant="outline" onClick={() => void update(() => remove({ data: { id: request.id } }))}>Cancel Request</Button></div>)}</div></div>}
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
