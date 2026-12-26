import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Page } from "@/components/PageIntro";

const SECTIONS: [string, string[]][] = [
  ['Our Purpose', ['The Community Is A Place To Share Ideas, Gaming, Creativity, And Projects With Respect. These Guidelines Apply To Profiles, Posts, Comments, Messages, Calls, And Media.']],
  ['Respect Others', ['Harassment, Bullying, Threats, Hate Speech, And Personal Attacks Are Not Permitted. Disagree With Ideas Without Attacking People.']],
  ['Safety And Young Users', ['Sexual Content, Exploitation Or Grooming Of Children, Graphic Violence, Promotion Of Self-Harm, And Dangerous Instructions Are Strictly Prohibited.']],
  ['Privacy And Consent', ['Do Not Share Another Person’s Private Information, Messages, Photographs, Or Recordings Without Permission.']],
  ['Honesty And Ownership', ['Do Not Impersonate Others, Run Scams, Post Spam, Or Deliberately Mislead. Share Only Work That You Own Or Are Allowed To Use, And Give Credit.']],
  ['Reporting', ['Report Harmful Behaviour To Help@KREYSET.com With A Link Or Screenshot Where Lawful And Safe. If Someone Is In Immediate Danger, Contact Local Emergency Services.']],
  ['Enforcement And Appeals', ['Content May Be Removed And Accounts Restricted Or Closed, Depending On Severity And History. If You Believe A Decision Was Mistaken, You May Request A Review By Email.']],
];

export const Route = createFileRoute("/legal/community-guidelines")({
  head: () => ({ meta: [
    { title: "Community Guidelines — Sheikh Sanawar" }, { name: "description", content: "Community Guidelines For The Sheikh Sanawar Portfolio Website." },
    { property: "og:title", content: "Community Guidelines — Sheikh Sanawar" }, { property: "og:description", content: "Community Guidelines For This Website." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: () => (
    <Page title="Community Guidelines">
      <Link to="/legal" className="mt-4 inline-flex items-center gap-2 hover:underline"><ArrowLeft className="h-4 w-4" /> Legal</Link>
      <p className="mt-6 text-sm text-muted-foreground">Last Updated: 26 December 2026</p>
      <div className="mt-6 space-y-8 text-base leading-relaxed">
        {SECTIONS.map(([heading, paragraphs], i) => (
          <section key={heading} className="space-y-3">
            <h2 className="font-serif text-2xl font-bold">{i + 1}. {heading}</h2>
            {paragraphs.map((t) => <p key={t}>{t}</p>)}
          </section>
        ))}
      </div>
    </Page>
  ),
});
