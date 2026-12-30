import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function useAccountRealtime(userId: string | undefined) {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!userId) return;
    const suffix = Math.random().toString(36).slice(2);
    const invalidate = (keys: string[]) => { void queryClient.invalidateQueries({ queryKey: keys }); };
    const channel = supabase.channel(`account-live-${userId}-${suffix}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `recipient_id=eq.${userId}` }, () => {
        invalidate(['messages']);
        invalidate(['friends']);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_requests', filter: `or=(requester_id.eq.${userId},addressee_id.eq.${userId})` }, () => invalidate(['friends']))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'call_sessions', filter: `or=(caller_id.eq.${userId},callee_id.eq.${userId})` }, () => invalidate(['friends']))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, () => invalidate(['notifications']))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profile_follows', filter: `follower_id=eq.${userId}` }, () => { invalidate(['profile-follows']); invalidate(['profile']); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profile_follows', filter: `following_id=eq.${userId}` }, () => { invalidate(['profile-follows']); invalidate(['profile']); })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${userId}` }, () => invalidate(['account-profile', userId]))
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [queryClient, userId]);
}
