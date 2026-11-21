import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { blogQuery } from "@/lib/queries";
import { monthYear } from "@/lib/dates";
import { PostComposer } from "@/components/PostComposer";
import { ProfileIdentity } from "@/components/ProfileIdentity";

export const Route = createFileRoute("/blog/")({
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
  loader: ({ context }) => context.queryClient.ensureQueryData(blogQuery),
  component: Blog,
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
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-[3.3rem] font-bold tracking-tight sm:text-6xl">Blog</h1>
      <p className="mt-3 text-xl">Thoughts On Gaming, Creating And Building.</p>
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

      <div className="mt-10 space-y-8">
        {posts.map((p) => (
          <Link key={p.id} to="/blog/$slug" params={{ slug: p.slug }} className="card-ink block rounded-[1.6rem] px-7 py-7 transition-transform active:translate-y-1">
            <ProfileIdentity profile={p.author} /><p className="mt-3 text-sm">{monthYear(p.published_at)}</p>
            <h2 className="mt-3 font-serif text-[2rem] font-bold leading-tight tracking-tight">{p.title}</h2>
            <p className="mt-4 text-lg leading-relaxed">{p.excerpt}</p>
          </Link>
        ))}
        {posts.length === 0 && (
          <p className="card-line rounded-[1.6rem] px-7 py-10 text-center text-lg">{data.length === 0 ? "No Posts Yet. New Posts Will Appear Here Once They Are Published." : "No Posts Match Your Search."}</p>
        )}
      </div>
    </div>
  );
}
