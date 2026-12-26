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
import { LiquidGlassCard } from "@/components/LiquidGlass";
import { ProfileIdentity } from "@/components/ProfileIdentity";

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


function SectionHead({ title }: { title: string }) {
  return <h2 className="font-serif text-3xl font-bold tracking-[-0.03em] sm:text-4xl">{title}</h2>;
}

const pill = "liquid-glass-pill mt-6 inline-flex min-h-12 items-center gap-3 px-6";

function Index() {
  const { gallery, blog } = Route.useLoaderData();
  const [idx, setIdx] = useState(0);
  const onIndex = useCallback((i: number) => setIdx(i), []);

  return (
    <div>
      <TypingHero />

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 pt-14 lg:grid-cols-12">
        <LiquidGlassCard className="liquid-glass-elevated lg:col-span-7">
          <SectionHead title="Hi, I’m Sanawar" />
          <p className="mt-5 text-lg leading-relaxed">People Online Know Me As GamerOwlen. I Make Content, I Love Gaming, And I Am Building My Technology Company, KREYSET. Come In And Look Around.</p>
          <Link to="/about" className={pill}>My Story <ArrowUpRight className="h-5 w-5" /></Link>
        </LiquidGlassCard>
        <LiquidGlassCard className="lg:col-span-5">
          <SectionHead title="Say Hello" />
          <div className="mt-5"><SocialLinks /></div>
          <Link to="/stay-connected" className={pill}><Send className="h-5 w-5" /> Send A Message</Link>
        </LiquidGlassCard>
        <LiquidGlassCard className="lg:col-span-6 lg:row-span-2">
          <SectionHead title="Moments" />
          <div className="mt-5">
            {gallery ? <Slideshow items={gallery} index={idx} onIndex={onIndex} />
              : <p>The Gallery Is Taking A Break. Please Try Again Soon.</p>}
          </div>
          <Link to="/gallery" className={pill}>Open Gallery <ArrowUpRight className="h-5 w-5" /></Link>
        </LiquidGlassCard>
        <LiquidGlassCard className="lg:col-span-6">
          <SectionHead title="Latest Writing" />
          <div className="mt-5 grid gap-3">
            {blog?.length ? blog.slice(0, 3).map((p) => (
              <Link key={p.id} to="/blog/$slug" params={{ slug: p.slug }} className="card-ink block rounded-3xl p-4">
                <ProfileIdentity profile={p.author} />
                <p className="mt-2 text-sm text-muted-foreground">{monthYear(p.published_at)}</p>
                <p className="font-serif text-xl font-bold">{p.title}</p>
              </Link>
            )) : <p>Nothing Written Yet. Check Back Soon.</p>}
          </div>
          <Link to="/blog" className={pill}>Read The Blog <ArrowUpRight className="h-5 w-5" /></Link>
        </LiquidGlassCard>
        <LiquidGlassCard className="lg:col-span-6">
          <SectionHead title="Community" />
          <div className="mt-5"><PinnedProfiles /></div>
          <Link to="/community" className={pill}>Meet Everyone <ArrowUpRight className="h-5 w-5" /></Link>
        </LiquidGlassCard>
        <LiquidGlassCard className="lg:col-span-7">
          <SectionHead title="Need A Hand?" />
          <div className="mt-5 grid gap-3">
            {EMAILS.map((e) => <a key={e} data-preserve-case href={`mailto:${e.toLowerCase()}`} className="liquid-glass-pill block break-all px-5 py-3">{e}</a>)}
          </div>
          <Link to="/help" className={pill}>Get Help <ArrowUpRight className="h-5 w-5" /></Link>
        </LiquidGlassCard>
        <LiquidGlassCard className="lg:col-span-5">
          <SectionHead title="The Fine Print" />
          <div className="mt-5 grid gap-1">
            {LEGAL.map((l) => (
              <Link key={l.to} to={l.to} className="flex min-h-11 items-center justify-between gap-4 rounded-full px-3 hover:bg-muted">
                {l.title} <ArrowUpRight className="h-4 w-4 shrink-0" />
              </Link>
            ))}
          </div>
        </LiquidGlassCard>
      </div>
    </div>
  );
}
