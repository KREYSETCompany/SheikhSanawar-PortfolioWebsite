import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { Clock3, Eye, Heart, MessageCircle, TrendingUp } from 'lucide-react';
import { getCreatorAnalytics } from '@/lib/analytics.functions';
import { useAccount } from '@/lib/account';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';

const TYPES = [{ id: 'post', label: 'Posts' }, { id: 'question', label: 'Questions' }, { id: 'answer', label: 'Answers' }] as const;
function duration(seconds: number) {
  const value = Math.max(0, Math.floor(seconds || 0));
  return value < 60 ? `${value}s` : `${Math.floor(value / 60)}m ${value % 60 ? `${value % 60}s` : ''}`.trim();
}
function Metric({ icon: Icon, label, value }: { icon: typeof Eye; label: string; value: string }) {
  return <div className="min-w-0 rounded-2xl border border-border bg-background/55 p-4"><div className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><Icon className="h-4 w-4 shrink-0" />{label}</div><p className="mt-2 break-words text-2xl font-semibold tabular-nums">{value}</p></div>;
}
export function AnalyticsPanel() {
  const { user } = useAccount();
  const [from, setFrom] = useState(() => new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10));
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [offset, setOffset] = useState(0);
  const [chartMetric, setChartMetric] = useState<'views' | 'likes' | 'comments' | 'seconds'>('views');
  const load = useServerFn(getCreatorAnalytics);
  const start = new Date(`${from}T00:00:00Z`).getTime();
  const end = new Date(`${to}T00:00:00Z`).getTime() + 86400000;
  const valid = Number.isFinite(start) && Number.isFinite(end) && end > start && end - start <= 366 * 86400000;
  const query = useQuery({ queryKey: ['creator-analytics', user?.id, from, to, offset], queryFn: () => load({ data: { from: new Date(start).toISOString(), to: new Date(end).toISOString(), offset } }), enabled: !!user && valid, refetchInterval: 30000, refetchIntervalInBackground: false, refetchOnWindowFocus: true });
  const totals = useMemo(() => (query.data?.totals ?? []).reduce((sum, item) => ({ items: sum.items + item.items, views: sum.views + item.views, likes: sum.likes + item.likes, comments: sum.comments + item.comments, seconds: sum.seconds + item.seconds }), { items: 0, views: 0, likes: 0, comments: 0, seconds: 0 }), [query.data]);
  return <section className="min-w-0 space-y-5">
    <div className="glass-panel space-y-4 rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-2xl font-semibold">Creator Analytics</h2><p className="mt-1 text-sm text-muted-foreground">Performance Of Your Posts, Questions, And Answers.</p></div><button type="button" onClick={() => void query.refetch()} disabled={query.isFetching || !valid} className="btn-3d rounded-xl px-4 py-2 text-sm disabled:opacity-50">{query.isFetching ? 'Refreshing…' : 'Refresh'}</button></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="min-w-0 space-y-1 text-sm"><span className="font-medium">From</span><input aria-label="Analytics From" type="date" value={from} max={to} onChange={e => { setFrom(e.target.value); setOffset(0); }} className="field block min-h-11 w-full min-w-0 px-3 py-2" /></label>
        <label className="min-w-0 space-y-1 text-sm"><span className="font-medium">To</span><input aria-label="Analytics To" type="date" value={to} min={from} max={new Date().toISOString().slice(0,10)} onChange={e => { setTo(e.target.value); setOffset(0); }} className="field block min-h-11 w-full min-w-0 px-3 py-2" /></label>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">Views And Reading Time Are Recorded From Supported Activity. Likes And Comments Show Interactions Still Present In The Selected Date Range. Visitor Identities Are Not Displayed.</p>
    </div>
    {!valid && <p role="alert" className="rounded-xl border border-destructive/40 p-4 text-sm">Choose A Valid Date Range Of Up To One Year.</p>}
    {query.isLoading && <div role="status" className="glass-panel rounded-2xl p-8 text-center text-sm text-muted-foreground">Loading Your Analytics…</div>}
    {query.error && <div role="alert" className="rounded-2xl border border-destructive/40 p-4 text-sm">Analytics Could Not Be Loaded. {query.error.message}</div>}
    {query.data && <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4"><Metric icon={Eye} label="Views" value={totals.views.toLocaleString()} /><Metric icon={Heart} label="Likes" value={totals.likes.toLocaleString()} /><Metric icon={MessageCircle} label="Comments" value={totals.comments.toLocaleString()} /><Metric icon={Clock3} label="Time Spent" value={duration(totals.seconds)} /></div>
      <section className="glass-panel min-w-0 rounded-2xl p-4 sm:p-6" aria-label="Analytics Activity Graph">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><h3 className="flex items-center gap-2 text-lg font-semibold"><TrendingUp className="h-5 w-5"/>Daily Activity</h3><p className="mt-1 text-xs text-muted-foreground">Your Content Performance Across The Selected Date Range.</p></div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"><span className="h-2 w-2 rounded-full bg-emerald-500"/>Auto-Refresh · 30s</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Choose Analytics Graph Metric">
          {([{ id: 'views', label: 'Views' }, { id: 'likes', label: 'Likes' }, { id: 'comments', label: 'Comments' }, { id: 'seconds', label: 'Time Spent' }] as const).map((option) => (
            <button key={option.id} type="button" aria-pressed={chartMetric === option.id} onClick={() => setChartMetric(option.id)} className={chartMetric === option.id ? "rounded-full border border-primary bg-primary/10 px-3 py-1.5 text-xs font-semibold" : "rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted"}>{option.label}</button>
          ))}
        </div>
        {query.data.daily?.length ? <div className="mt-5">
          <div className="flex h-36 items-end gap-1.5 border-b border-border pb-1 sm:gap-2">
            {query.data.daily.map((point) => {
              const value = point[chartMetric];
              const peak = Math.max(1, ...query.data.daily.map((item) => item[chartMetric]));
              const height = value > 0 ? Math.max(5, (value / peak) * 100) : 2;
              const shown = chartMetric === 'seconds' ? duration(value) : value.toLocaleString();
              return <div key={point.date} className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${point.date}: ${shown} ${chartMetric === 'seconds' ? '' : chartMetric}`}>
                <span className="hidden text-[10px] tabular-nums text-muted-foreground group-hover:block">{chartMetric === 'seconds' ? value + 's' : value}</span>
                <div className="w-full max-w-7 rounded-t-md bg-primary/80 transition-[height] duration-500 group-hover:bg-primary" style={{ height: `${height}%` }} />
              </div>;
            })}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-muted-foreground"><span>{query.data.daily[0]?.date}</span><span>{query.data.daily.at(-1)?.date}</span></div>
        </div> : <div className="mt-5 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">No Activity In This Date Range Yet.</div>}
      </section>
      <Tabs defaultValue="post" className="min-w-0">
        <TabsList aria-label="Analytics Content Type" className="flex h-auto w-full max-w-full items-center justify-start gap-1 overflow-x-auto rounded-xl p-1 [scrollbar-width:thin]">{TYPES.map(type => <TabsTrigger key={type.id} value={type.id} className="min-h-11 min-w-[6rem] shrink-0 px-4">{type.label}</TabsTrigger>)}</TabsList>
        {TYPES.map(type => {
          const total = query.data.totals.find(item => item.type === type.id);
          const rows = query.data.items.filter(item => item.type === type.id);
          return <TabsContent key={type.id} value={type.id} className="mt-4 min-w-0 space-y-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[['Items',total?.items ?? 0],['Views',total?.views ?? 0],['Likes',total?.likes ?? 0],['Comments',total?.comments ?? 0]].map(([label,value]) => <div key={label} className="rounded-xl border border-border p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-lg font-semibold tabular-nums">{value}</p></div>)}</div>
            {rows.length === 0 ? <div className="card-line rounded-2xl p-7 text-center"><p className="font-medium">No {type.label.toLowerCase()} Found</p><p className="mt-1 text-sm text-muted-foreground">Try A Different Date Range Or Check Another Content Tab.</p></div> : rows.map(row => <article key={row.id} className="card-line min-w-0 space-y-3 rounded-2xl p-4"><div className="flex min-w-0 items-start justify-between gap-3"><Link to={type.id === 'post' ? '/blog/$slug' : '/questions/$slug'} params={{ slug: row.slug }} hash={type.id === 'answer' ? `answer-${row.id}` : ''} className="min-w-0 flex-1 break-words font-semibold underline decoration-muted-foreground/50 underline-offset-4 hover:decoration-foreground">{row.title}</Link><span className="shrink-0 rounded-full border border-border px-2 py-1 text-xs text-muted-foreground">{type.label.slice(0,-1)}</span></div><div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4"><span><strong className="tabular-nums">{row.views}</strong> Views</span><span><strong className="tabular-nums">{row.likes}</strong> Likes</span><span><strong className="tabular-nums">{row.comments}</strong> Comments</span><span><strong className="tabular-nums">{duration(row.seconds)}</strong> Time</span></div></article>)}
          </TabsContent>;
        })}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><span className="text-xs text-muted-foreground">Page {Math.floor(offset / 50) + 1} · {query.data.totalItems} Items</span><div className="flex gap-2"><button type="button" className="btn-3d min-h-10 rounded-xl px-4 text-sm disabled:opacity-40" disabled={!offset || query.isFetching} onClick={() => setOffset(Math.max(0, offset - 50))}>Previous</button><button type="button" className="btn-3d min-h-10 rounded-xl px-4 text-sm disabled:opacity-40" disabled={offset + 50 >= query.data.totalItems || query.isFetching} onClick={() => setOffset(offset + 50)}>Next</button></div></div>
      </Tabs>
    </>}
  </section>;
}
