import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { auth } from './community.server';
import { groupByDay, type DailyEvent } from './analytics-daily';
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
  const analytics = result.data as unknown as CreatorAnalytics;

  // Every Query Below Is Limited To Content Written By The Signed-In User.
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabaseAdmin as any;
    const all = async <T>(build: () => any): Promise<T[]> => { // eslint-disable-line @typescript-eslint/no-explicit-any
      const rows: T[] = [];
      for (let from = 0; ; from += 1000) {
        const { data: page, error } = await build().range(from, from + 999);
        if (error) throw error;
        rows.push(...(page as T[]));
        if (page.length < 1000) return rows;
      }
    };
    const events: DailyEvent[] = [];
    for (const [type, table] of [['post', 'blog_posts'], ['question', 'questions'], ['answer', 'question_answers']] as const) {
      const ids = (await all<{ id: string }>(() => db.from(table).select('id').eq('author_id', user.id).order('id'))).map((r) => r.id);
      for (let i = 0; i < ids.length; i += 100) {
        const some = ids.slice(i, i + 100);
        const inRange = (name: string, columns: string) => db.from(name).select(columns).gte('created_at', data.from).lt('created_at', data.to).order('created_at');
        const seen = await all<{ created_at: string; event_type: string; dwell_seconds: number }>(() => inRange('content_engagement', 'created_at,event_type,dwell_seconds').eq('content_type', type).in('content_id', some));
        for (const e of seen) events.push({ created_at: e.created_at, views: e.event_type === 'view' ? 1 : 0, seconds: e.event_type === 'dwell' ? e.dwell_seconds : 0 });
        for (const [kind, name] of [['likes', type === 'post' ? 'post_likes' : 'content_likes'], ['comments', type === 'post' ? 'post_comments' : 'content_comments']] as const) {
          const rows = await all<{ created_at: string }>(() => type === 'post' ? inRange(name, 'created_at').in('post_id', some) : inRange(name, 'created_at').eq('content_type', type).in('content_id', some));
          for (const r of rows) events.push({ created_at: r.created_at, [kind]: 1 });
        }
      }
    }
    analytics.daily = groupByDay(events);
  } catch (error) {
    console.error('Daily analytics failed', error);
  }
  return analytics;
});
