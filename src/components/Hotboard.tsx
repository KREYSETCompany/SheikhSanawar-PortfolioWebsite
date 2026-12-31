import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Crown, Flame, Trophy, X } from "lucide-react";
import { getHotboard } from "@/lib/community.functions";

function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  if (total < 60) return `${total}s`;
  const minutes = Math.floor(total / 60);
  const remainder = total % 60;
  return remainder ? `${minutes}m ${remainder}s` : `${minutes}m`;
}

export function Hotboard() {
  const [open, setOpen] = useState(false);
  const load = useServerFn(getHotboard);
  const { data, isLoading } = useQuery({ queryKey: ["hotboard-today"], queryFn: () => load(), refetchInterval: 30000 });
  return <div className="relative">
    <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-label="Open Hotboard" className="btn-3d flex h-10 items-center gap-1.5 rounded-full px-3 text-sm"><Flame className="h-4 w-4" />Hotboard</button>
    {open && <div className="fixed inset-x-3 top-[4.2rem] z-[80] max-h-[75vh] overflow-y-auto rounded-2xl border border-glass-edge bg-background p-4 shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-[23rem]">
      <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-semibold"><Trophy className="h-5 w-5" />Today’s Hotboard</h2><button onClick={() => setOpen(false)} aria-label="Close Hotboard"><X className="h-5 w-5" /></button></div>
      <p className="mt-1 text-xs text-muted-foreground">Top 10 Community Items · Daily Cycle Resets At 8:00 PM IST.</p>
      {isLoading ? <p className="py-5 text-sm">Loading Rankings...</p> : !data?.items?.length ? <p className="py-5 text-sm text-muted-foreground">No Ranked Activity Yet. Rankings Will Appear As Engagement Is Recorded.</p> : <ol className="mt-3 space-y-2">{data.items.map((item, index) => <li key={item.content_type + item.id} className="rounded-xl border border-glass-edge p-3">
        <div className="flex items-start gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold">{index + 1}</span><div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{item.content_type}</p>
          <Link onClick={() => setOpen(false)} to={item.content_type === "post" ? "/blog/$slug" : "/questions/$slug"} params={{ slug: item.slug }} className="mt-1 block line-clamp-2 text-sm font-semibold hover:underline">{item.title}</Link>
          <p className="mt-1 text-xs text-muted-foreground">{item.author?.name || item.author?.username || "Community Member"} · {item.views} Views · {formatTime(item.dwell_seconds)} Spent · {item.likes} Likes · {item.comments} Comments</p>
        </div></div>
      </li>)}</ol>}
      {!!data?.profiles?.length && <section className="mt-4 border-t border-glass-edge pt-3"><h3 className="text-sm font-semibold">Top 3 Profiles</h3><ol className="mt-3 grid grid-cols-3 items-end gap-2">{data.profiles.slice(0, 3).map((entry, index) => <li key={entry.profile.id} className={`min-w-0 rounded-xl border border-glass-edge p-2 text-center ${index === 0 ? "-translate-y-1" : ""}`}>
        <Link onClick={() => setOpen(false)} to="/profile/$username" params={{ username: entry.profile.username }} className="block">
          <div className="relative mx-auto w-fit">{entry.profile.avatar_url ? <img src={entry.profile.avatar_url} alt="" className={`rounded-full object-cover ${index === 0 ? "h-14 w-14" : "h-11 w-11"}`} /> : <span className={`grid place-items-center rounded-full bg-muted ${index === 0 ? "h-14 w-14" : "h-11 w-11"}`}>{entry.profile.name?.slice(0, 1) || "?"}</span>}<Crown className="absolute -right-2 -top-3 h-6 w-6 fill-yellow-400 text-yellow-500" /></div>
          <span className="mt-2 block text-xs font-semibold">#{index + 1} {index === 0 ? "Champion" : index === 1 ? "Runner-Up" : "Third"}</span>
          <span className="mt-1 block truncate text-xs">{entry.profile.name || entry.profile.username}</span>
          <span className="block text-[10px] text-muted-foreground">{Math.round(entry.score)} Pts</span>
        </Link>
      </li>)}</ol></section>}
      <Link to="/hotboard" onClick={() => setOpen(false)} className="btn-solid mt-4 flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm">View Full Hotboard</Link>
    </div>}
  </div>;
}
