import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, BookOpen, ChevronLeft, ChevronRight, CircleHelp, CircleUserRound, Eye, FileText, Globe, Image, Lock, MessageCircle, Search, Send, Settings2, ShieldCheck, SkipForward, UserRound, Users, Volume2 } from "lucide-react";
import { Page } from "@/components/PageIntro";
import { ReadAloudButton } from "@/components/ReadAloudButton";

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
  { question: "Why Does The Music Not Start By Itself?", answer: "Web Browsers Usually Block Audio From Playing Automatically Until You Interact With The Website. Use The Music Control To Start Or Pause The Background Track. You Can Also Turn Website Music Off In Website Settings.", icon: Volume2 },
  { question: "Where Are My Website Settings Saved?", answer: "Website Preferences Such As Theme, Sound, And Display Options Are Saved Locally In This Browser On This Device. They Are Not Automatically Linked To Your KREYSET Account.", icon: Settings2 },
  { question: "How Do I Skip The Opening Animation?", answer: "Double-Click During The Opening Animation To Skip It. You Can Also Enable Reduce Motion In Website Settings.", icon: SkipForward },
  { question: "How Do I Send A Message?", answer: "Open Stay Connected, Choose The Relevant Contact Category, Complete The Message Form, And Submit It. A Confirmation Appears After The Message Has Been Saved.", icon: MessageCircle },
  { question: "Where Do I Manage My KREYSET Account?", answer: "Select Manage Your Account To Open The KREYSET Account Hub. Registration, Sign-In, And Account Settings Are Managed There.", icon: UserRound },
  { question: "Can I Download Photos?", answer: "Open A Photo In The Gallery And Use The Download Control. Please Respect The Ownership And Rights Notice Displayed With Gallery Content.", icon: Image },
  { question: "What Do The Legal Documents Explain?", answer: "The Terms And Conditions Explain Website Rules. The Privacy Policies Describe Information Handling. The Community Guidelines Explain Expected Behaviour In Community Features.", icon: ShieldCheck },
  { question: "How Do I Find A Page?", answer: "Open The Main Navigation And Select The Page Card You Want To Visit.", icon: Search },
  { question: "How Do I Update My Profile Picture?", answer: "Open Your KREYSET Account, Go To Profile Settings, Select A New Image, And Save Your Changes.", icon: CircleUserRound },
  { question: "Why Is My Profile Picture Not Showing?", answer: "Check That Your Image Was Saved Successfully And That Your Browser Can Load Images. Refresh The Page After Updating Your Profile.", icon: Eye },
  { question: "How Do I Publish A Blog Post?", answer: "Sign In, Open Blog, Use The Post Composer, Add Your Content And Media, Then Publish. Your Post Must Meet The Website Rules.", icon: BookOpen },
  { question: "Why Is A Blog Image Missing?", answer: "Check That The Image Upload Completed And That The Post Was Saved With Its Media. Refresh The Post And Try Again If The Image Still Does Not Appear.", icon: Image },
  { question: "How Do I Edit My Blog Post?", answer: "Open Your Published Post While Signed In With The Account That Created It. Use The Available Edit Controls And Save Your Changes.", icon: FileText },
  { question: "How Do I Use Questions And Answers?", answer: "Open Q&A To Browse Available Questions. Sign In To Submit A Question Or Participate Where Those Actions Are Available.", icon: CircleHelp },
  { question: "How Do I Use Community Features?", answer: "Open Community To Discover Profiles And Available Community Content. Sign-In Is Required For Account-Based Interactions.", icon: Users },
  { question: "Where Can I See Notifications?", answer: "Open Notifications From The Account Navigation To Review Available Account And Website Updates.", icon: Bell },
  { question: "How Do I Change The Website Theme?", answer: "Open Website Settings, Find Theme, And Select Light, Dark, Or System. Your Choice Is Saved In This Browser.", icon: Settings2 },
  { question: "How Do I Protect My Account?", answer: "Use A Unique Password, Keep Your Sign-In Details Private, And Review Account Security Options. Never Share Verification Codes.", icon: Lock },
  { question: "Can I Use The Website On Mobile?", answer: "Yes. The Website Supports Mobile And Desktop Layouts. Use Your Browser's Standard Zoom And Accessibility Options If Needed.", icon: Globe },
  { question: "How Do I Contact Support?", answer: "Open Stay Connected And Send A Message With A Clear Description Of The Issue. Include The Page Name And Relevant Details, But Never Send Passwords Or Verification Codes.", icon: Send },
];

function Help() {
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const current = faqs[active] ?? faqs[0]!;
  const Icon = current.icon;
  const move = (direction: number) => {
    setActive((value) => (value + direction + faqs.length) % faqs.length);
    setExpanded(false);
  };

  return (
    <Page title="Help & Support">
      <div className="mt-10">
        <div className="card-ink relative overflow-hidden rounded-3xl p-5 sm:p-7" aria-live="polite">
          <div className="flex min-h-64 flex-col">
            <div className="flex items-center justify-between gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-glass-edge bg-muted/70"><Icon className="h-6 w-6" aria-hidden="true" /></span>
              <span className="text-sm tabular-nums text-muted-foreground">{active + 1} / {faqs.length}</span>
            </div>
            <h2 className="mt-7 text-xl font-semibold leading-snug sm:text-2xl">{current.question}</h2>
            {expanded && <div className="mt-5 space-y-3"><p className="text-base leading-7 text-muted-foreground">{current.answer}</p><ReadAloudButton text={current.question + ". " + current.answer} label="Read Answer Aloud"/></div>}
            <div className="mt-auto pt-7">
              <button type="button" onClick={() => setExpanded((value) => !value)} className="btn-soft rounded-full px-5 py-2.5 text-sm font-semibold">
                {expanded ? "Show Less" : "View Answer"}
              </button>
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <button type="button" onClick={() => move(-1)} aria-label="Previous Help Card" className="btn-3d inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full p-0"><ChevronLeft className="h-5 w-5" /></button>
          <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5">
            {faqs.map((item, i) => <button key={item.question} type="button" aria-label={`Open Help Card ${i + 1}`} aria-current={i === active ? "step" : undefined} onClick={() => { setActive(i); setExpanded(false); }} className={`h-2 rounded-full transition-all ${i === active ? "w-6 bg-foreground" : "w-2 bg-muted-foreground/40"}`} />)}
          </div>
          <button type="button" onClick={() => move(1)} aria-label="Next Help Card" className="btn-3d inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full p-0"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>
      <p className="mt-10 text-lg">Still Need Help?</p>
      <Link to="/stay-connected" className="btn-solid mt-4 inline-flex items-center gap-3 rounded-2xl px-6 py-3 text-lg"><Send className="h-5 w-5" /> Send A Message</Link>
    </Page>
  );
}
