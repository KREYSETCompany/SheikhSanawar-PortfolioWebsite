import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Radio, Send } from "lucide-react";
import { FaDiscord, FaFacebook, FaInstagram, FaLinkedin, FaMedium, FaPinterest, FaReddit, FaTelegram, FaTwitch, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { SiKick, SiSubstack } from "react-icons/si";
import type { IconType } from "react-icons";
import { toast } from "sonner";
import { contactSchema, sendMessage } from "@/lib/portfolio.functions";

export const Route = createFileRoute("/stay-connected")({
  head: () => ({
    meta: [
      { title: "Stay Connected — Sheikh Sanawar" },
      { name: "description", content: "Follow Sheikh Sanawar On Instagram And YouTube, Or Send A Message." },
      { property: "og:title", content: "Stay Connected — Sheikh Sanawar" },
      { property: "og:description", content: "Follow Sheikh Sanawar Or Send A Message." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StayConnected,
});

const cats = ["WorkWithKREYSET", "WorkWithOwlen", "Inquiries"] as const;

/** Only Confirmed Links Are Linked. Others Wait For Sheikh Sanawar To Share The Exact URL. */
const platforms: { name: string; icon: IconType | typeof Radio; color: string; url?: string }[] = [
  { name: "YouTube", icon: FaYoutube, color: "text-brand-youtube", url: "https://www.youtube.com/@GamerOwlen" },
  { name: "Instagram", icon: FaInstagram, color: "text-brand-instagram", url: "https://www.instagram.com/sheikhsanawar60" },
  { name: "X", icon: FaXTwitter, color: "text-foreground" },
  { name: "Facebook", icon: FaFacebook, color: "text-brand-facebook" },
  { name: "Reddit", icon: FaReddit, color: "text-brand-reddit" },
  { name: "Twitch", icon: FaTwitch, color: "text-brand-twitch" },
  { name: "Kick", icon: SiKick, color: "text-brand-kick" },
  { name: "Discord", icon: FaDiscord, color: "text-brand-discord" },
  { name: "Pinterest", icon: FaPinterest, color: "text-brand-pinterest" },
  { name: "LinkedIn", icon: FaLinkedin, color: "text-brand-linkedin" },
  { name: "Telegram", icon: FaTelegram, color: "text-brand-telegram" },
  { name: "Medium", icon: FaMedium, color: "text-foreground" },
  { name: "Substack", icon: SiSubstack, color: "text-brand-substack" },
  { name: "Rooter", icon: Radio, color: "text-foreground" },
];

/** Shown Exactly As In Sheikh Sanawar's Reference. The Inquiries Inbox Is Marked As Not Working Yet. */
const emails: { label: string; address?: string; error?: boolean }[] = [
  { label: "WorkWithKREYSET@Gmail.Com", address: "workwithkreyset@gmail.com" },
  { label: "WorkWithOwlen@Gmail.Com", address: "workwithowlen@gmail.com" },
  { label: "Inquires@KREYSET.Com", error: true },
];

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

      <div className="mt-10 flex flex-wrap gap-3" aria-label="Social Platforms">
        {platforms.map(({ name, icon: I, color, url }) => url ? (
          <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={`${name} (Opens In A New Tab)`} title={name}
            className="btn-3d grid h-14 w-14 place-items-center rounded-2xl"><I className={`h-7 w-7 ${color}`} /></a>
        ) : (
          <button key={name} type="button" aria-label={`${name} · Link Coming Soon`} title={`${name} · Link Coming Soon`}
            onClick={() => toast(`${name} Link Coming Soon`, { description: "This Profile Link Will Be Added Once It Is Confirmed." })}
            className="btn-3d grid h-14 w-14 place-items-center rounded-2xl"><I className={`h-7 w-7 ${color}`} /></button>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">YouTube /GamerOwlen And Instagram @sheikhsanawar60 Are Live. Other Profile Links Are Coming Soon.</p>

      <h2 className="mt-14 font-serif text-4xl font-bold tracking-tight">Email</h2>
      <ul className="mt-5 space-y-3 text-lg">
        {emails.map((e) => (
          <li key={e.label} className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Mail className="h-5 w-5 shrink-0" />
            {e.address ? <a href={`mailto:${e.address}`} className="break-all hover:underline">{e.label}</a> : <span className="break-all">{e.label}</span>}
            {e.error && <span className="rounded-full bg-destructive px-2.5 py-0.5 text-sm text-destructive-foreground">Temporary Error</span>}
          </li>
        ))}
      </ul>

      <h2 className="mt-16 font-serif text-4xl font-bold tracking-tight">Send A Message</h2>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <p className="text-lg">Category</p>
        <div className="flex flex-wrap gap-3">
          {cats.map((c) => (
            <button type="button" key={c} onClick={() => setForm({ ...form, category: c })} aria-pressed={form.category === c}
              className={`rounded-2xl px-4 py-2 text-base ${form.category === c ? "btn-solid" : "btn-3d"}`}>{c}</button>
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
