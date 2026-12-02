import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { AtSign, Briefcase, Cake, GraduationCap, Heart, MapPin, User, type LucideIcon } from "lucide-react";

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

const facts: { icon: LucideIcon; color: string; label: string; value: string }[] = [
  { icon: Heart, color: "text-icon-pink", label: "", value: "Sidra Parmin" },
  { icon: User, color: "text-icon-blue", label: "Name", value: "Sheikh Sanawar" },
  { icon: AtSign, color: "text-icon-purple", label: "Also Known As", value: "GamerOwlen" },
  { icon: Cake, color: "text-icon-orange", label: "Date Of Birth", value: "14/12/2010" },
  { icon: GraduationCap, color: "text-icon-sky", label: "Education", value: "Intermediate First Year (As Of 2026)" },
  { icon: Briefcase, color: "text-icon-gold", label: "Profession", value: "Content Creator, Gamer And Entrepreneur" },
  { icon: MapPin, color: "text-icon-red", label: "Current Location", value: "Hyderabad, India" },
];

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-serif text-[2rem] font-bold leading-tight tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 text-lg leading-relaxed">{children}</div>
    </section>
  );
}

function About() {
  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-[3.3rem] font-bold tracking-tight sm:text-6xl">About Me</h1>

      <article className="mt-10 bg-gradient-to-b from-muted to-card pb-8 shadow-[0_14px_30px_-12px_oklch(0_0_0/0.45)]">
        <p className="text-[1.3rem] leading-[1.75]">
          Sheikh Sanawar Also Known As GamerOwlen. A Dedicated Content Creator, Passionate Gamer, And An Entrepreneur. I Founded KREYSET, A Technology Company. This Is The Official Portfolio Website To Get Everything Of Me.
        </p>
        <Part title="Early Life"><p>I Was Born On 14 December 2010 And Grew Up In India.</p></Part>
        <Part title="Gaming And Technology"><p>I Am A Gamer And Content Creator, Known Online As GamerOwlen.</p></Part>
        <Part title="Entrepreneurship"><p>I Founded KREYSET, A Technology Company.</p></Part>
        <Part title="Interests">
          <p>I Am Mostly Focused On Technology, Gaming, Content Creation, And My Studies. In School, I Enjoy English, Hindi, Telugu, Social Studies, And Biological Science.</p>
        </Part>
        <Part title="Content Creation">
          <p>I Started GamerOwlen On 8 August 2026, After Around Two Years Of Learning About Gaming And Content Creation. My Content Includes Gaming Videos, Gameplay, Challenges, Livestreams, Gaming Updates, Technology Content, Vlogs, And Behind-The-Scenes Moments, Mainly In Hindi And English.</p>
        </Part>
        <Part title="KREYSET">
          <p>I Founded KREYSET On 8 August 2026. The Name Comes From "Keyset" — "A Keyboard Of Technologies". Its Mission: Advanced, Modern, Seamless, Affordable, Smarter, Faster, And Better Technologies All Over The World.</p>
          <p>KREYSET Is A Separate Company. This Website Is My Personal Portfolio.</p>
        </Part>
        <Part title="Known Projects">
          <ul className="list-disc space-y-1 pl-6">
            <li>KREYSET - Website (Completed)</li>
            <li>Sheikh Sanawar - Portfolio Website (Completed)</li>
            <li>Ventraze - AI!, U2U, MultiRack, WorkHours, And Bigpany (Planned Or In Development)</li>
          </ul>
        </Part>
        <Part title="Goals And Future Plans">
          <p>These Are Goals, Not Current Achievements:</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Grow GamerOwlen And Expand My Content Into More Languages Over Time.</li>
            <li>Build KREYSET Into A Global Technology Company.</li>
            <li>Launch The Planned KREYSET Products When They Are Ready.</li>
          </ul>
        </Part>
      </article>

      <div className="mt-12 grid gap-4 sm:grid-cols-2">
        {facts.map(({ icon: I, color, label, value }) => (
          <div key={value} className="card-line rounded-[1.6rem] px-7 py-6">
            <I className={`h-7 w-7 ${color}`} strokeWidth={2} />
            {label && <p className="mt-4 text-sm tracking-[0.08em]">{label}</p>}
            <p className={`${label ? "mt-2" : "mt-4"} text-xl`}>{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
