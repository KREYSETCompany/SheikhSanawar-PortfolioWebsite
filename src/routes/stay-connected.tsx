import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send } from "lucide-react";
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
      <div className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
        {emails.map((e) => <a key={e.label} data-preserve-case href={`mailto:${e.address}`} className="glass-card flex min-w-[min(100%,20rem)] max-w-[22rem] snap-start items-center gap-4 rounded-[1.65rem] border border-glass-edge bg-card/50 p-5 backdrop-blur-xl transition-transform hover:-translate-y-0.5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-glass-edge bg-background/60"><span className="flex items-center gap-1.5"><img src="/kreyset.png" alt="KREYSET" className="h-7 w-7 rounded-lg object-contain"/><img src="/gmail.png" alt="Gmail" className="h-7 w-7 rounded-lg object-contain"/></span></span>
          <span className="min-w-0 flex-1"><span className="block text-xs text-muted-foreground">Gmail · {e.address.includes("WorkWithOwlen") ? "GamerOwlen" : e.address.includes("WorkWithKREYSET") ? "KREYSET" : "KREYSET (Registered Name)"}</span><span className="mt-1 block break-all text-sm font-semibold">{e.address}</span></span>
          <span className="shrink-0 text-xs font-semibold">Visit ↗</span>
        </a>)}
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
