import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ShieldCheck, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ConfirmAction } from '@/components/ConfirmAction';
import { ProfileIdentity } from '@/components/ProfileIdentity';
import { adminAction, getAdminOverview } from '@/lib/friends.functions';

export function AdminPanel() {
  const load = useServerFn(getAdminOverview);
  const act = useServerFn(adminAction);
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['admin-overview'], queryFn: () => load() });
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');

  async function remove(kind: 'delete_post' | 'delete_comment' | 'delete_account', id: string, label: string) {
    setBusy(`${kind}-${id}`);
    setMessage('');
    try {
      await act({ data: { kind, id } });
      await queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      await queryClient.invalidateQueries({ queryKey: ['blog'] });
      setMessage('The Selected Item Was Deleted.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'The Administrator Action Failed.'); }
    finally { setBusy(''); }
  }

  return (
    <section className="glass-panel rounded-2xl p-5 sm:p-7">
      <h2 className="flex items-center gap-3 text-xl font-semibold"><ShieldCheck className="h-5 w-5 text-gold" />Administrator Controls</h2>
      <p className="mt-2 text-sm text-muted-foreground">Owner-Only Moderation. Post And Comment Authors Receive A Legal-Documentation Notice When Their Content Is Removed.</p>
      {message && <p role="status" className="mt-4 text-sm">{message}</p>}
      {query.isLoading && <p className="mt-6">Loading Administrator Data...</p>}
      {query.error && <p role="alert" className="mt-6">Administrator Data Could Not Be Loaded.</p>}
      {query.data && <div className="mt-7 space-y-9">
        <section><h3 className="text-lg font-semibold">Blog Posts · {query.data.posts.length}</h3><div className="mt-3 space-y-3">{query.data.posts.map((post) => <article key={post.id} className="card-line rounded-xl p-4"><p className="font-semibold">{post.title}</p><div className="mt-2"><ProfileIdentity profile={post.author} /></div><ConfirmAction trigger={<Button className="mt-3" size="sm" variant="destructive" disabled={busy === `delete_post-${post.id}`}><Trash2 />Delete Post</Button>} title="Delete This Post?" description="This Action Cannot Be Undone." confirmLabel="Delete Post" onConfirm={() => void remove('delete_post', post.id, 'This Post')}/></article>)}</div></section>
        <section><h3 className="text-lg font-semibold">Comments · {query.data.comments.length}</h3><div className="mt-3 space-y-3">{query.data.comments.map((comment) => <article key={comment.id} className="card-line rounded-xl p-4"><p className="whitespace-pre-wrap break-words">{comment.body}</p><div className="mt-2"><ProfileIdentity profile={comment.author} /></div><ConfirmAction trigger={<Button className="mt-3" size="sm" variant="destructive" disabled={busy === `delete_comment-${comment.id}`}><Trash2 />Delete Comment</Button>} title="Delete This Comment?" description="This Action Cannot Be Undone." confirmLabel="Delete Comment" onConfirm={() => void remove('delete_comment', comment.id, 'This Comment')}/></article>)}</div></section>
        <section><h3 className="text-lg font-semibold">Accounts · {query.data.accounts.length}</h3><p className="mt-1 text-sm text-muted-foreground">Your Own Account And Other Owner Accounts Are Protected From This Control.</p><div className="mt-3 space-y-3">{query.data.accounts.map((account) => <article key={account.id} className="card-line rounded-xl p-4"><ProfileIdentity profile={account} /><ConfirmAction trigger={<Button className="mt-3" size="sm" variant="destructive" disabled={busy === `delete_account-${account.id}`}><Trash2 />Delete Account</Button>} title="Delete This Account?" description="This Permanently Removes The Account And Its Associated Data. This Action Cannot Be Undone." confirmLabel="Delete Account" onConfirm={() => void remove('delete_account', account.id, `${account.name}'s Account And All Associated Data`)}/></article>)}</div></section>
      </div>}
    </section>
  );
}
