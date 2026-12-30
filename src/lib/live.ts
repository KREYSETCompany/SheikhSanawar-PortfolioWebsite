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
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_requests', filter: `requester_id=eq.${userId}` }, () => invalidate(['friends']))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_requests', filter: `addressee_id=eq.${userId}` }, () => invalidate(['friends']))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'call_sessions', filter: `caller_id=eq.${userId}` }, () => invalidate(['friends']))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'call_sessions', filter: `callee_id=eq.${userId}` }, () => invalidate(['friends']))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, () => invalidate(['notifications']))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'account_activity', filter: `user_id=eq.${userId}` }, () => invalidate(['account-activity']))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profile_follows', filter: `follower_id=eq.${userId}` }, () => { invalidate(['profile-follows']); invalidate(['profile']); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profile_follows', filter: `following_id=eq.${userId}` }, () => { invalidate(['profile-follows']); invalidate(['profile']); })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${userId}` }, () => invalidate(['account-profile', userId]))
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [queryClient, userId]);
}

export function useProfileRealtime(profileId: string | undefined) {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!profileId) return;
    const channel = supabase.channel(`profile-live-${profileId}-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profile_follows', filter: `follower_id=eq.${profileId}` }, () => { void queryClient.invalidateQueries({ queryKey: ['profile-follows'] }); void queryClient.invalidateQueries({ queryKey: ['profile-follow-counts'] }); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profile_follows', filter: `following_id=eq.${profileId}` }, () => { void queryClient.invalidateQueries({ queryKey: ['profile-follows'] }); void queryClient.invalidateQueries({ queryKey: ['profile-follow-counts'] }); })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${profileId}` }, () => { void queryClient.invalidateQueries({ queryKey: ['profile'] }); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [profileId, queryClient]);
}
