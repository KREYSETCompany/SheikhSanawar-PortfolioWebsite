import { createFileRoute, Link } from "@tanstack/react-router";
import { Disclaimer, InfoNote } from "@/components/SiteNotes";

const URL = "https://sheikhsanawar.lovable.app/fun-facts";
const TITLE = "Fun Facts About Sheikh Sanawar (GamerOwlen)";
const DESC = "Fun Facts About Sheikh Sanawar (GamerOwlen): His Writing Style, SHOWF Motto, Languages, Favourite Creators, And KREYSET.";
const FACTS: [string, string][] = [
  ["What Is GamerOwlen?", "GamerOwlen Is The Online Name Of Sheikh Sanawar For Gaming And Content Creation. It Started On 8 August 2026."],
  ["What Is KREYSET?", "KREYSET Is A Technology Company Founded By Sheikh Sanawar On 2 December 2024."],
  ["What Does SHOWF Mean?", "Status, Honor, Oath, Wealth, And Fame. It Is My Personal Motto."],
  ["Why Do I Capitalize Every Word?", "It Is My Own Writing Style. Some People Joke About It, And It Has Become Part Of My Online Identity."],
  ["Which Creators Do I Follow?", "Techno Gamerz, Dream, PewDiePie, Technoblade, BeastBoyShub, And GamerFleet."],
  ["Which Languages Will My Content Use?", "Mainly Hindi And English. I Plan To Add More Through Dubbing And Translation."],
  ["What Setup Do I Use?", "An Older Computer And A Mobile Phone."],
  ["Relationship: Sidra Parmin", "I And Sidra Met While I Was Creating A Small Group For KREYSET."],
  ["Where Do I Live?", "Hyderabad, India."],
];

export const Route = createFileRoute("/fun-facts")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { name: "robots", content: "index, follow, max-snippet:-1" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: URL },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: FunFacts,
});

function FunFacts() {
  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl">{TITLE}</h1>
      <InfoNote />
      <article className="glass-panel mt-6 rounded-[1.6rem] px-6 py-7">
        {FACTS.map(([q, a]) => (
          <section key={q} className="mb-6">
            <h2 className="font-serif text-2xl font-bold">{q}</h2>
            <p className="mt-2 text-lg leading-relaxed">{a}</p>
          </section>
        ))}
        <Link to="/about" className="underline">Back To About Me</Link>
        <Disclaimer />
      </article>
    </div>
  );
}
