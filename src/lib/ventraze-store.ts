import type { UIMessage } from "ai";

export type Thread = { id: string; title: string; manualTitle: boolean; messages: UIMessage[]; updatedAt: number };
const KEY = "ss-ventraze-chats-v1";
export const NEW_CHAT = "New Chat";

/** Names A Chat From The First Meaningful User Message: Up To 6 Words, Every Word Capitalised. */
export function autoTitle(text: string): string {
  const words = text.replace(/[^\p{L}\p{N}\s'&-]/gu, " ").split(/\s+/).filter(Boolean);
  if (words.length === 0) return NEW_CHAT;
  const t = words.slice(0, 6).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  return t.length > 48 ? `${t.slice(0, 47).trimEnd()}…` : t;
}

export function firstUserText(messages: UIMessage[]): string {
  const m = messages.find((x) => x.role === "user");
  return m ? m.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ").trim() : "";
}

/** Applies New Messages To A Thread. Titles Are Set Once Automatically And Never Override A Manual Rename. */
export function withMessages(t: Thread, messages: UIMessage[], now = Date.now()): Thread {
  const title = !t.manualTitle && t.title === NEW_CHAT ? autoTitle(firstUserText(messages)) : t.title;
  return { ...t, messages, title, updatedAt: now };
}

export function loadThreads(): Thread[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((t) => t && typeof t.id === "string" && Array.isArray(t.messages)) : [];
  } catch { return []; }
}
export function saveThreads(threads: Thread[]) {
  try { localStorage.setItem(KEY, JSON.stringify(threads.slice(0, 50))); } catch { /* Storage Full Or Blocked */ }
}
export function newThread(): Thread {
  return { id: crypto.randomUUID(), title: NEW_CHAT, manualTitle: false, messages: [], updatedAt: Date.now() };
}
