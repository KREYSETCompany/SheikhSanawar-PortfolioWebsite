import { useEffect, useState } from "react";

// A New Highest Version Shows The Update Notice Again.
export type Release = { id: string; date: string; notes: string[]; title: string; category: string; areas: string[]; why?: string };

// Orders Versions By Their Number Parts, So 2.10 Comes After 2.9.
export function compareVersions(a: string, b: string): number {
  const [x, y] = [a.split("."), b.split(".")];
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
    const diff = Number(x[i] ?? 0) - Number(y[i] ?? 0);
    if (diff) return diff;
  }
  return 0;
}

const RELEASES: Release[] = [
  { id: "2.4", date: "2 January 2027", title: "Account Switching And Analytics Fixes", category: "Bug Fixes", areas: ["Account Switcher", "Email Cards", "Creator Analytics"], why: "New Tabs Asked For Passwords Again, An Extra Icon Appeared Beside Email Links, And The Daily Activity Chart Received No Data.", notes: ["Saved Account Sessions Are Shared Safely Across Tabs", "Removed The Extra Email Link Icon And Added Provider Logos", "Added Daily Creator Activity"] },
  { id: "2.3", date: "2 January 2027", title: "Page Navigation And Publishing", category: "Features", areas: ["Navigation", "Mobile Layout", "Blog And Q&A"], notes: ["Standalone Full-Screen Page Navigation", "Improved Mobile Layout And Navigation Cards", "Ventraze Chat Deletion Persistence", "Published Blog And Q&A Editing With Media Management", "Version Index Route And Read-Aloud Support", "Authentication State Race Protection And Account Switching Animation", "Selectable Creator Analytics Graph With Automatic Refresh", "Improved Account And Media Reliability"] },
  { id: "2.2", date: "2 January 2027", title: "Accounts, Limits, And Analytics", category: "Security And Features", areas: ["Accounts", "Ventraze - AI!", "Analytics"], notes: ["Server-Enforced Guest AI Message Limits", "Account-Only Community, Blogs, Q&A, Notifications And Website Settings", "Private Creator Analytics For Posts, Questions And Answers"] },
  { id: "2.1", date: "1 January 2027", title: "Navigation And Sign-In Improvements", category: "Bug Fixes", areas: ["Gallery", "Social Links", "Authentication"], notes: ["Corrected Gallery Navigation Control Positioning", "Aligned Social Media Carousel Navigation", "Improved Independent Browser-Tab Authentication Isolation", "Expanded Saved Account And Sign-In Experience"] },
  { id: "2.0", date: "28 December 2026", title: "Translation And Update Controls", category: "Features", areas: ["Language", "Gallery", "Website Settings"], notes: ["Website Translation", "Welcome Animation", "Selected Image Preview", "Version Updates And Undo"] },
  { id: "1.0", date: "Earlier", title: "Earlier Website", category: "Release", areas: ["Website"], notes: ["Previous Website Version"] },
];

// New Releases Can Be Added Anywhere In The List Above.
export const VERSIONS = [...RELEASES].sort((a, b) => compareVersions(b.id, a.id));
export const LATEST = VERSIONS[0]!.id;

// Version Minor Numbers Are Unbounded: 2.9 Advances To 2.10, Then 2.11.
export function nextVersionId(current: string): string {
  const parts = current.split(".");
  if (parts.length !== 2 || !parts.every((part) => /^[0-9]+$/.test(part))) {
    throw new Error("Version Must Use Major.Minor Format.");
  }
  const digits = parts[1]!.split("");
  let carry = 1;
  for (let index = digits.length - 1; index >= 0 && carry; index -= 1) {
    const value = Number(digits[index]) + carry;
    digits[index] = String(value % 10);
    carry = value > 9 ? 1 : 0;
  }
  return `${parts[0]}.${carry ? "1" : ""}${digits.join("")}`;
}
const PREVIOUS = VERSIONS[1]!.id;
const KEY = "ss-version", LIMIT = 12 * 60 * 60 * 1000;
type State = { applied: string; target: string; at: number; undone: boolean };

function read(): State {
  const fresh = { applied: PREVIOUS, target: "", at: 0, undone: false };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as State | null;
    if (!s || s.target !== LATEST) return fresh;
    // An Undo Ends By Itself After 12 Hours.
    return s.undone && Date.now() - s.at >= LIMIT ? { ...s, applied: LATEST, undone: false, at: 0 } : s;
  } catch { return fresh; }
}
function write(s: State) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* Storage Is Blocked */ }
  window.dispatchEvent(new Event(KEY));
}

export function useVersion() {
  const [state, setState] = useState<State | null>(null);
  useEffect(() => {
    const sync = () => setState(read());
    sync();
    const timer = setInterval(sync, 60000);
    window.addEventListener(KEY, sync);
    window.addEventListener("storage", sync);
    return () => { clearInterval(timer); window.removeEventListener(KEY, sync); window.removeEventListener("storage", sync); };
  }, []);
  return {
    ready: !!state,
    applied: state?.applied ?? PREVIOUS,
    isLatest: state?.applied === LATEST,
    pending: !!state && state.applied !== LATEST && !state.undone,
    canUndo: !!state && state.applied === LATEST && state.at > 0 && Date.now() - state.at < LIMIT,
    undone: !!state?.undone,
    update: () => write({ applied: LATEST, target: LATEST, at: Date.now(), undone: false }),
    undo: () => { write({ applied: PREVIOUS, target: LATEST, at: Date.now(), undone: true }); window.location.reload(); },
  };
}
