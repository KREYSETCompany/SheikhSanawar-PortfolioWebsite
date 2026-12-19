import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, Send } from "lucide-react";
import { Page } from "@/components/PageIntro";
import { EMAILS } from "@/lib/contact";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help & Support — Sheikh Sanawar" },
      { name: "description", content: "If You Have Any Issues, Complaint, Request, Or Doubts. We Are Here For Helping And Supporting You Through Mobile Number, And Emails." },
      { property: "og:title", content: "Help & Support — Sheikh Sanawar" },
      { property: "og:description", content: "If You Have Any Issues, Complaint, Request, Or Doubts. We Are Here For Helping And Supporting You Through Mobile Number, And Emails." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Help,
});

const faqs = [
  ["Why Does The Music Not Start By Itself?", "Browsers Block Sound Until You Tap Something. Press The Play Button At The Bottom Right To Start \"Velvet Love\". You Can Turn Music Off In Website Settings."],
  ["Where Are My Website Settings Saved?", "Only On This Device, In This Browser. They Are Not Linked To Any Account And Do Not Sync To Other Devices."],
  ["How Do I Skip The Opening Animation?", "Double-Tap Or Double-Click Anywhere During The Animation. You Can Also Turn On Reduce Motion In Website Settings."],
  ["How Do I Send A Message?", "Open Stay Connected, Pick A Category (WorkWithKREYSET, WorkWithOwlen, Or Inquiries), And Send Your Message. You Will Only See \"Received\" When It Was Really Saved."],
  ["Where Do I Manage My KREYSET Account?", "Tap Manage Your Account. It Opens The KREYSET Account Hub In A New Tab. This Portfolio Has No Accounts Of Its Own."],
  ["Can I Download Photos?", "Yes, From The Gallery, For Personal Viewing Only. All Photos Belong To Sheikh Sanawar."],
];

function Help() {
  return (
    <Page title="Help & Support">
      <div className="mt-10 space-y-4">
        {faqs.map(([q, a]) => (
          <details key={q} className="card-line group rounded-2xl px-6 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg">
              {q}<ChevronDown className="h-5 w-5 shrink-0 transition group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-base leading-relaxed">{a}</p>
          </details>
        ))}
      </div>
      <h2 className="mt-12 text-2xl">Emails</h2>
      <div className="mt-4 space-y-3">{EMAILS.map((e) => <a key={e} data-preserve-case href={`mailto:${e.toLowerCase()}`} className="btn-3d block rounded-2xl px-5 py-3 text-lg break-all">{e}</a>)}</div>
      <p className="mt-10 text-lg">Still Need Help?</p>
      <Link to="/stay-connected" className="btn-solid mt-4 inline-flex items-center gap-3 rounded-2xl px-6 py-3 text-lg"><Send className="h-5 w-5" /> Send A Message</Link>
    </Page>
  );
}
