import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { queryOptions, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useProfileRealtime } from "@/lib/live";
import { Button } from "@/components/ui/button";
import { getProfileFollowState, getPublicProfileFollowCounts, setProfileFollow } from "@/lib/friends.functions";
import { getFullProfile } from "@/lib/community.functions";
import { ProfileIdentity } from "@/components/ProfileIdentity";
import { monthYear } from "@/lib/dates";
import { useAccount } from "@/lib/account";

const profileQuery = (username: string) => queryOptions({ queryKey: ["profile", username.toLowerCase()], queryFn: () => getFullProfile({ data: { username } }) });

export const Route = createFileRoute("/profile/$username")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(profileQuery(params.username));
    if (!p) throw notFound();
    return { name: p.name || p.username, username: p.username, bio: p.bio || "", avatarUrl: p.avatar_url || "" };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.name} (@${loaderData.username}) — Sheikh Sanawar Community` : "Profile — Sheikh Sanawar";
    const description = loaderData?.bio?.trim().slice(0, 155) || (loaderData ? `View ${loaderData.name}'s Public Profile, Posts, And Community Activity.` : "Public Community Profile.");
    const canonical = loaderData ? `https://sheikhsanawar.lovable.app/profile/${encodeURIComponent(loaderData.username)}` : undefined;
    const schema = loaderData ? { "@context": "https://schema.org", "@type": "ProfilePage", name: title, description, url: canonical, mainEntity: { "@type": "Person", name: loaderData.name, alternateName: loaderData.username, description, image: loaderData.avatarUrl || undefined } } : null;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "robots", content: loaderData ? "index, follow, max-image-preview:large" : "noindex" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        ...(loaderData?.avatarUrl ? [{ property: "og:image", content: loaderData.avatarUrl }] : []),
        { name: "twitter:card", content: loaderData?.avatarUrl ? "summary_large_image" : "summary" },
      ],
      links: canonical ? [{ rel: "canonical", href: canonical }] : [],
      scripts: schema ? [{ type: "application/ld+json", children: JSON.stringify(schema).replace(/</g, "\\u003c") }] : [],
    };
  },
  errorComponent: ProfileError,
  notFoundComponent: () => <div className="mx-auto max-w-3xl px-[1.15rem] pt-12"><p className="text-lg">This Profile Was Not Found.</p><Link to="/community" className="btn-solid mt-6 inline-block rounded-2xl px-6 py-3">Back To Community</Link></div>,
  component: ProfilePage,
});

function ProfileError() {
  const router = useRouter();
  return <div className="mx-auto max-w-3xl px-[1.15rem] pt-12"><p className="text-lg">This Profile Could Not Be Loaded.</p><button onClick={() => router.invalidate()} className="btn-solid mt-6 rounded-2xl px-6 py-3">Try Again</button></div>;
}

function ProfilePage() {
  const { username } = Route.useParams();
  const { user } = useAccount();
  const { data: p } = useSuspenseQuery(profileQuery(username));
  useProfileRealtime(p?.id);
  const cache = useQueryClient();
  const loadFollowState = useServerFn(getProfileFollowState);
  const updateFollow = useServerFn(setProfileFollow);
  const followQuery = useQuery({ queryKey: ["profile-follows", p?.id, user?.id], queryFn: () => loadFollowState({ data: { profileId: p!.id } }), enabled: !!user && !!p });
  const countsQuery = useQuery({ queryKey: ["profile-follow-counts", p?.id], queryFn: () => getPublicProfileFollowCounts({ data: { profileId: p!.id } }), enabled: !!p });
  const [followBusy, setFollowBusy] = useState(false);
  async function toggleFollow() {
    if (!p || !followQuery.data || followBusy) return;
    setFollowBusy(true);
    try {
      await updateFollow({ data: { profileId: p.id, follow: !followQuery.data.isFollowing } });
      await cache.invalidateQueries({ queryKey: ["profile-follows", p.id] });
      await cache.invalidateQueries({ queryKey: ["profile-follow-counts", p.id] });
    } finally { setFollowBusy(false); }
  }
  if (!p) return null;
  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-10">
      <div className="card-ink rounded-[1.6rem] px-6 py-6 text-2xl [&_img]:h-20 [&_img]:w-20"><ProfileIdentity profile={p} /></div>
      <section className="glass-panel mt-4 rounded-[1.5rem] p-5 sm:p-6">
        <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-3">
          <div className="rounded-xl bg-muted/40 px-3 py-4"><p className="text-2xl font-bold tabular-nums">{countsQuery.data?.followers ?? 0}</p><p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">Followers</p></div>
          <div className="rounded-xl bg-muted/40 px-3 py-4"><p className="text-2xl font-bold tabular-nums">{countsQuery.data?.following ?? 0}</p><p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">Following</p></div>
          <div className="col-span-2 flex items-center justify-center sm:col-span-1">{user && user.id !== p.id && followQuery.data ? <Button size="sm" disabled={followBusy} onClick={() => void toggleFollow()}>{followQuery.data.isFollowing ? "Following" : followQuery.data.followsYou ? "Follow Back" : "Follow"}</Button> : <span className="text-sm text-muted-foreground">Community Profile</span>}</div>
        </div>
        <div className="mt-5 border-t border-glass-edge pt-5">
          <h2 className="liquid-text-glow text-lg font-semibold">About</h2>
          <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-muted-foreground">{p.bio?.trim() || "No Bio Added Yet."}</p>
        </div>
      </section>
      <h2 className="mt-8 font-serif text-3xl font-bold tracking-tight">Posts ({p.posts.length})</h2>
      <div className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
        {p.posts.length ? p.posts.map((post) => (
          <Link key={post.id} to="/blog/$slug" params={{ slug: post.slug }} className="card-line block w-[85%] shrink-0 snap-start rounded-[1.6rem] px-6 py-5">
            {(post as any).body?.match(/https?:\/\/[^\s)"\]]+\.(png|jpe?g|webp|gif)/i)?.[0] && <img src={(post as any).body.match(/https?:\/\/[^\s)"\]]+\.(png|jpe?g|webp|gif)/i)[0]} alt="" loading="lazy" className="mb-3 aspect-video w-full rounded-2xl object-cover" />}
            <p className="text-sm text-muted-foreground">{monthYear(post.published_at)}</p>
            <p data-viewer-case={p.id !== user?.id ? "" : undefined} className="mt-1 font-serif text-xl font-bold leading-tight">{post.title}</p>
            <p data-viewer-case={p.id !== user?.id ? "" : undefined} className="mt-2 line-clamp-3 text-muted-foreground">{(post as any).excerpt || (post as any).summary}</p>
          </Link>
        )) : <p className="card-line rounded-3xl p-6">No Posts Yet.</p>}
      </div>
    </div>
  );
}
