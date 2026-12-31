import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Crown, Flame, Clock3, Eye, Heart, MessageCircle, Trophy } from "lucide-react";
import { getHotboard } from "@/lib/community.functions";

export const Route = createFileRoute("/hotboard")({
  head: () => ({
    meta: [
      { title: "Community Hotboard — Sheikh Sanawar" },
      { name: "description", content: "Explore Daily Community Rankings For Public Posts, Questions, Answers, And Profiles." },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "Community Hotboard — Sheikh Sanawar" },
      { property: "og:description", content: "Daily Community Rankings For Posts, Questions, Answers, And Profiles." },
    ],
    links: [{ rel: "canonical", href: "https://sheikhsanawar.lovable.app/hotboard" }],
  }),
  component: HotboardPage,
});

function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  if (total < 60) return `${total}s`;
  const minutes = Math.floor(total / 60);
  const remainder = total % 60;
  return remainder ? `${minutes}m ${remainder}s` : `${minutes}m`;
}

function HotboardPage() {
  const load = useServerFn(getHotboard);
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["hotboard-today"],
    queryFn: () => load(),
    refetchInterval: 30000,
  });
  return <main className="mx-auto max-w-5xl px-[1.15rem] pb-12 pt-10">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground"><Flame className="h-4 w-4" /> Community Rankings</p>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-6xl">Hotboard</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">Daily Rankings Based On Views, Active Reading Time, Likes, And Comments. The Ranking Cycle Resets At 8:00 PM India Standard Time.</p>
      </div>
      <button type="button" onClick={() => void refetch()} disabled={isFetching} className="btn-3d rounded-full px-4 py-2 text-sm">{isFetching ? "Refreshing..." : "Refresh Rankings"}</button>
    </header>

    <section className="mt-8">
      <h2 className="flex items-center gap-2 text-2xl font-semibold"><Trophy className="h-5 w-5" /> Top Community Content</h2>
      {isLoading ? <p className="py-8 text-muted-foreground">Loading Daily Rankings...</p> : error ? <p role="alert" className="py-8 text-destructive">Rankings Could Not Be Loaded. Please Refresh.</p> : !data?.items.length ? <div className="card-line mt-4 rounded-3xl p-8 text-center text-muted-foreground">No Ranked Activity Yet. Published Posts, Questions, And Answers Will Appear Here As They Receive Engagement.</div> : <ol className="mt-4 space-y-3">
        {data.items.map((item, index) => <li key={item.content_type + item.id} className="card-line rounded-2xl p-4 sm:p-5">
          <div className="flex items-start gap-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-muted text-lg font-bold tabular-nums">{index + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{item.content_type}</p>
              <Link to={item.content_type === "post" ? "/blog/$slug" : "/questions/$slug"} params={{ slug: item.slug }} className="mt-1 block text-lg font-semibold leading-snug hover:underline">{item.title}</Link>
              <p className="mt-1 text-sm text-muted-foreground">{item.author?.name || item.author?.username || "Community Member"}</p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{item.views} Views</span>
                <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{formatTime(item.dwell_seconds)} Spent</span>
                <span className="inline-flex items-center gap-1"><Heart className="h-3.5 w-3.5" />{item.likes} Likes</span>
                <span className="inline-flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" />{item.comments} Comments</span>
                <span className="font-semibold text-foreground">{Math.round(Number(item.score) || 0)} Points</span>
              </div>
            </div>
          </div>
        </li>)}
      </ol>}
    </section>

    <section className="mt-12">
      <h2 className="flex items-center gap-2 text-2xl font-semibold"><Crown className="h-5 w-5" /> Top Community Profiles</h2>
      <p className="mt-1 text-sm text-muted-foreground">Profile Points Are Calculated From The Daily Rankings Of Content Published By Each Account.</p>
      {!isLoading && data?.profiles?.length ? <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{data.profiles.map((entry, index) => <li key={entry.profile.id} className="card-line rounded-2xl p-4">
        <Link to="/profile/$username" params={{ username: entry.profile.username }} className="flex items-center gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-muted text-sm font-bold">#{index + 1}</span>
          {entry.profile.avatar_url ? <img src={entry.profile.avatar_url} alt="" className="h-12 w-12 rounded-full object-cover" /> : <span className="grid h-12 w-12 place-items-center rounded-full bg-muted text-lg font-semibold">{entry.profile.name?.slice(0, 1) || "?"}</span>}
          <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{entry.profile.name || entry.profile.username}</span><span className="block text-xs text-muted-foreground">@{entry.profile.username}</span></span>
          <span className="text-sm font-semibold tabular-nums">{Math.round(Number(entry.score) || 0)} Pts</span>
        </Link>
      </li>)}</ol> : !isLoading && <p className="mt-4 rounded-2xl border border-glass-edge p-5 text-sm text-muted-foreground">Profile Rankings Will Appear When Published Content Receives Engagement.</p>}
    </section>
  </main>;
}
