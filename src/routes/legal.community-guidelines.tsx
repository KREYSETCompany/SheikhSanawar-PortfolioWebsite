import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Page } from "@/components/PageIntro";

const SECTIONS: [string, string[]][] = [
  ['Purpose And Scope', ['These Guidelines Establish The Minimum Standards For Participation In The Sheikh Sanawar Community. They Apply To Profiles, Posts, Comments, Questions, Answers, Messages, Calls, Uploaded Media, And Any Other Community Feature.', 'Use Of The Website Requires Respect For Other People, Their Rights, Their Privacy, And Applicable Law. These Guidelines Supplement The Terms And Conditions And Privacy Policy.']],
  ['Respectful Communication', ['Treat Other Members With Courtesy. Criticise Ideas, Claims, Or Work Without attacking, humiliating, or targeting the person who shared them.', 'Harassment, Bullying, Threats, Stalking, Persistent Unwanted Contact, Doxxing, And Discriminatory Abuse Are Not Permitted.']],
  ['Safety Of Children And Young Users', ['Sexual Exploitation, Grooming, Sexualised content involving minors, requests for intimate images, and attempts to move minors into unsafe interactions are prohibited.', 'Do Not Encourage Self-Harm, Dangerous Challenges, Violence, Substance Misuse, Or Other Activities That Could Put A Young Person At Risk. Report Serious Safety Concerns Through The Available Reporting Channels.']],
  ['Privacy And Personal Information', ['Do Not Publish Another Person’s Private Information, Private Messages, Contact Details, Precise Location, Or Personal Records Without A Lawful Basis And Appropriate Permission.', 'Do Not Attempt To Identify, Track, Profile, Or Expose Another Member. Share Only The Personal Information You Intend To Make Public.']],
  ['Consent And Media', ['Obtain Appropriate Permission Before Uploading Images, Audio, Video, Or Recordings That Identify Other People, Especially Where They Have A Reasonable Expectation Of Privacy.', 'Do Not Use Media To threaten, embarrass, impersonate, exploit, or misrepresent another person.']],
  ['Authenticity And Impersonation', ['Do Not Impersonate Another Person, Organisation, Public Figure, Or Official Account. Do Not Misrepresent Your identity, authority, qualifications, or relationship with KREYSET.', 'Use accurate account information and do not create misleading profiles intended to deceive other members.']],
  ['Intellectual Property And Attribution', ['Upload Only Content You Created, Own, Or Are Authorised To Use. Respect Copyright, Trademark, Privacy, Publicity, And Other Applicable Rights.', 'Give clear attribution where required by a licence or accepted practice. Do Not Remove Rights Notices Or Present Another Person’s Work As Your Own.']],
  ['Spam, Fraud, And Manipulation', ['Do Not Send Unsolicited Bulk Messages, Repeated Promotional Content, Scam Links, Phishing Requests, Fake Offers, Or Misleading solicitations.', 'Do Not Artificially Inflate Views, Likes, Comments, Rankings, Or Other Engagement Metrics Through Bots, coordinated manipulation, or deceptive methods.']],
  ['Prohibited Content And Conduct', ['Do Not Publish Illegal Content, malware, credential theft attempts, instructions intended to facilitate harm, or material that threatens the security of the Website or its members.', 'Do Not evade moderation, exploit software vulnerabilities, interfere with service availability, or access accounts and data without permission.']],
  ['Questions, Answers, And Posts', ['Keep Questions Relevant And Understandable. Answers Should Address The Question And Avoid Unnecessary Personal Attacks Or Promotional Content.', 'Do Not Answer Your Own Question Through Another Account Or Otherwise Manipulate Discussion Integrity. Do Not Publish duplicate or deliberately misleading posts to dominate community spaces.']],
  ['Reporting And Review', ['Use The Website’s Reporting Features Where Available. Include The Relevant Link And A Clear Explanation. Do Not Submit Reports You Know To Be False Or Use Reporting To Harass Another Member.', 'For additional assistance, contact Help@KREYSET.com. If Someone Appears To Be In Immediate Danger, Contact The Appropriate Local Emergency Service.']],
  ['Moderation And Enforcement', ['Depending On The Nature, Severity, And Repetition Of Conduct, KREYSET Or The Website Operator May Remove Content, limit features, restrict accounts, or suspend access where permitted by law and applicable policies.', 'Moderation decisions may consider context, credible reports, account history, safety risks, and legal requirements. Not Every Report Will Result In Removal.']],
  ['Appeals And Changes', ['If You Believe A Moderation Decision Was Incorrect, You May Request A Review Through Help@KREYSET.com. Provide The Relevant Account Details And Content Reference, But Do Not Send Passwords Or Authentication Codes.', 'These Guidelines May Be Updated As Features, Risks, And Legal Requirements Change. The Published Version On This Page Is The Version That Applies At The Time Of Use.']],
];

export const Route = createFileRoute("/legal/community-guidelines")({
  head: () => ({ meta: [
    { title: "Community Guidelines — Sheikh Sanawar" }, { name: "description", content: "Community Guidelines For The Sheikh Sanawar Portfolio Website." },
    { property: "og:title", content: "Community Guidelines — Sheikh Sanawar" }, { property: "og:description", content: "Community Guidelines For This Website." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: () => (
    <Page title="Community Guidelines">
      <Link to="/legal" className="mt-4 inline-flex items-center gap-2 hover:underline"><ArrowLeft className="h-4 w-4" /> Legal</Link>
      <p className="mt-6 text-sm text-muted-foreground">Last Updated: 28 December 2026</p>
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
