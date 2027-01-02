import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { auth } from './community.server';
export type AnalyticsTotals = { type: 'post' | 'question' | 'answer'; items: number; views: number; seconds: number; likes: number; comments: number };
export type AnalyticsItem = Omit<AnalyticsTotals, 'items'> & { id: string; title: string; slug: string; created_at: string };
export type CreatorAnalytics = { items: AnalyticsItem[]; totals: AnalyticsTotals[]; totalItems: number; daily?: Array<{ date: string; views: number; seconds: number; likes: number; comments: number }> };
export const analyticsRange = z.object({ from: z.string().datetime(), to: z.string().datetime(), offset: z.number().int().min(0).max(100000).default(0) }).strict().refine(d => Date.parse(d.to) > Date.parse(d.from) && Date.parse(d.to) - Date.parse(d.from) <= 366 * 86400000, 'Choose a date range of up to one year.');
export const getCreatorAnalytics = createServerFn({ method: 'GET' }).inputValidator((v: unknown) => analyticsRange.parse(v)).handler(async ({ data }): Promise<CreatorAnalytics> => {
  const user = await auth();
  setResponseHeader('Cache-Control', 'private, no-store');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const result = await supabaseAdmin.rpc('creator_analytics', { p_owner: user.id, p_from: data.from, p_to: data.to, p_offset: data.offset });
  if (result.error) throw new Error('Your analytics could not be loaded.');
  return result.data as unknown as CreatorAnalytics;
});
