import { supabase } from '@/integrations/supabase/client';
import { Link } from '@tanstack/react-router';
import { useAccount } from '@/lib/account';
import type { Quota } from '@/lib/guest-quota';
import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { History, Pencil, Plus, Search, Trash2, X, Maximize2, Minimize2 } from "lucide-react";
import mark from "@/assets/ventraze-mark.png";
import { ConfirmAction } from "@/components/ConfirmAction";
import { Conversation, ConversationContent, ConversationEmptyState, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import { PromptInput, PromptInputFooter, PromptInputSubmit, PromptInputTextarea } from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { loadThreads, newThread, saveThreads, withMessages, type Thread } from "@/lib/ventraze-store";

const suggestions = ["Who Is Sheikh Sanawar?", "Tell Me About KREYSET", "Write A Hello World Code In Python"];

function ChatWindow({ thread, onChange }: { thread: Thread; onChange: (t: Thread) => void }) {
  const { user } = useAccount();
  const [quota, setQuota] = useState<Quota | null>(null);
  const [quotaError, setQuotaError] = useState('');
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/ventraze", headers: async () => {
    const { data } = await supabase.auth.getSession();
    return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
  } }), []);
  const [failure, setFailure] = useState("");
  const { messages, sendMessage, status, stop } = useChat({
    id: thread.id, messages: thread.messages, transport,
    onError: (e) => {
      let msg = e.message;
      try { msg = (JSON.parse(e.message) as { error?: string }).error ?? msg; } catch { /* Plain Text */ }
      setFailure(/credit|402/i.test(msg) ? "Ventraze - AI! Has Reached Its Usage Limit For Now. Please Try Again Later."
        : /429|rate/i.test(msg) ? "Too Many Messages Right Now. Please Wait A Moment And Try Again."
        : msg || "Ventraze - AI! Could Not Reply Right Now. Please Try Again.");
    },
  });
  useEffect(() => {
    let active = true;
    async function refresh() {
      const { data } = await supabase.auth.getSession();
      const response = await fetch('/api/ventraze', { headers: data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {}, cache: 'no-store' });
      if (!response.ok) throw new Error('Guest usage is temporarily unavailable.');
      const result = await response.json() as { message: Quota | null };
      if (active) { setQuota(result.message); setQuotaError(''); }
    }
    void refresh().catch(e => { if (active) setQuotaError(String(e.message)); });
    const onFocus = () => { void refresh().catch(() => {}); };
    window.addEventListener('focus', onFocus);
    return () => { active = false; window.removeEventListener('focus', onFocus); };
  }, [status, user?.id]);
  const busy = status === "submitted" || status === "streaming";
  const latest = useRef(thread);
  latest.current = thread;
  useEffect(() => {
    if (status === "ready" || status === "error") {
      if (messages.length !== latest.current.messages.length || messages !== latest.current.messages) onChange(withMessages(latest.current, messages));
    }
  }, [messages, status, onChange]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || busy || (!user && (!quota || quota.remaining === 0))) return;
    setFailure("");
    void sendMessage({ text: t });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Conversation className="min-h-0 flex-1">
        <ConversationContent className="gap-6 px-5 py-6">
          {messages.length === 0 ? (
            <ConversationEmptyState title="" description="">
              <img src={mark} alt="" className="h-16 w-16 dark:invert" />
              <p className="mt-4 font-serif text-2xl font-bold">Hello, I Am Ventraze - AI!</p>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">Ask About The Website, Codes, And Links.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {suggestions.map((s) => <button key={s} onClick={() => send(s)} className="btn-3d rounded-full px-4 py-2 text-sm">{s}</button>)}
              </div>
            </ConversationEmptyState>
          ) : messages.map((m) => (
            <Message key={m.id} from={m.role}>
              <div className="flex max-w-full flex-col gap-2">
                {m.parts.map((p, i) => p.type === "text"
                  ? <MessageContent key={i} className="text-base group-[.is-user]:rounded-2xl group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground">{m.role === "assistant" ? <MessageResponse>{p.text}</MessageResponse> : <p className="whitespace-pre-wrap">{p.text}</p>}</MessageContent>
                  : p.type === "tool-create_image"
                    ? <div key={i} className="w-full rounded-2xl border border-glass-edge bg-card p-2">
                      <p className="px-2 pb-2 text-xs font-medium text-muted-foreground">Generated Media</p>
                      {p.state === "output-available" && p.output && typeof p.output === "object" && "image" in p.output
                        ? <a href={String(p.output.image)} download="ventraze-image.png"><img src={String(p.output.image)} alt="Image Created By Ventraze - AI!" className="w-full rounded-xl" /></a>
                        : p.state === "output-available" || p.state === "output-error" ? <p className="px-2 py-3 text-sm text-destructive">{p.state === "output-available" && p.output && typeof p.output === "object" && "error" in p.output && /Safety/.test(String(p.output.error)) ? "This Image Was Blocked By The Safety Filter. Try A Different Description." : p.state === "output-available" && p.output && typeof p.output === "object" && "error" in p.output && /Credits|Busy/.test(String(p.output.error)) ? String(p.output.error) : "The Image Could Not Be Created."}</p>
                        : <Shimmer className="px-2 py-3 text-sm">Creating Image...</Shimmer>}
                    </div>
                    : null)}
              </div>
            </Message>
          ))}
          {status === "submitted" && <Shimmer className="text-sm">Thinking...</Shimmer>}
          {failure && <p role="alert" className="rounded-2xl border-[1.5px] border-destructive px-4 py-3 text-sm text-destructive">{failure}</p>}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <div className="ventraze-composer border-t-2 border-ink bg-background p-3">
        <PromptInput onSubmit={({ text }) => send(text)} className="field overflow-hidden">
          <PromptInputTextarea placeholder="Message Ventraze - AI!" maxLength={4000} className="text-base" />
          <PromptInputFooter className="justify-end">
            <PromptInputSubmit status={status} onStop={stop} aria-label={busy ? "Stop" : "Send"} />
          </PromptInputFooter>
        </PromptInput>
        {!user && <div className="mt-2 text-center text-sm" role="status">
          {quota ? <p>{quota.remaining} of 8 guest messages remaining · rolling 24 hours</p> : <p>{quotaError || 'Checking guest usage…'}</p>}
          {quota?.remaining === 0 && <p><Link to="/auth" className="underline">Sign In Or Register</Link> to continue. {quota.resetAt && <>Next use available {new Date(quota.resetAt).toLocaleString()}.</>}</p>}
        </div>}
        <p className="mt-2 text-center text-xs text-muted-foreground">Image generation is not available on this website yet.</p>
        <p className="mt-2 text-center text-[0.7rem] text-muted-foreground">Text Chat Preview · AI Can Make Mistakes · Chats Are Saved On This Device Only</p>
      </div>
    </div>
  );
}

