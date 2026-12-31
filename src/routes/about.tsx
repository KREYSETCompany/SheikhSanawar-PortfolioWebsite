import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { ABOUT_INTRO, ABOUT_SECTIONS } from "@/lib/about-content";
import { Disclaimer, InfoNote } from "@/components/SiteNotes";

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
  return (
    <div data-page="about" className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-[3.3rem] font-bold tracking-tight sm:text-6xl">About Me</h1>
      <h2 className="mt-3 text-xl">Sheikh Sanawar (GamerOwlen)</h2>
      <article className="glass-panel mt-6 rounded-[1.6rem] px-6 py-7">
        <p className="text-[1.3rem] leading-[1.75]">{ABOUT_INTRO}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3"><Link to="/fun-facts" className="btn-solid inline-flex rounded-2xl px-5 py-2.5 text-lg">Know More</Link><InfoNote /></div>
        <div className="mt-10 flex items-center justify-between gap-3"><p className="text-sm text-muted-foreground">Swipe Or Select Next To Read More</p><button type="button" aria-label="Next About Section" onClick={()=>document.getElementById("about-sections")?.scrollBy({left:document.getElementById("about-sections")!.clientWidth,behavior:"smooth"})} className="btn-3d inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold">Next <ArrowRight className="h-4 w-4"/></button></div>
        <div id="about-sections" className="mt-3 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3">
        {ABOUT_SECTIONS.map((sec) => (
          <section key={sec.title} className="card-line h-[28rem] w-full overflow-y-auto shrink-0 snap-start rounded-3xl p-5">
            <h2 className="font-serif text-[2rem] font-bold leading-tight tracking-tight">{sec.title}</h2>
            <div className="mt-3 space-y-3 text-lg leading-relaxed">
              {sec.blocks.map((b, i) => "h3" in b ? <h3 key={i} className="pt-3 font-serif text-2xl font-bold">{b.h3}</h3>
                : "ul" in b ? <ul key={i} className="list-disc space-y-1 pl-6">{b.ul.map((x) => <li key={x}>{x}</li>)}</ul>
                : <p key={i}>{b.p}</p>)}
            </div>
          </section>
        ))}
        </div>
        <Disclaimer />
      </article>
    </div>
  );
}
