import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Send } from "lucide-react";
import { SocialLinks } from "@/components/SocialLinks";
import { contactSchema, sendMessage } from "@/lib/portfolio.functions";

export const Route = createFileRoute("/stay-connected")({
  head: () => ({
    meta: [
      { title: "Stay Connected — Sheikh Sanawar" },
      { name: "description", content: "Being Connected With Sheikh Sanawar On Other Social Media Platforms Across The Internet, Will Help You To Find Much More From Sheikh Sanawar." },
      { property: "og:title", content: "Stay Connected — Sheikh Sanawar" },
      { property: "og:description", content: "Being Connected With Sheikh Sanawar On Other Social Media Platforms Across The Internet, Will Help You To Find Much More From Sheikh Sanawar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StayConnected,
});

const cats = ["WorkWithKREYSET", "WorkWithOwlen", "Inquiries", "Email", "Help", "Support"] as const;
const catEmail: Record<(typeof cats)[number], string> = { WorkWithKREYSET: "WorkWithKREYSET@Gmail.com", WorkWithOwlen: "WorkWithOwlen@Gmail.com", Inquiries: "Inquiries@KREYSET.com", Email: "Email@KREYSET.com", Help: "Help@KREYSET.com", Support: "Support@KREYSET.com" };


/** Shown Exactly As In Sheikh Sanawar's Reference. The Inquiries Inbox Is Marked As Not Working Yet. */
import { EMAILS } from "@/lib/contact";
const emails = EMAILS.map((label) => ({ label, address: label.toLowerCase(), error: false }));

function StayConnected() {
  const [form, setForm] = useState({ category: "Inquiries" as (typeof cats)[number], name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");

  const submit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    const p = contactSchema.safeParse(form);
    if (!p.success) { setErr(p.error.issues[0]?.message ?? "Please Check The Form"); return; }
    setErr(""); setStatus("sending");
    try {
      const r = await sendMessage({ data: p.data });
      if (r.ok) { setStatus("sent"); setForm({ ...form, name: "", email: "", message: "" }); }
      else setStatus("error");
    } catch { setStatus("error"); }
  };
  const input = "field w-full px-5 py-3 text-lg";

  return (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-[2.45rem] font-bold tracking-tight sm:text-6xl">Stay Connected</h1>
      <p className="mt-3 text-xl">Follow Along Or Reach Out.</p>

      <div className="mt-10"><SocialLinks /></div>

      <h2 className="mt-14 font-serif text-4xl font-bold tracking-tight">Email</h2>
      <div className="relative mt-5">
       <div id="email-card-rail" className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none]">
        {emails.map((e) => { const gmail=e.address.toLowerCase().endsWith("@gmail.com"); return <article key={e.label} style={{"--brand-accent":gmail?"#4285f4":"#3978ff"} as React.CSSProperties} className="email-brand-card liquid-glass flex min-h-[14.5rem] min-w-[min(78vw,17rem)] snap-start flex-col items-center justify-between rounded-[1.65rem] p-4 text-center sm:min-w-[17rem] sm:p-5">
          <img src={gmail?"/gmail.png":"/kreyset.png"} alt={gmail?"Gmail":"KREYSET"} className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-full bg-white p-2 object-contain sm:h-20 sm:w-20 sm:p-2.5"/>
          <p data-preserve-case className="max-w-full break-all text-base font-semibold tracking-tight sm:text-lg">{e.address}</p>
          <a data-preserve-case href={`mailto:${e.address}`} className="email-brand-visit inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold">Visit Email <ArrowRight className="h-4 w-4"/></a>
        </article>; })}
       </div>
       <button type="button" aria-label="Next Email Card" onClick={()=>document.getElementById("email-card-rail")?.scrollBy({left:document.getElementById("email-card-rail")!.clientWidth*.82,behavior:"smooth"})} className="btn-3d absolute -right-2 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full"><ArrowRight className="h-5 w-5"/></button>
      </div>

      <h2 className="mt-16 font-serif text-4xl font-bold tracking-tight">Send A Message</h2>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <p className="text-lg">Send To</p>
        <div className="flex flex-wrap gap-3">
          {cats.map((c) => (
            <button type="button" key={c} onClick={() => setForm({ ...form, category: c })} aria-pressed={form.category === c}
              className={`break-all rounded-2xl px-4 py-2 text-base ${form.category === c ? "btn-solid" : "btn-3d"}`}>{catEmail[c]}</button>
          ))}
        </div>
        <input className={input} placeholder="Your Name" maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-label="Your Name" />
        <input className={input} type="email" placeholder="Your Email" maxLength={255} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-label="Your Email" />
        <textarea className={`${input} min-h-40`} placeholder="Your Message" maxLength={2000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} aria-label="Your Message" />
        {err && <p className="text-base text-destructive">{err}</p>}
        {status === "sent" && <p className="text-base text-success">Your Message Was Received. Thank You!</p>}
        {status === "error" && <p className="text-base text-destructive">Messages Are Temporarily Unavailable. Your Message Was Not Sent — Please Try Again Later.</p>}
        <button disabled={status === "sending"} className="btn-solid inline-flex items-center gap-3 rounded-2xl px-7 py-3 text-lg disabled:opacity-50">
          <Send className="h-5 w-5" /> {status === "sending" ? "Sending..." : "Send Message"}</button>
      </form>
    </div>
  );
}
