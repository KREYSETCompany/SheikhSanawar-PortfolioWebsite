import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Crown, Flame, MessageCircle, Timer, Trophy, Eye } from "lucide-react";
import { getHotboard } from "@/lib/community.functions";
import { Page } from "@/components/PageIntro";

export const Route = createFileRoute("/hotboard")({
  head: () => ({ meta: [
    { title: "Hotboard — Trending Community Posts And Questions | Sheikh Sanawar" },
    { name: "description", content: "Explore Trending Posts, Questions, Answers, And Community Creators On The Sheikh Sanawar Hotboard." },
    { name: "robots", content: "index, follow, max-image-preview:large" },
    { property: "og:title", content: "Community Hotboard — Sheikh Sanawar" },
    { property: "og:description", content: "Daily Community Rankings For Trending Content And Creators." },
  ] }),
  component: HotboardPage,
});

function HotboardPage() {
  const load = useServerFn(getHotboard);
  const { data, isLoading, error } = useQuery({
    queryKey: ["hotboard-today"],
    queryFn: () => load(),
    refetchInterval: 60000,
  });
  return <Page title="Community Hotboard">
    <section className="mt-5 rounded-3xl border border-glass-edge bg-muted/40 p-5 sm:p-7">
      <div className="flex items-center gap-3"><Flame className="h-7 w-7"/><div><h2 className="text-xl font-semibold">Today’s Trending Community</h2><p className="mt-1 text-sm text-muted-foreground">Daily Ranking Cycle · 8:00 PM India Standard Time</p></div></div>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Rankings Reflect Views, Active Reading Time, Likes, And Comments. Rankings Refresh Automatically.</p>
    </section>
    {isLoading && <p className="mt-6">Loading Community Rankings...</p>}
    {error && <p role="alert" className="mt-6 text-destructive">Hotboard Could Not Be Loaded. Please Try Again.</p>}
    {!isLoading && !error && !data?.items?.length && <div className="card-line mt-6 rounded-3xl p-8 text-center"><Trophy className="mx-auto h-8 w-8"/><p className="mt-3">No Ranked Activity Yet.</p></div>}
    {!!data?.items?.length && <section className="mt-7"><h2 className="text-xl font-semibold">Top 10 Content</h2><ol className="mt-4 space-y-3">{data.items.map((item,index)=><li key={item.content_type+item.id} className="card-line rounded-2xl p-4 sm:p-5"><div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-muted font-semibold">{index+1}</span><div className="min-w-0 flex-1"><p className="text-xs uppercase tracking-wider text-muted-foreground">{item.content_type}</p><Link to={item.content_type==="post"?"/blog/$slug":"/questions/$slug"} params={{slug:item.slug}} className="mt-1 block text-lg font-semibold hover:underline">{item.title}</Link><p className="mt-1 text-sm text-muted-foreground">{item.author?.name||item.author?.username||"Community Member"}</p><div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5"/>{item.views} Views</span><span className="inline-flex items-center gap-1"><Timer className="h-3.5 w-3.5"/>{Math.round(item.dwell_seconds/60)} Min Spent</span><span className="inline-flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5"/>{item.comments} Comments</span><span>{item.likes} Likes</span><span className="font-semibold text-foreground">{Math.round(item.score)} Points</span></div></div></div></li>)}</ol></section>}
    {!!data?.profiles?.length && <section className="mt-8"><h2 className="text-xl font-semibold">Top Community Creators</h2><div className="mt-4 grid gap-3 sm:grid-cols-3">{data.profiles.slice(0,3).map((entry,index)=><Link key={entry.profile.id} to="/profile/$username" params={{username:entry.profile.username}} className="card-line rounded-2xl p-5 text-center"><div className="relative mx-auto w-fit">{entry.profile.avatar_url?<img src={entry.profile.avatar_url} alt="" className="h-16 w-16 rounded-full object-cover"/>:<span className="grid h-16 w-16 place-items-center rounded-full bg-muted text-xl">{entry.profile.name?.slice(0,1)||"?"}</span>}<Crown className="absolute -right-3 -top-2 h-6 w-6 fill-yellow-400 text-yellow-500"/></div><p className="mt-3 text-sm font-semibold">#{index+1} {index===0?"Champion":index===1?"Runner-Up":"Third"}</p><p className="mt-1 truncate text-sm">{entry.profile.name||entry.profile.username}</p><p className="mt-1 text-xs text-muted-foreground">{Math.round(entry.score)} Points · {entry.items} Trending Items</p></Link>)}</div></section>}
  </Page>;
}
