import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Instagram, Youtube } from "lucide-react";
import { contactSchema, sendMessage } from "@/lib/portfolio.functions";

export const Route = createFileRoute("/stay-connected")({
  head: () => ({
    meta: [
      { title: "Stay Connected — Sheikh Sanawar" },
      { name: "description", content: "Follow GamerOwlen On Instagram And YouTube, Or Send Sheikh Sanawar A Message." },
      { property: "og:title", content: "Stay Connected — Sheikh Sanawar" },
      { property: "og:description", content: "Follow GamerOwlen Or Send A Message." },
    ],
  }),
  component: StayConnected,
});

const cats = ["WorkWithKREYSET", "WorkWithOwlen", "Inquiries"] as const;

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
  const input = "w-full rounded-md border border-input bg-card px-3 py-2.5 outline-none focus:border-brand";

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-20">
      <h1 className="text-4xl font-bold md:text-6xl">Stay Connected</h1>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <a href="https://www.instagram.com/sheikhsanawar60" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 hover:border-brand">
          <Instagram className="text-brand" /><div><p className="font-semibold">Instagram</p><p className="text-sm text-muted-foreground">@sheikhsanawar60</p></div></a>
        <a href="https://www.youtube.com/@GamerOwlen" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 hover:border-brand">
          <Youtube className="text-brand" /><div><p className="font-semibold">YouTube</p><p className="text-sm text-muted-foreground">/GamerOwlen</p></div></a>
      </div>
      <h2 className="mt-14 text-2xl font-semibold">Send A Message</h2>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <button type="button" key={c} onClick={() => setForm({ ...form, category: c })}
              className={`rounded-full border px-4 py-1.5 text-sm ${form.category === c ? "border-brand bg-brand text-brand-foreground" : "border-border"}`}>{c}</button>
          ))}
        </div>
        <input className={input} placeholder="Your Name" maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-label="Your Name" />
        <input className={input} type="email" placeholder="Your Email" maxLength={255} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-label="Your Email" />
        <textarea className={`${input} min-h-36`} placeholder="Your Message" maxLength={2000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} aria-label="Your Message" />
        {err && <p className="text-sm text-destructive">{err}</p>}
        {status === "sent" && <p className="text-sm text-brand">Your Message Was Received. Thank You!</p>}
        {status === "error" && <p className="text-sm text-destructive">Messages Are Temporarily Unavailable. Your Message Was Not Sent — Please Try Again Later.</p>}
        <button disabled={status === "sending"} className="rounded-md bg-brand px-6 py-3 text-brand-foreground disabled:opacity-50">
          {status === "sending" ? "Sending..." : "Send Message"}</button>
      </form>
    </div>
  );
}
