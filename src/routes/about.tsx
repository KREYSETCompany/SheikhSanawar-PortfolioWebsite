import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { createPortal } from "react-dom";
import { ABOUT_FACTS, ABOUT_INTRO, ABOUT_SECTIONS } from "@/lib/about-content";
import { Heart, Info, X } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Me — Sheikh Sanawar" },
      { name: "description", content: "Know More About Sheikh Sanawar (GamerOwlen). Explore His World Beyond The Imaginations With Some Endless Stories." },
      { property: "og:title", content: "About Me — Sheikh Sanawar" },
      { property: "og:description", content: "Know More About Sheikh Sanawar (GamerOwlen). Explore His World Beyond The Imaginations With Some Endless Stories." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: About,
});

function About() {
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(false);
  return (
    <div data-page="about" className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-[3.3rem] font-bold tracking-tight sm:text-6xl">About Me</h1>
      <h2 className="mt-3 text-xl">Sheikh Sanawar (GamerOwlen)</h2>
      <article className="glass-panel mt-8 rounded-[1.6rem] px-6 py-7">
        <p className="text-[1.3rem] leading-[1.75]">{ABOUT_INTRO}</p>
        <div className="mt-6 flex items-center gap-2">
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="dialog" className="btn-solid inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-lg">
            Know More
          </button>
        </div>
        {open && createPortal(
          <div role="dialog" aria-label="Know More" className="glass-panel fixed left-1/2 top-1/2 z-[60] max-h-[80vh] -translate-x-1/2 -translate-y-1/2 w-[min(24rem,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl bg-background p-4">
            <div className="flex items-center gap-2">
              <p className="mr-auto text-lg font-semibold">Know More</p>
              <button onClick={() => setInfo(!info)} aria-label="Information About These Details" aria-expanded={info} className="btn-3d grid h-9 w-9 place-items-center rounded-full"><Info className="h-4 w-4" /></button>
              <button onClick={() => setOpen(false)} aria-label="Close" className="btn-3d grid h-9 w-9 place-items-center rounded-full"><X className="h-4 w-4" /></button>
            </div>
            {info && <p role="status" className="mt-3 rounded-xl bg-muted px-4 py-2 text-sm">These Information Is Based On Reports Of 2026.</p>}
            <dl className="mt-3 grid gap-2">
              {ABOUT_FACTS.map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-muted px-4 py-2">
                  <dt className="text-sm text-muted-foreground">{k}</dt>
                  <dd>{k === "Relationship" ? <span className="inline-flex items-center gap-2"><Heart className="h-4 w-4 text-icon-pink" fill="currentColor" />{v}</span> : v}</dd>
                </div>
              ))}
            </dl>
          </div>, document.body
        )}
        {ABOUT_SECTIONS.map((sec) => (
          <section key={sec.title} className="mt-10">
            <h2 className="font-serif text-[2rem] font-bold leading-tight tracking-tight">{sec.title}</h2>
            <div className="mt-3 space-y-3 text-lg leading-relaxed">
              {sec.blocks.map((b, i) => "h3" in b ? <h3 key={i} className="pt-3 font-serif text-2xl font-bold">{b.h3}</h3>
                : "ul" in b ? <ul key={i} className="list-disc space-y-1 pl-6">{b.ul.map((x) => <li key={x}>{x}</li>)}</ul>
                : <p key={i}>{b.p}</p>)}
            </div>
          </section>
        ))}
      </article>
    </div>
  );
}
