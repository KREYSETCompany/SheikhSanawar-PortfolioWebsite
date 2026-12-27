import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Paperclip, Send, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getMessages, sendChatMessage } from '@/lib/friends.functions';
import type { Profile } from '@/lib/community.functions';
import { supabase } from '@/integrations/supabase/client';

function MessageText({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return <p className="whitespace-pre-wrap break-words">{parts.map((part, index) => /^https?:\/\//.test(part) ? <a key={index} href={part} target="_blank" rel="noreferrer" className="underline">{part}</a> : part)}</p>;
}

export function ChatPanel({ friend, onClose }: { friend: Profile; onClose: () => void }) {
  const load = useServerFn(getMessages);
  const send = useServerFn(sendChatMessage);
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ['messages', friend.id], queryFn: () => load({ data: { otherId: friend.id } }) });
  const [content, setContent] = useState('');
  const [attachment, setAttachment] = useState<{ path: string; type: 'image' | 'video'; name: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [query.data?.length]);

  async function upload(file?: File) {
    if (!file) return;
    const type = file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : null;
    if (!type || file.type === 'image/svg+xml' || file.size === 0 || file.size > 50 * 1024 * 1024) { setError('Choose A Photo Or Video Up To 50 MB.'); return; }
    setBusy(true);
    setError('');
    const extension = file.name.split('.').pop()?.replace(/[^A-Za-z0-9]/g, '') || 'bin';
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Please Sign In Again.');
      const filePath = `${user.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from('friend-media').upload(filePath, file);
      if (uploadError) throw uploadError;
      setAttachment({ path: filePath, type, name: file.name });
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'The Attachment Could Not Be Uploaded.'); }
    finally { setBusy(false); }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!content.trim() && !attachment) return;
    setBusy(true);
    setError('');
    try {
      await send({ data: { recipientId: friend.id, content, attachmentPath: attachment?.path ?? null, attachmentType: attachment?.type ?? null } });
      setContent('');
      setAttachment(null);
      await queryClient.invalidateQueries({ queryKey: ['messages', friend.id] });
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'The Message Could Not Be Sent.'); }
    finally { setBusy(false); }
  }

  return (
    <section className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-background p-4" aria-label={`Chat With ${friend.name}`}>
      <div className="flex items-center justify-between gap-3"><h3 className="text-xl font-semibold">Chat With {friend.name}</h3><button type="button" className="btn-3d rounded-full px-4 py-2" onClick={onClose}>Close</button></div>
      <div className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1" aria-live="polite">
        {query.isLoading && <p>Loading Messages...</p>}
        {query.error && <p role="alert">Messages Could Not Be Loaded.</p>}
        {!query.isLoading && !query.error && !query.data?.length && <p className="text-sm text-muted-foreground">No Messages Yet. Say Hello.</p>}
        {query.data?.map((message) => <article key={message.id} className={`max-w-[88%] rounded-2xl border border-glass-edge px-4 py-3 ${message.sender_id === friend.id ? 'mr-auto bg-muted' : 'ml-auto bg-card'}`}>
          {message.attachment_url && message.attachment_type === 'image' && <img src={message.attachment_url} alt="Shared Photo" loading="lazy" className="mb-2 max-h-80 rounded-xl object-contain" />}
          {message.attachment_url && message.attachment_type === 'video' && <video src={message.attachment_url} controls preload="metadata" className="mb-2 max-h-80 rounded-xl" />}
          {message.content && <MessageText text={message.content} />}
          <p className="mt-1 text-xs text-muted-foreground">{new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
        </article>)}
        <div ref={end} />
      </div>
      {attachment && <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-muted px-3 py-2 text-sm"><span className="truncate">{attachment.name}</span><Button type="button" variant="ghost" size="icon" aria-label="Remove Attachment" onClick={() => setAttachment(null)}><X /></Button></div>}
      <form className="mt-4 space-y-3" onSubmit={(event) => void submit(event)}>
        <textarea aria-label={`Message ${friend.name}`} placeholder="Write A Message Or Paste A Link" className="field min-h-20 w-full px-4 py-3" maxLength={5000} value={content} onChange={(event) => setContent(event.target.value)} />
        <div className="flex flex-wrap items-center gap-2">
          <label className="btn-3d inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2"><Paperclip className="h-4 w-4" />Photo Or Video<input aria-label="Message Photo Or Video" type="file" accept="image/*,video/*" className="sr-only" disabled={busy} onChange={(event) => void upload(event.target.files?.[0])} /></label>
          <Button type="submit" disabled={busy || (!content.trim() && !attachment)}><Send />{busy ? 'Please Wait...' : 'Send'}</Button>
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </form>
    </section>
  );
}
