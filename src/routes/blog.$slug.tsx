import { AccountGate } from '@/components/AccountGate';
import { getAccountAccess } from '@/lib/access.functions';
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { blogPostQuery } from "@/lib/queries";
import { fullDate } from "@/lib/dates";
import { ProfileIdentity } from "@/components/ProfileIdentity";
import { PostMedia } from "@/components/PostMedia";
import { PostSocial } from "@/components/PostSocial";
import { PostEditor } from "@/components/PostEditor";
import { ContentEngagement } from "@/components/ContentEngagement";
import { ReportContent } from "@/components/ReportContent";
import { useAccount } from "@/lib/account";

export const Route = createFileRoute("/blog/$slug")({
  beforeLoad: async () => ({ accountAccess: await getAccountAccess() }),
  loader: async ({ context, params }) => {
    if (!context.accountAccess.allowed) return null;
    if (!/^[a-z0-9-]{1,120}$/.test(params.slug)) throw notFound();
    const post = await context.queryClient.ensureQueryData(blogPostQuery(params.slug));
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.seo_title || loaderData.title} — Sheikh Sanawar` : "Blog Post — Sheikh Sanawar";
    const desc = loaderData ? loaderData.seo_description || loaderData.excerpt : "A Post From Sheikh Sanawar.";
    return {
      links: loaderData ? [{ rel: "canonical", href: `https://sheikhsanawar.lovable.app/blog/${encodeURIComponent(loaderData.slug)}` }] : [],
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        ...(loaderData ? [{ property: "og:url", content: `https://sheikhsanawar.lovable.app/blog/${encodeURIComponent(loaderData.slug)}` }] : []),
        { name: "twitter:card", content: "summary" },
        ...(loaderData ? [{ name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" }] : [{ name: "robots", content: "noindex" }]),
      ],
      scripts: loaderData ? [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: loaderData.title, description: desc, datePublished: loaderData.published_at, author: { "@type": "Person", name: loaderData.author?.name || loaderData.author?.username } }).replace(/</g, "\\u003c") }] : [],
    };
  },
  component: () => <AccountGate><Post /></AccountGate>,
  errorComponent: PostError,
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-4xl font-bold">Post Not Found</h1>
      <p className="mt-4 text-lg">This Post Does Not Exist Or Is Not Published Yet.</p>
      <Link to="/blog" className="btn-3d mt-8 inline-flex items-center gap-2 rounded-2xl px-5 py-3"><ArrowLeft className="h-5 w-5" /> Back To Blog</Link>
    </div>
  ),
});

function PostError() {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <p className="text-lg">This Post Is Temporarily Unavailable.</p>
      <button onClick={() => router.invalidate()} className="btn-solid mt-6 rounded-2xl px-6 py-3">Try Again</button>
    </div>
  );
}

function Post() {
  const { slug } = Route.useParams();
  const { user } = useAccount();
  const { data: post } = useSuspenseQuery(blogPostQuery(slug));
  if (!post) return null;
  return (
    <article className="mx-auto max-w-3xl px-[1.15rem] pt-10"><ContentEngagement type="post" id={post.id} />
      <Link to="/blog" className="inline-flex items-center gap-2 text-base hover:underline"><ArrowLeft className="h-4 w-4" /> Blog</Link>
      <div className="mt-8"><ProfileIdentity profile={post.author} /></div>
      <p className="mt-6 text-sm">{fullDate(post.published_at)} · {post.category}</p>
      <h1 data-decode data-viewer-case={post.author_id !== user?.id ? "" : undefined} className="mt-3 font-serif text-[2.6rem] font-bold leading-[1.1] tracking-tight sm:text-6xl">{post.title}</h1>
      <div className="mt-8 space-y-5 text-lg leading-relaxed">
        {post.body.split(/\n\s*\n/).map((para, i) => <p key={i} data-viewer-case={post.author_id !== user?.id ? "" : undefined} className="whitespace-pre-line">{para}</p>)}
      </div>
      <PostMedia postId={post.id} />
      {post.code && <pre className="mt-8 overflow-x-auto rounded-2xl bg-muted p-5"><code>{post.code}</code></pre>}
      {post.tags.length > 0 && (
        <div className="mt-10 flex flex-wrap gap-2">
          {post.tags.map((t) => <span key={t} className="btn-soft rounded-full px-3 py-1 text-sm">#{t}</span>)}
        </div>
      )}
      <PostEditor post={post} />
      <PostSocial postId={post.id} />
      <div className="mt-3"><ReportContent type="post" id={post.id}/></div>
    </article>
  );
}
