import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, Gamepad2, Instagram, Send, Video, Youtube } from "lucide-react";
import photo from "@/assets/gallery/photo-7.jpg.asset.json";
import { Slideshow } from "@/components/Slideshow";
import { galleryQuery } from "@/lib/queries";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sheikh Sanawar - Portfolio Website" },
      { name: "description", content: "Sheikh Sanawar Also Known As GamerOwlen — Content Creator, Gamer, And Entrepreneur From Hyderabad, India." },
      { property: "og:title", content: "Sheikh Sanawar - Portfolio Website" },
      { property: "og:description", content: "Sheikh Sanawar Also Known As GamerOwlen — Content Creator, Gamer, And Entrepreneur." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(galleryQuery).catch(() => null),
  component: Index,
});

const roles = [
  { icon: Video, label: "Content Creator" },
  { icon: Gamepad2, label: "Gamer" },
  { icon: BriefcaseBusiness, label: "Entrepreneur" },
];

function SectionHead({ title, n }: { title: string; n: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <h2 className="font-serif text-5xl font-bold tracking-tight">{title}</h2>
      <span className="pt-2 text-sm">{n}</span>
    </div>
  );
}

function Index() {
  const gallery = useQuery(galleryQuery);
  const [idx, setIdx] = useState(0);
  const onIndex = useCallback((i: number) => setIdx(i), []);

  return (
    <div>
      <section className="relative h-[calc(100svh-3.6rem-5px)] min-h-[30rem] overflow-hidden">
        <img src={photo.url} alt="Sheikh Sanawar In His Signature Look" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-photo-glass via-photo-glass/40 to-transparent" />
        <div className="relative flex h-full flex-col items-center justify-end px-[1.15rem] pb-14 text-center text-on-photo">
          <h1 className="rise-in font-serif text-[2.9rem] font-bold leading-none tracking-tight sm:text-7xl">Sheikh Sanawar</h1>
          <p className="rise-in mt-5 text-2xl sm:text-3xl" style={{ animationDelay: "120ms" }}>GamerOwlen</p>
          <div className="rise-in mt-8 grid w-full max-w-xl grid-cols-3 gap-2" style={{ animationDelay: "240ms" }}>
            {roles.map(({ icon: I, label }) => (
              <span key={label} className="flex min-w-0 items-center justify-center gap-1.5 rounded-2xl border-2 border-photo-glass bg-photo-glass px-2 py-3 text-[0.8rem] shadow-[0_6px_0_var(--photo-glass)] backdrop-blur-md sm:text-base">
                <I className="h-4 w-4 shrink-0" /><span className="truncate">{label}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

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
          {gallery.data ? <Slideshow items={gallery.data} index={idx} onIndex={onIndex} />
            : gallery.isError ? <p className="card-line rounded-3xl p-6">The Gallery Is Temporarily Unavailable. Please Try Again Later.</p>
            : <div className="aspect-[4/5] animate-pulse rounded-[1.6rem] bg-muted" />}
        </div>
        <Link to="/gallery" className="btn-soft mt-10 inline-flex items-center gap-4 rounded-2xl px-6 py-3 text-lg">
          View Gallery <ArrowUpRight className="h-5 w-5" />
        </Link>
      </section>

      <section className="mx-auto max-w-3xl px-[1.15rem] pt-20">
        <SectionHead title="Stay Connected" n="03" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <a href="https://www.instagram.com/sheikhsanawar60" target="_blank" rel="noreferrer" className="btn-3d flex items-center gap-3 rounded-2xl px-5 py-4">
            <Instagram className="h-6 w-6 shrink-0" /><span className="min-w-0"><span className="block text-lg">Instagram</span><span className="block text-sm text-muted-foreground">@sheikhsanawar60</span></span>
          </a>
          <a href="https://www.youtube.com/@GamerOwlen" target="_blank" rel="noreferrer" className="btn-3d flex items-center gap-3 rounded-2xl px-5 py-4">
            <Youtube className="h-6 w-6 shrink-0" /><span className="min-w-0"><span className="block text-lg">YouTube</span><span className="block text-sm text-muted-foreground">/GamerOwlen</span></span>
          </a>
        </div>
        <Link to="/stay-connected" className="btn-solid mt-8 inline-flex items-center gap-3 rounded-2xl px-6 py-3 text-lg">
          <Send className="h-5 w-5" /> Send A Message
        </Link>
      </section>
    </div>
  );
}