export default function VentrazePanel({ onClose }: { onClose: () => void }) {
  const [full, setFull] = useState(false);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [view, setView] = useState<"chat" | "history">("chat");
  const [query, setQuery] = useState("");
  const [renaming, setRenaming] = useState<{ id: string; value: string } | null>(null);

  useEffect(() => {
    const saved = loadThreads();
    const first = saved[0] && saved[0].messages.length === 0 ? saved[0] : newThread();
    const list = saved[0] === first ? saved : [first, ...saved];
    setThreads(list); setActiveId(first.id);
  }, []);
  useEffect(() => { if (threads.length) saveThreads(threads.filter((t) => t.messages.length > 0)); }, [threads]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  const active = threads.find((t) => t.id === activeId);
  const update = useMemo(() => (t: Thread) => setThreads((all) => [t, ...all.filter((x) => x.id !== t.id)]), []);
  const startNew = () => {
    const empty = threads.find((t) => t.messages.length === 0);
    const t = empty ?? newThread();
    if (!empty) setThreads((all) => [t, ...all]);
    setActiveId(t.id); setView("chat");
  };
  const remove = (id: string) => {
    const rest = threads.filter((t) => t.id !== id);
    // Persist The Deletion Immediately So A Stale Render Or Reload Cannot Restore The Chat.
    saveThreads(rest.filter((t) => t.messages.length > 0));
    if (id === activeId) { const t = newThread(); setThreads([t, ...rest]); setActiveId(t.id); } else setThreads(rest);
  };
  const saveRename = () => {
    if (!renaming) return;
    const v = renaming.value.trim().slice(0, 60);
    if (v) setThreads((all) => all.map((t) => (t.id === renaming.id ? { ...t, title: v, manualTitle: true } : t)));
    setRenaming(null);
  };
  const history = threads.filter((t) => t.messages.length > 0 && t.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className={`ventraze-shell fixed inset-0 z-[60] flex flex-col bg-background ${full ? "" : "sm:inset-auto sm:bottom-4 sm:right-4 sm:h-[min(42rem,calc(100vh-2rem))] sm:w-[26rem] sm:rounded-3xl sm:card-ink sm:overflow-hidden"}`}
      role="dialog" aria-label="Ventraze - AI!">
      <div className="ventraze-header header-bar flex h-[3.6rem] shrink-0 items-center gap-3 px-4">
        <img src={mark} alt="" className="h-8 w-8 dark:invert" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-serif text-lg font-bold leading-tight">Ventraze - AI!</p>
          <p className="truncate text-[0.7rem] text-muted-foreground">Beta · By KREYSET</p>
        </div>
        <button onClick={() => setView(view === "chat" ? "history" : "chat")} aria-label="Chat History" aria-pressed={view === "history"} className="btn-3d grid h-9 w-9 place-items-center rounded-full"><History className="h-4 w-4" /></button>
        <button onClick={startNew} aria-label="New Chat" className="btn-3d grid h-9 w-9 place-items-center rounded-full"><Plus className="h-4 w-4" /></button>
        <button onClick={() => setFull(!full)} aria-label={full ? "Exit Full Screen" : "Full Screen"} className="btn-3d hidden h-9 w-9 place-items-center rounded-full sm:grid">{full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}</button>
        <button onClick={onClose} aria-label="Close Ventraze - AI!" className="btn-3d grid h-9 w-9 place-items-center rounded-full"><X className="h-4 w-4" /></button>
      </div>

      {view === "history" ? (
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
          <label className="field flex items-center gap-2 px-4 py-2.5">
            <Search className="h-4 w-4 shrink-0" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Chats" aria-label="Search Chats" className="w-full bg-transparent text-base outline-none" />
          </label>
          {history.length === 0 && <p className="mt-8 text-center text-sm text-muted-foreground">{query ? "No Chats Match Your Search." : "No Saved Chats Yet."}</p>}
          <ul className="mt-4 space-y-2">
            {history.map((t) => (
              <li key={t.id} className={`flex items-center gap-2 rounded-2xl px-3 py-2 ${t.id === activeId ? "bg-muted" : ""}`}>
                {renaming?.id === t.id ? (
                  <input autoFocus value={renaming.value} onChange={(e) => setRenaming({ id: t.id, value: e.target.value })}
                    onBlur={saveRename} onKeyDown={(e) => { if (e.key === "Enter") saveRename(); if (e.key === "Escape") setRenaming(null); }}
                    aria-label="Chat Name" maxLength={60} className="field min-w-0 flex-1 px-3 py-1.5 text-base" />
                ) : (
                  <button onClick={() => { setActiveId(t.id); setView("chat"); }} className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-base">{t.title}</span>
                    <span className="block text-xs text-muted-foreground">{new Date(t.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </button>
                )}
                <button onClick={() => setRenaming({ id: t.id, value: t.title })} aria-label={`Rename ${t.title}`} className="grid h-8 w-8 place-items-center rounded-lg"><Pencil className="h-4 w-4" /></button>
                <ConfirmAction trigger={<button aria-label={`Delete ${t.title}`} className="grid h-8 w-8 place-items-center rounded-lg text-destructive"><Trash2 className="h-4 w-4" /></button>} title="Delete This Chat?" description="This Action Cannot Be Undone." confirmLabel="Delete Chat" onConfirm={() => remove(t.id)}/>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-xs text-muted-foreground">Chats Are Kept In This Browser Only. They Are Not Uploaded Or Synced, And Clearing Your Browser Data Removes Them.</p>
        </div>
      ) : active ? (
        <ChatWindow key={active.id} thread={active} onChange={update} />
      ) : null}
    </div>
  );
}
