import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Me — Sheikh Sanawar" },
      { name: "description", content: "About Sheikh Sanawar Also Known As GamerOwlen: Content Creator, Gamer, Entrepreneur, And Founder Of KREYSET." },
      { property: "og:title", content: "About Me — Sheikh Sanawar" },
      { property: "og:description", content: "Content Creator, Gamer, Entrepreneur, And Founder Of KREYSET." },
    ],
  }),
  component: About,
});

const facts = [
  ["Name", "Sheikh Sanawar"],
  ["Creator Name", "GamerOwlen"],
  ["Roles", "Content Creator, Gamer, Entrepreneur"],
  ["Education", "Intermediate 1st Year (2026)"],
  ["Location", "Hyderabad, Telangana, India"],
  ["Languages For Content", "Hindi And English"],
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-xs uppercase tracking-[0.3em] text-brand">{title}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-20">
      <h1 className="text-4xl font-bold md:text-6xl">About Me</h1>
      <p className="mt-6 text-lg">
        I Am Sheikh Sanawar, Also Known As GamerOwlen. I Am A Content Creator, A Gamer, And An Entrepreneur, Based In Hyderabad, Telangana, India.
      </p>
      <dl className="mt-10 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
        {facts.map(([k, v]) => (
          <div key={k} className="bg-card p-4">
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd className="mt-1 font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <Section title="Interests">
        <p>I Am Mostly Focused On Technology, Gaming, Content Creation, And My Studies. In School, I Enjoy English, Hindi, Telugu, Social Studies, And Biological Science.</p>
      </Section>
      <Section title="Gaming And Content Creation">
        <p>GamerOwlen Is My Public Creator And Gaming Identity. I Started It On 8 August 2026, After Around Two Years Of Learning About Gaming And Content Creation.</p>
        <p>My Content Includes Gaming Videos, Gameplay, Challenges, Livestreams, Gaming Updates, Technology Content, Vlogs, And Behind-The-Scenes Moments.</p>
      </Section>
      <Section title="Entrepreneurship And KREYSET">
        <p>On 8 August 2026, I Founded KREYSET — A Technology Company Inspired By The Word "Keyset", Meaning "A Keyboard Of Technologies". Its Mission Is Advanced, Modern, Seamless, Affordable, Smarter, Faster, And Better Technologies All Over The World.</p>
        <p>KREYSET Is A Separate Company; This Website Is My Personal Portfolio.</p>
      </Section>
      <Section title="Known Projects">
        <ul className="list-disc space-y-1 pl-5">
          <li>KREYSET - Website (Completed)</li>
          <li>Sheikh Sanawar - Portfolio Website (Completed)</li>
          <li>Ventraze - AI!, U2U, MultiRack, WorkHours, Bigpany (Planned Or In Development)</li>
        </ul>
      </Section>
      <Section title="Goals And Future Plans">
        <p>These Are Goals, Not Current Achievements:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Grow GamerOwlen And Expand Content Into More Languages Over Time.</li>
          <li>Build KREYSET Into A Global Technology Company.</li>
          <li>Launch The Planned KREYSET Products When They Are Ready.</li>
        </ul>
      </Section>
    </div>
  );
}
