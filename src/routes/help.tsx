import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, Send, Volume2, Settings2, SkipForward, MessageCircle, UserRound, Image, ShieldCheck, ExternalLink, Mail, Music2 } from "lucide-react";
import { Page } from "@/components/PageIntro";
import { EMAILS } from "@/lib/contact";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help & Support — Sheikh Sanawar" },
      { name: "description", content: "Find Answers About The Website, Its Features, Settings, And Support Options." },
      { property: "og:title", content: "Help & Support — Sheikh Sanawar" },
      { property: "og:description", content: "Find Answers About The Website, Its Features, Settings, And Support Options." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Help,
});

const faqs = [
  { question: "Why Does The Music Not Start By Itself?", answer: "Web Browsers Usually Block Audio From Playing Automatically Until You Interact With The Website. Use The Music Control To Start Or Pause The Background Track. You Can Also Turn Website Music Off At Any Time From Website Settings.", icon: Volume2, label: "Audio And Music" },
  { question: "Where Are My Website Settings Saved?", answer: "Website Preferences Such As Theme, Motion, Sound, And Display Options Are Saved Locally In This Browser On This Device. They Are Not Automatically Linked To Your KREYSET Account And May Not Sync When You Change Devices Or Browsers.", icon: Settings2, label: "Website Settings" },
  { question: "How Do I Skip The Opening Animation?", answer: "You Can Double-Tap Or Double-Click During The Opening Animation To Skip It. You Can Also Enable Reduce Motion In Website Settings To Minimise Animations Across Supported Website Elements.", icon: SkipForward, label: "Accessibility" },
  { question: "How Do I Send A Message?", answer: "Open Stay Connected And Choose The Relevant Contact Category, Such As Work With KREYSET, Work With Owlen, Or General Inquiries. Complete The Message Form And Submit It. A Received Confirmation Is Shown Only When The Message Has Been Successfully Saved.", icon: MessageCircle, label: "Contact" },
  { question: "Where Do I Manage My KREYSET Account?", answer: "Select Manage Your Account To Open The KREYSET Account Hub In A New Tab. Account Registration, Sign-In, And Account Settings Are Managed There. This Portfolio Website Does Not Operate A Separate Account System.", icon: UserRound, label: "Account" },
  { question: "Can I Download Photos?", answer: "Yes. Open A Photo In The Gallery And Use The Available Download Control. Photos Are Provided For Personal Viewing. Please Respect The Ownership And Rights Notice Displayed With The Gallery Content.", icon: Image, label: "Gallery" },
  { question: "What Do The Legal Documents Explain?", answer: "The Terms And Conditions Explain The Rules For Using The Website. The Privacy Policies Describe Information Handling And Privacy Practices. The Community Guidelines Explain Expected Behaviour When Using Community Features. Open The Relevant Document From The Legal Documentation Cards To Read Its Full Sections.", icon: ShieldCheck, label: "Legal" },
  { question: "What Do The Website Icons And Logos Mean?", answer: "Provider Logos Identify The Service Associated With A Contact Or Social Link. An External-Link Arrow Indicates That A Link Opens Another Destination. A Downward Chevron Indicates That A Card Can Expand To Reveal More Information. If A Logo Or Icon Is Unclear, Use The Text Label Shown With It Rather Than Relying On The Symbol Alone.", icon: ExternalLink, label: "Icons And Logos" },
];

function Help() {
  return (
    <Page title="Help & Support">
      <div className="mt-10 space-y-3">
        {faqs.map(({ question, answer, icon: Icon, label }) => (
          <details key={question} className="card-line group overflow-hidden rounded-2xl">
            <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-5 sm:px-6">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-glass-edge bg-muted/70"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
                <span className="mt-1 block text-base font-semibold leading-snug sm:text-lg">{question}</span>
              </span>
              <ChevronDown className="h-5 w-5 shrink-0 transition-transform duration-300 group-open:rotate-180" />
            </summary>
            <div className="px-4 pb-4 sm:px-5">
              <div className="rounded-xl border border-glass-edge bg-muted/45 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-card"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Answer</p>
                    <p className="mt-2 text-sm leading-7 sm:text-base">{answer}</p>
                  </div>
                </div>
              </div>
            </div>
          </details>
        ))}
      </div>

      <section className="card-line mt-8 rounded-2xl p-5 sm:p-6" aria-labelledby="icon-guide-title">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-muted"><Music2 className="h-5 w-5" /></span>
          <h2 id="icon-guide-title" className="text-xl font-semibold">Icons & Logos Guide</h2>
        </div>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">Logos Identify Their Official Providers Or Brands. The Text Beside Each Logo Shows The Destination Or Contact Purpose. Website Action Icons Indicate Common Controls, Such As Expanding Information, Opening A Link, Or Sending An Email.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-glass-edge bg-muted/40 p-3"><ChevronDown className="h-5 w-5" /><p className="mt-2 text-sm font-semibold">Expand</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Opens Or Closes More Information.</p></div>
          <div className="rounded-xl border border-glass-edge bg-muted/40 p-3"><ExternalLink className="h-5 w-5" /><p className="mt-2 text-sm font-semibold">Open Link</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Takes You To The Linked Destination.</p></div>
          <div className="rounded-xl border border-glass-edge bg-muted/40 p-3"><Mail className="h-5 w-5" /><p className="mt-2 text-sm font-semibold">Email</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Opens Your Email Application.</p></div>
        </div>
      </section>

      <h2 className="mt-12 text-2xl">Emails</h2>
      <div className="mt-4 space-y-3">{EMAILS.map((e) => <a key={e} data-preserve-case href={`mailto:${e.toLowerCase()}`} className="btn-3d block rounded-2xl px-5 py-3 text-lg break-all">{e}</a>)}</div>
      <p className="mt-10 text-lg">Still Need Help?</p>
      <Link to="/stay-connected" className="btn-solid mt-4 inline-flex items-center gap-3 rounded-2xl px-6 py-3 text-lg"><Send className="h-5 w-5" /> Send A Message</Link>
    </Page>
  );
}
