import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { getCreatorAnalytics } from '@/lib/analytics.functions';
import { useAccount } from '@/lib/account';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { Button } from './ui/button';
export function AnalyticsPanel() {
  const { user } = useAccount();
  const [from, setFrom] = useState(() => new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10));
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [offset, setOffset] = useState(0);
  const load = useServerFn(getCreatorAnalytics);
  const start = new Date(`${from}T00:00:00Z`).getTime();
  const end = new Date(`${to}T00:00:00Z`).getTime() + 86400000;
  const valid = Number.isFinite(start) && Number.isFinite(end) && end > start && end - start <= 366 * 86400000;
  const query = useQuery({ queryKey: ['creator-analytics', user?.id, from, to, offset], queryFn: () => load({ data: { from: new Date(start).toISOString(), to: new Date(end).toISOString(), offset } }), enabled: !!user && valid });
  return <section className="glass-panel space-y-5 rounded-2xl p-5">
    <h2 className="text-2xl font-semibold">Your Analytics</h2>
    <div className="flex flex-wrap gap-3">
      <label>From (UTC)<input aria-label="Analytics From" type="date" value={from} onChange={e => { setFrom(e.target.value); setOffset(0); }} className="field ml-2 px-3 py-2" /></label>
      <label>To (UTC)<input aria-label="Analytics To" type="date" value={to} onChange={e => { setTo(e.target.value); setOffset(0); }} className="field ml-2 px-3 py-2" /></label>
    </div>
    <p className="text-sm text-muted-foreground">Recorded views and visible reading time; likes and comments still present, created in this date range. Deleted reactions cannot be reconstructed. No private visitor identities are shown.</p>
    {!valid && <p role="alert">Choose a valid date range of up to one year.</p>}
    {query.isLoading && <p role="status">Loading analytics…</p>}
    {query.error && <p role="alert">{query.error.message}</p>}
    {query.data && <Tabs defaultValue="post">
      <TabsList className="grid w-full grid-cols-3"><TabsTrigger value="post">Posts</TabsTrigger><TabsTrigger value="question">Questions</TabsTrigger><TabsTrigger value="answer">Answers</TabsTrigger></TabsList>
      {(['post', 'question', 'answer'] as const).map(type => {
        const total = query.data.totals.find(t => t.type === type);
        const rows = query.data.items.filter(t => t.type === type);
        return <TabsContent key={type} value={type} className="space-y-3">
          <p className="rounded-xl border p-4">{total?.items ?? 0} items · {total?.views ?? 0} views · {total?.likes ?? 0} likes · {total?.comments ?? 0} comments · {total?.seconds ?? 0}s time spent</p>
          {!rows.length && <p>No items in this section on this page.</p>}
          {rows.map(row => <article key={row.id} className="card-line rounded-xl p-4">
            <Link to={type === 'post' ? '/blog/$slug' : '/questions/$slug'} params={{ slug: row.slug }} hash={type === 'answer' ? `answer-${row.id}` : ''} className="font-semibold underline">{row.title}</Link>
            <p className="mt-2 text-sm">{row.views} views · {row.likes} likes · {row.comments} comments · {row.seconds}s time spent</p>
          </article>)}
        </TabsContent>;
      })}
      <div className="mt-5 flex items-center justify-between"><Button variant="outline" disabled={!offset} onClick={() => setOffset(Math.max(0, offset - 50))}>Previous</Button><span>Page {Math.floor(offset / 50) + 1} · {query.data.totalItems} items</span><Button variant="outline" disabled={offset + 50 >= query.data.totalItems} onClick={() => setOffset(offset + 50)}>Next</Button></div>
    </Tabs>}
  </section>;
}
