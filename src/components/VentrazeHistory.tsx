import { useState } from "react";
import { Brain, Download, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { firstUserText, loadThreads, saveThreads, type Thread } from "@/lib/ventraze-store";

const readList = (k: string): string[] => { try { return JSON.parse(localStorage.getItem(k) ?? "[]"); } catch { return []; } };

export function VentrazeHistory() {
  const [threads, setThreads] = useState<Thread[] | null>(() => loadThreads());
  const [summary, setSummary] = useState(false);
  const [format, setFormat] = useState("Mix");
  const [memories, setMemories] = useState<string[]>(() => readList("ss-ventraze-memories"));
  const [memory, setMemory] = useState("");
  const [limit, setLimit] = useState(() => Number(typeof window === "undefined" ? 0 : localStorage.getItem("ss-screen-limit")) || 0);
  const show = (f: string) => format === f || format === "Mix";
  const keep = (next: string[]) => { setMemories(next); localStorage.setItem("ss-ventraze-memories", JSON.stringify(next)); };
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
        <h2 className="mr-auto text-xl font-semibold">Ventraze - AI!</h2>
        <Button variant="outline" size="icon" className="rounded-full" aria-label="Summarise My Chats" title="Summarise" onClick={() => setSummary(!summary)}><Brain /></Button>
      </div>
      {threads && <p className="mt-3 text-sm text-muted-foreground">These Chats Are Saved Only On This Device. Everyone Using This Browser Can See Them.</p>}
      {threads && !rows.length && <p className="mt-3">No Chats Yet.</p>}
      {summary && rows.length > 0 && (
        <div className="mt-4 space-y-4">
          <select aria-label="Summary Format" className="field w-full px-3 py-2" value={format} onChange={(e) => setFormat(e.target.value)}>
            {["Mix", "Paragraph", "Points", "Table", "Graph", "Bars", "Pie Chart"].map((f) => <option key={f}>{f}</option>)}
          </select>
          {show("Paragraph") && <p>You Have {rows.length} Saved Chats. The Oldest Was Last Used On {since}. You Sent {asked} Messages And Got {replies} Replies.</p>}
          {show("Points") && <ul className="list-disc pl-5"><li>{asked} Messages Sent</li><li>{replies} Replies Received</li><li>{images} Image Requests</li></ul>}
          {show("Table") && <table className="w-full text-left text-sm"><thead><tr><th>Chat</th><th>Messages</th><th>Images</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.id}><td className="py-1">{r.title}</td><td>{r.asked}</td><td>{r.images}</td></tr>)}</tbody></table>}
          {show("Graph") && <svg viewBox="0 0 100 40" className="h-32 w-full" preserveAspectRatio="none" role="img" aria-label="Line Graph Of Messages In Each Chat, Oldest First">
            <polyline fill="none" stroke="#22d3ee" strokeWidth="1" points={[...rows].sort((x, y) => x.updatedAt - y.updatedAt).map((r, i) => `${rows.length > 1 ? (i / (rows.length - 1)) * 100 : 50},${38 - (r.asked / max) * 34}`).join(" ")} /></svg>}
          {show("Bars") && <div className="space-y-2">{rows.slice(0, 8).map((r) => <div key={r.id}><p className="truncate text-xs">{r.title} ({r.asked})</p><div className="h-3 rounded-full bg-primary" style={{ width: `${(r.asked / max) * 100}%` }} /></div>)}</div>}
          {show("Pie Chart") && <div className="flex items-center gap-4">
            <div role="img" aria-label="Pie Chart Of Messages And Replies" className="h-24 w-24 shrink-0 rounded-full" style={{ background: `conic-gradient(#22d3ee ${share}%, #8b5cf6 0)` }} />
            <p className="text-sm">Blue: Your Messages<br />Violet: AI Replies</p>
          </div>}
        </div>
      )}
      <div className="mt-6 space-y-2">
        <h3 className="font-semibold">AI Memories</h3>
        {memories.map((m, i) => <p key={i} className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-2 text-sm"><span className="mr-auto break-words">{m}</span><Button variant="ghost" size="icon" aria-label="Delete Memory" title="Delete" onClick={() => keep(memories.filter((_, j) => j !== i))}><Trash2 /></Button></p>)}
        <div className="flex gap-2">
          <input aria-label="New Memory" maxLength={200} placeholder="Example: Reply In Short Points" className="field min-w-0 flex-1 px-4 py-2" value={memory} onChange={(e) => setMemory(e.target.value)} />
          <Button disabled={!memory.trim() || memories.length >= 20} onClick={() => { keep([...memories, memory.trim()]); setMemory(""); }} size="icon" aria-label="Save Memory" title="Save"><Plus /></Button>
        </div>
        <h3 className="pt-4 font-semibold">Media Gallery</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(threads ?? []).flatMap((t) => t.messages.flatMap((m) => m.parts)).map((p, i) => {
            const out = "output" in p ? (p.output as { image?: string } | undefined) : undefined;
            return p.type === "tool-create_image" && out?.image ? <a key={i} href={out.image} download="ventraze-image.png" className="relative block"><Download aria-hidden="true" className="absolute right-2 top-2 h-5 w-5" /><img src={out.image} alt="Created By Ventraze - AI!" className="rounded-2xl" /></a> : null;
          })}
        </div>
        {!images && <p className="text-sm text-muted-foreground">No Images Yet.</p>}
        <h3 className="pt-4 font-semibold">Screen Time Limit</h3>
        <select aria-label="Daily Screen Time Limit" className="field w-full px-3 py-2" value={limit} onChange={(e) => { const v = Number(e.target.value); setLimit(v); localStorage.setItem("ss-screen-limit", String(v)); }}>
          {[0, 15, 30, 60, 120].map((v) => <option key={v} value={v}>{v ? `${v} Minutes A Day` : "No Limit"}</option>)}
        </select>
      </div>
      {threads && rows.map((r) => (
        <details key={r.id} className="mt-3 rounded-2xl bg-muted px-4 py-3">
          <summary className="cursor-pointer truncate">{r.title}</summary>
          <p className="mt-2 text-sm">You Started With: {firstUserText(r.messages) || "Nothing Yet"}</p>
          {r.messages.map((m) => <p key={m.id} className="mt-2 whitespace-pre-wrap break-words text-sm"><b>{m.role === "user" ? "You" : "Ventraze"}:</b> {m.parts.map((p) => (p.type === "text" ? p.text : "")).join("")}</p>)}
          <Button variant="ghost" size="icon" className="mt-2" aria-label="Delete Chat" title="Delete Chat" onClick={() => { const next = (threads ?? []).filter((t) => t.id !== r.id); saveThreads(next); setThreads(next); }}><Trash2 /></Button>
        </details>
      ))}
    </div>
  );
}
