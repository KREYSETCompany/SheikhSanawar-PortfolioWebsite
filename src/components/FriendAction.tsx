import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Check, MessageCircle, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/lib/account';
import { answerFriendRequest, getFriendData, sendFriendRequest, type Relationship } from '@/lib/friends.functions';

export function useFriendRelationships(enabled: boolean) {
  const load = useServerFn(getFriendData);
  const query = useQuery({ queryKey: ['friends'], queryFn: () => load(), enabled });
  const relationships = new Map<string, { status: Relationship; requestId: string }>();
  for (const group of [query.data?.friends ?? [], query.data?.incoming ?? [], query.data?.outgoing ?? []]) {
    for (const item of group) if (item.profile) relationships.set(item.profile.id, { status: item.status, requestId: item.id });
  }
  return relationships;
}

export function FriendAction({ targetId, relationship }: { targetId: string; relationship?: { status: Relationship; requestId: string } | undefined }) {
  const { user } = useAccount();
  const send = useServerFn(sendFriendRequest);
  const answer = useServerFn(answerFriendRequest);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  if (!user) return <Button asChild variant="outline" size="sm"><Link to="/auth"><UserPlus />Add Friend</Link></Button>;
  if (user.id === targetId) return null;

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setMessage('');
    try {
      await action();
      await queryClient.invalidateQueries({ queryKey: ['friends'] });
      await queryClient.invalidateQueries({ queryKey: ['account-activity'] });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The Friend Request Could Not Be Updated.');
    } finally {
      setBusy(false);
    }
  }

  const status = relationship?.status ?? 'none';
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {status === 'friends' ? <Button asChild variant="outline" size="sm"><Link to="/account"><MessageCircle />Message</Link></Button>
        : status === 'incoming' && relationship ? <Button variant="outline" size="sm" disabled={busy} onClick={() => void run(() => answer({ data: { id: relationship.requestId, accept: true } }))}><Check />Accept</Button>
        : status === 'outgoing' ? <Button variant="outline" size="sm" disabled>Requested</Button>
        : <Button variant="outline" size="sm" disabled={busy} onClick={() => void run(() => send({ data: { targetId } }))}><UserPlus />Add Friend</Button>}
      {message && <span role="status" className="text-xs">{message}</span>}
    </span>
  );
}
