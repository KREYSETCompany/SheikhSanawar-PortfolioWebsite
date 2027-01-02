import { AccountGate } from '@/components/AccountGate';
import { getAccountAccess } from '@/lib/access.functions';
import { PostCover } from "@/components/PostMedia";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowUpRight, Clock3, Search } from "lucide-react";
import { blogQuery } from "@/lib/queries";
import { monthYear } from "@/lib/dates";
import { PostComposer } from "@/components/PostComposer";
import { ProfileIdentity } from "@/components/ProfileIdentity";

export const Route = createFileRoute("/blog/")({
  beforeLoad: async () => ({ accountAccess: await getAccountAccess() }),
  head: () => ({
    meta: [
      { title: "Blog — Sheikh Sanawar" },
      { name: "description", content: "Read And Write Blog Posts To Other Know Your Thoughts About The Portfolio Website Of Sheikh Sanawar." },
      { property: "og:title", content: "Blog — Sheikh Sanawar" },
      { property: "og:description", content: "Read And Write Blog Posts To Other Know Your Thoughts About The Portfolio Website Of Sheikh Sanawar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.accountAccess.allowed ? context.queryClient.ensureQueryData(blogQuery) : null,
  component: () => <AccountGate><Blog /></AccountGate>,
  errorComponent: BlogError,
  notFoundComponent: () => <p className="mx-auto max-w-3xl px-[1.15rem] pt-12 text-lg">No Posts Found.</p>,
});

function BlogError() {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-[3.3rem] font-bold tracking-tight sm:text-6xl">Blog</h1>
      <p className="mt-8 text-lg">The Blog Is Temporarily Unavailable.</p>
      <button onClick={() => router.invalidate()} className="btn-solid mt-6 rounded-2xl px-6 py-3">Try Again</button>
    </div>
  );
}

function Blog() {
  const { data } = useSuspenseQuery(blogQuery);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const cats = ["All", ...Array.from(new Set(data.map((p) => p.category)))];
  const posts = useMemo(() => {
    const t = q.trim().toLowerCase();
    return data.filter((p) => (cat === "All" || p.category === cat)
      && (!t || [p.title, p.excerpt, p.body, p.category, ...p.tags].some((v) => v.toLowerCase().includes(t))));
  }, [data, q, cat]);

  return (
    <div className="mx-auto max-w-6xl px-[1.15rem] pb-10 pt-10 sm:pt-12">
      <h1 className="font-serif text-[3.3rem] font-bold tracking-tight sm:text-6xl">Blog</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">Stories, Ideas, And Projects—Browse At Your Own Pace.</p>
      <PostComposer />

      {data.length > 1 && (
        <>
          <label className="field mt-8 flex items-center gap-2 rounded-full px-4 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Posts" aria-label="Search Posts" maxLength={60} className="w-full bg-transparent text-base outline-none" />
          </label>
          {cats.length > 2 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {cats.map((c) => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`rounded-full px-4 py-2 text-base ${cat === c ? "btn-solid" : "btn-soft"}`}>{c}</button>)}
            </div>
          )}
        </>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {posts.map((p, index) => {
          const minutes = Math.max(1, Math.ceil(p.body.trim().split(/\s+/).length / 200));
          const palettes = [
            "from-cyan-500/25 via-slate-500/10 to-violet-500/20",
            "from-amber-500/25 via-rose-500/10 to-orange-500/20",
            "from-emerald-500/25 via-sky-500/10 to-blue-500/20",
          ];
          return (
            <Link
              key={p.id}
              to="/blog/$slug"
              params={{ slug: p.slug }}
              className="group card-line overflow-hidden rounded-[1.5rem] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className={`relative flex aspect-video items-end overflow-hidden bg-gradient-to-br ${palettes[index % palettes.length]} p-5`}>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_15%,rgba(255,255,255,0.2),transparent_58%)] transition-transform duration-500 group-hover:scale-105" />
                <span className="relative line-clamp-2 max-w-[85%] font-serif text-2xl font-bold leading-tight text-foreground drop-shadow-sm sm:text-3xl">
                  {p.title}
                </span>
                <PostCover postId={p.id} />
                <span className="absolute bottom-3 right-3 rounded-lg bg-background/80 px-2.5 py-1 text-xs font-semibold backdrop-blur">
                  {minutes} Min Read
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-start gap-3">
                  <ProfileIdentity profile={p.author} />
                  <span className="ml-auto shrink-0 pt-1 text-muted-foreground transition-transform group-hover:translate-x-1">
                    <ArrowUpRight className="h-5 w-5" />
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
                  <span className="rounded-full bg-muted px-3 py-1 font-medium text-foreground">{p.category}</span>
                  <span>{monthYear(p.published_at)}</span>
                  <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{minutes} Min</span>
                </div>
                <p className="mt-3 line-clamp-3 leading-relaxed text-muted-foreground">{p.excerpt}</p>
              </div>
            </Link>
          );
        })}
        {posts.length === 0 && (
          <p className="card-line rounded-[1.6rem] px-7 py-10 text-center text-lg">{data.length === 0 ? "No Posts Yet. New Posts Will Appear Here Once They Are Published." : "No Posts Match Your Search."}</p>
        )}
      </div>
    </div>
  );
}
