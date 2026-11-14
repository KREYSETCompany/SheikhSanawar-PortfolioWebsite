import { createFileRoute, Link } from "@tanstack/react-router";
import { Wordmark } from "@/components/Wordmark";
import photo from "@/assets/gallery/photo-7.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sheikh Sanawar - Portfolio Website" },
      { name: "description", content: "Sheikh Sanawar Also Known As GamerOwlen — Content Creator, Gamer, And Entrepreneur From Hyderabad, India." },
      { property: "og:title", content: "Sheikh Sanawar - Portfolio Website" },
      { property: "og:description", content: "Sheikh Sanawar Also Known As GamerOwlen — Content Creator, Gamer, And Entrepreneur." },
    ],
  }),
  component: Index,
});

const cards = [
  { to: "/about", t: "About Me", d: "Who I Am, What I Do, And Where I Am Heading." },
  { to: "/gallery", t: "Gallery", d: "Photos From My Journey." },
  { to: "/stay-connected", t: "Stay Connected", d: "Follow Me Or Send A Message." },
  { to: "/legal", t: "Legal Documentation", d: "Privacy, Terms, And Cookies." },
] as const;

function Index() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:py-20">
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">Hello, I Am</p>
          <h1 className="mt-3 text-5xl font-bold tracking-tight md:text-7xl">Sheikh Sanawar</h1>
          <p className="mt-4 text-lg text-muted-foreground">Also Known As</p>
          <Wordmark className="mt-2 block text-2xl md:text-4xl" />
          <p className="mt-6 text-base">Content Creator / Gamer / Entrepreneur</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/about" className="rounded-md bg-brand px-5 py-3 text-brand-foreground">About Me</Link>
            <Link to="/stay-connected" className="rounded-md border border-border px-5 py-3">Stay Connected</Link>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute -inset-3 rounded-2xl bg-brand/20 blur-2xl" />
          <img src={photo.url} alt="Sheikh Sanawar In His Signature Look" className="relative aspect-[4/5] w-full rounded-2xl object-cover shadow-glow" />
        </div>
      </section>
      <section className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.to} to={c.to} className="rounded-xl border border-border bg-card p-5 transition hover:border-brand">
            <p className="font-semibold">{c.t}</p>
            <p className="mt-2 text-sm text-muted-foreground">{c.d}</p>
          </Link>
        ))}
        <a href="https://kreyset.lovable.app" target="_blank" rel="noreferrer" className="rounded-xl border border-border bg-card p-5 transition hover:border-brand sm:col-span-2 lg:col-span-4">
          <p className="font-semibold">Manage Your Account</p>
          <p className="mt-2 text-sm text-muted-foreground">Opens The KREYSET Account Hub In A New Tab.</p>
        </a>
      </section>
    </div>
  );
}
