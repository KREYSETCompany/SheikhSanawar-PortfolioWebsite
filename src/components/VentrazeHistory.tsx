import { useState } from "react";
import { Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { firstUserText, loadThreads, saveThreads, type Thread } from "@/lib/ventraze-store";

export function VentrazeHistory() {
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [summary, setSummary] = useState(false);
  const rows = (threads ?? []).map((t) => ({
    ...t,
    asked: t.messages.filter((m) => m.role === "user").length,
    replies: t.messages.filter((m) => m.role === "assistant").length,
    images: t.messages.flatMap((m) => m.parts).filter((p) => p.type === "tool-create_image").length,
  }));
  const sum = (k: "asked" | "replies" | "images") => rows.reduce((n, r) => n + r[k], 0);
  const asked = sum("asked"), replies = sum("replies"), images = sum("images");
  const since = rows.length ? new Date(Math.min(...rows.map((r) => r.updatedAt))).toLocaleDateString() : "";
  const max = Math.max(1, ...rows.map((r) => r.asked));
  const share = (asked / Math.max(1, asked + replies)) * 100;

  return (
    <div className="card-line mt-6 rounded-3xl p-5">
      <div className="flex items-center gap-2">
        <Button variant="outline" className="mr-auto rounded-full" onClick={() => { setThreads(threads ? null : loadThreads()); setSummary(false); }}>Ventraze - AI!</Button>
        {threads && <Button variant="outline" size="icon" className="rounded-full" aria-label="Summarise My Chats" title="Summarise" onClick={() => setSummary(!summary)}><Brain /></Button>}
      </div>
      {threads && <p className="mt-3 text-sm text-muted-foreground">These Chats Are Saved Only On This Device. Everyone Using This Browser Can See Them.</p>}
      {threads && !rows.length && <p className="mt-3">No Chats Yet.</p>}
      {summary && rows.length > 0 && (
        <div className="mt-4 space-y-4">
          <p>You Have {rows.length} Saved Chats. The Oldest Was Last Used On {since}.</p>
          <ul className="list-disc pl-5"><li>{asked} Messages Sent</li><li>{replies} Replies Received</li><li>{images} Image Requests</li></ul>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr><th>Chat</th><th>Messages</th><th>Images</th></tr></thead>
              <tbody>{rows.map((r) => <tr key={r.id}><td className="py-1">{r.title}</td><td>{r.asked}</td><td>{r.images}</td></tr>)}</tbody>
            </table>
          </div>
          <div role="img" aria-label="Bar Chart Of Messages In Each Chat" className="space-y-1">
            {rows.slice(0, 8).map((r) => <div key={r.id} className="h-3 rounded-full bg-primary" style={{ width: `${(r.asked / max) * 100}%` }} title={`${r.title}: ${r.asked}`} />)}
          </div>
          <div className="flex items-center gap-4">
            <div role="img" aria-label="Pie Chart Of Messages And Replies" className="h-24 w-24 shrink-0 rounded-full" style={{ background: `conic-gradient(#22d3ee ${share}%, #8b5cf6 0)` }} />
            <p className="text-sm">Blue: Your Messages<br />Violet: AI Replies</p>
          </div>
        </div>
      )}
      {threads && rows.map((r) => (
        <details key={r.id} className="mt-3 rounded-2xl bg-muted px-4 py-3">
          <summary className="cursor-pointer truncate">{r.title}</summary>
          <p className="mt-2 text-sm">You Started With: {firstUserText(r.messages) || "Nothing Yet"}</p>
          {r.messages.map((m) => <p key={m.id} className="mt-2 whitespace-pre-wrap break-words text-sm"><b>{m.role === "user" ? "You" : "Ventraze"}:</b> {m.parts.map((p) => (p.type === "text" ? p.text : "")).join("")}</p>)}
          <Button variant="ghost" className="mt-2" onClick={() => { const next = (threads ?? []).filter((t) => t.id !== r.id); saveThreads(next); setThreads(next); }}>Delete Chat</Button>
        </details>
      ))}
    </div>
  );
}
