import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeft, UserCheck, UserPlus } from "lucide-react";
import { getFullProfile, interact } from "@/lib/community.functions";
import { useAccount } from "@/lib/account";
import { ProfileIdentity } from "@/components/ProfileIdentity";
import { Button } from "@/components/ui/button";
import { monthYear } from "@/lib/dates";

const profileQuery = (username: string) => queryOptions({ queryKey: ["profile", username.toLowerCase()], queryFn: () => getFullProfile({ data: { username } }) });

export const Route = createFileRoute("/profile/$username")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(profileQuery(params.username));
    if (!p) throw notFound();
    return { name: p.name || p.username, username: p.username };
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [
      { title: `${loaderData.name} (@${loaderData.username}) — Sheikh Sanawar Community` },
      { name: "description", content: `See ${loaderData.name}'s Profile, Followers, Following, And Posts On The Sheikh Sanawar Community.` },
      { property: "og:title", content: `${loaderData.name} (@${loaderData.username})` },
      { property: "og:description", content: `See ${loaderData.name}'s Profile, Followers, Following, And Posts.` },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ] : [{ title: "Profile — Sheikh Sanawar" }, { name: "robots", content: "noindex" }],
  }),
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
  const { data: p } = useSuspenseQuery(profileQuery(username));
  const { user } = useAccount();
  const follow = useServerFn(interact);
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  if (!p) return null;
  const isFollowing = !!user && p.followers.includes(user.id);
  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-10">
      <Link to="/community" className="inline-flex items-center gap-2 text-base hover:underline"><ArrowLeft className="h-4 w-4" /> Community</Link>
      <div className="card-ink mt-8 rounded-[1.6rem] px-6 py-6">
        <div className="text-2xl [&_img]:h-20 [&_img]:w-20 [&_svg.h-10]:h-20 [&_svg.h-10]:w-20"><ProfileIdentity profile={p} /></div>
        <div className="mt-6 grid grid-cols-3 gap-2 text-center">
          {[["Posts", p.posts.length], ["Followers", p.followers.length], ["Following", p.following]].map(([l, n]) => (
            <div key={l} className="card-line rounded-2xl px-2 py-3"><p className="text-2xl">{n}</p><p className="text-sm">{l}</p></div>
          ))}
        </div>
        {user && user.id !== p.id ? (
          <Button className="mt-5" variant="outline" disabled={busy} onClick={async () => {
            setBusy(true); setMsg("");
            try { await follow({ data: { kind: "follow", id: p.id, remove: isFollowing } }); await qc.invalidateQueries({ queryKey: ["profile"] }); await qc.invalidateQueries({ queryKey: ["pinned-profiles"] }); }
            catch (e) { setMsg(e instanceof Error ? e.message : "Could Not Follow."); } finally { setBusy(false); }
          }}>{isFollowing ? <UserCheck /> : <UserPlus />}{isFollowing ? "Following" : "Follow"}</Button>
        ) : !user ? <Button asChild className="mt-5" variant="outline"><Link to="/auth"><UserPlus />Follow</Link></Button> : null}
        {msg && <p role="status" className="mt-2">{msg}</p>}
      </div>
      <h2 className="mt-12 font-serif text-4xl font-bold tracking-tight">Posts</h2>
      <div className="mt-6 space-y-4">
        {p.posts.length ? p.posts.map((post) => (
          <Link key={post.id} to="/blog/$slug" params={{ slug: post.slug }} className="card-line block rounded-[1.6rem] px-6 py-5">
            <p className="text-sm">{monthYear(post.published_at)}</p>
            <p className="mt-1 font-serif text-2xl font-bold leading-tight">{post.title}</p>
          </Link>
        )) : <p className="card-line rounded-3xl p-6">No Posts Yet.</p>}
      </div>
    </div>
  );
}
