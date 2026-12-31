import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { ArrowUpRight, Send } from "lucide-react";
import { Slideshow } from "@/components/Slideshow";
import { TypingHero } from "@/components/TypingHero";
import { SocialLinks } from "@/components/SocialLinks";
import { blogQuery, galleryQuery } from "@/lib/queries";
import { monthYear } from "@/lib/dates";
import { EMAILS } from "@/lib/contact";
import { LEGAL } from "@/lib/legal";
import { PinnedProfiles } from "@/components/PinnedProfiles";
import { ProfileIdentity } from "@/components/ProfileIdentity";
import { EmailCards } from "@/components/EmailCards";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sheikh Sanawar - Portfolio Website" },
      { name: "description", content: "Sheikh Sanawar Also Known As GamerOwlen. A Content Creator, Gamer, And The Founder/CEO Of KREYSET. The Official Portfolio Website To Get Everything From Sheikh Sanawar." },
      { property: "og:title", content: "Sheikh Sanawar - Portfolio Website" },
      { property: "og:description", content: "Sheikh Sanawar Also Known As GamerOwlen. A Content Creator, Gamer, And The Founder/CEO Of KREYSET. The Official Portfolio Website To Get Everything From Sheikh Sanawar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    const [gallery, blog] = await Promise.all([
      context.queryClient.ensureQueryData(galleryQuery).catch(() => null),
      context.queryClient.ensureQueryData(blogQuery).catch(() => null),
    ]);
    return { gallery, blog };
  },
  component: Index,
});


function SectionHead({ title }: { title: string; n: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <h2 className="font-serif text-5xl font-bold tracking-tight">{title}</h2>
    </div>
  );
}

function Index() {
  const { gallery, blog } = Route.useLoaderData();
  const [idx, setIdx] = useState(0);
  const onIndex = useCallback((i: number) => setIdx(i), []);

  return (
    <div>
      <TypingHero />

      <section className="mx-auto max-w-3xl px-[1.15rem] pt-14">
        <SectionHead title="About Me" n="01" />
        <p className="mt-8 text-[1.15rem] leading-[1.75]">
          Sheikh Sanawar Also Known As GamerOwlen. A Dedicated Content Creator, Passionate Gamer, And An Entrepreneur. I Founded KREYSET, A Technology Company. This Is The Official Portfolio Website To Get Everything Of Me.
        </p>
        <Link to="/about" className="btn-soft mt-8 inline-flex items-center gap-4 rounded-2xl px-6 py-3 text-lg">
          Read More <ArrowUpRight className="h-5 w-5" />
        </Link>
      </section>

      <section className="mx-auto max-w-3xl px-[1.15rem] pt-20">
        <SectionHead title="Gallery" n="02" />
        <div className="mt-8">
          {gallery ? <Slideshow items={gallery} index={idx} onIndex={onIndex} />
            : <p className="card-line rounded-3xl p-6">The Gallery Is Temporarily Unavailable. Please Try Again Later.</p>}
        </div>
        <Link to="/gallery" className="btn-soft mt-10 inline-flex items-center gap-4 rounded-2xl px-6 py-3 text-lg">
          View Gallery <ArrowUpRight className="h-5 w-5" />
        </Link>
      </section>

      <section className="mx-auto max-w-3xl px-[1.15rem] pt-20">
        <SectionHead title="Stay Connected" n="03" />
        <div className="mt-8"><SocialLinks /></div>
        <Link to="/stay-connected" className="btn-solid mt-8 inline-flex items-center gap-3 rounded-2xl px-6 py-3 text-lg">
          <Send className="h-5 w-5" /> Send A Message
        </Link>
      </section>

      <section className="mx-auto max-w-3xl px-[1.15rem] pt-20">
        <SectionHead title="Blog" n="04" />
        <div className="mt-8 space-y-4">
          {blog?.length ? blog.slice(0, 8).map((p) => (
            <Link key={p.id} to="/blog/$slug" params={{ slug: p.slug }} className="card-ink block rounded-[1.6rem] px-6 py-5">
              <ProfileIdentity profile={p.author} />
              <p className="mt-3 text-sm">{monthYear(p.published_at)}</p>
              <p className="mt-1 font-serif text-2xl font-bold leading-tight">{p.title}</p>
            </Link>
          )) : <p className="card-line rounded-3xl p-6">No Posts Yet.</p>}
        </div>
        <Link to="/blog" className="btn-solid mt-8 inline-flex items-center gap-3 rounded-2xl px-6 py-3 text-lg">
          Read And Write Blog Posts <ArrowUpRight className="h-5 w-5" />
        </Link>
      </section>

      <section className="mx-auto max-w-3xl px-[1.15rem] pt-20">
        <SectionHead title="Community" n="05" />
        <div className="mt-8"><PinnedProfiles /></div>
        <Link to="/community" className="btn-soft mt-8 inline-flex items-center gap-4 rounded-2xl px-6 py-3 text-lg">
          View Community <ArrowUpRight className="h-5 w-5" />
        </Link>
      </section>

      <section className="mx-auto max-w-3xl px-[1.15rem] pt-20">
        <SectionHead title="Help & Support" n="06" />
        <div className="mt-8 space-y-3">
          {EMAILS.map((e) => <a key={e} data-preserve-case href={`mailto:${e.toLowerCase()}`} className="btn-3d block break-all rounded-2xl px-5 py-3 text-lg">{e}</a>)}
        </div>
        <Link to="/help" className="btn-soft mt-8 inline-flex items-center gap-4 rounded-2xl px-6 py-3 text-lg">
          Get Help <ArrowUpRight className="h-5 w-5" />
        </Link>
      </section>

      <section className="mx-auto max-w-3xl px-[1.15rem] pt-20">
        <SectionHead title="Legal Documentations" n="07" />
        <div className="mt-8 space-y-3">
          {LEGAL.map((l) => (
            <Link key={l.to} to={l.to} className="card-line flex items-center justify-between gap-4 rounded-2xl px-5 py-4 text-lg">
              {l.title} <ArrowUpRight className="h-5 w-5 shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
