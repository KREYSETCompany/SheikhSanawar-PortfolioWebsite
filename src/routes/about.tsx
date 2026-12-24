import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ABOUT_FACTS, ABOUT_INTRO, ABOUT_SECTIONS } from "@/lib/about-content";
import { ChevronDown, Heart, Info } from "lucide-react";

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
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-[3.3rem] font-bold tracking-tight sm:text-6xl">About Me</h1>
      <h2 className="mt-3 text-xl">Sheikh Sanawar (GamerOwlen)</h2>
      <article className="glass-panel mt-8 rounded-[1.6rem] px-6 py-7">
        <p className="text-[1.3rem] leading-[1.75]">{ABOUT_INTRO}</p>
        <div className="mt-6 flex items-center gap-2">
          <button onClick={() => setOpen(!open)} aria-expanded={open} className="btn-solid inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-lg">
            Know More <ChevronDown className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && <button onClick={() => setInfo(!info)} aria-label="Information About These Details" aria-expanded={info}
            className="btn-3d grid h-7 w-7 place-items-center rounded-full"><Info className="h-3.5 w-3.5" /></button>}
        </div>
        {open && info && <p role="status" className="mt-3 rounded-xl bg-muted px-4 py-2 text-sm">These Information Is Based On Reports Of 2026.</p>}
        {open && (
          <dl className="mt-4 grid gap-2 sm:grid-cols-2">
            {ABOUT_FACTS.map(([k, v]) => (
              <div key={k} className="glass-panel rounded-2xl px-4 py-3">
                <dt className="text-sm text-muted-foreground">{k}</dt>
                <dd className="mt-1 text-lg">{k === "Relationship" ? <span className="inline-flex items-center gap-2"><Heart className="h-4 w-4 text-icon-pink" fill="currentColor" />{v}</span> : v}</dd>
              </div>
            ))}
          </dl>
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
