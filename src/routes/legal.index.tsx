import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, FileText, ShieldCheck } from "lucide-react";
import { Page } from "@/components/PageIntro";
import { LEGAL } from "@/lib/legal";

export const Route = createFileRoute("/legal/")({
  head: () => ({ meta: [
    { title: "Terms, Policies And Guidelines — Sheikh Sanawar" },
    { name: "description", content: "Read The Terms And Conditions, Privacy Policy, And Community Guidelines For The Sheikh Sanawar Website." },
    { property: "og:title", content: "Legal Documentation — Sheikh Sanawar" },
    { property: "og:description", content: "Official Website Policies And Community Documentation." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }
  ] }),
  component: () => (
    <Page title="Terms, Policies And Guidelines">
      <div className="mx-auto mt-6 max-w-4xl space-y-6">
        <section className="rounded-[2rem] border border-glass-edge bg-gradient-to-br from-blue-500/10 via-card to-card p-6 shadow-lg backdrop-blur-xl sm:p-9">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-muted-foreground"><BookOpen className="h-4 w-4" /> Document Library</div>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">Policies, Rights And Responsibilities</h2>
          <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">Review The Documents That Explain How This Website Operates, How Information May Be Handled, And The Standards Expected From Community Members. Each Document Is Organised As A Readable Policy With Numbered Sections.</p>
          <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-2xl border border-glass-edge bg-background/60 p-4"><ShieldCheck className="mb-2 h-5 w-5"/><strong>Read Before Use</strong><p className="mt-1 text-muted-foreground">Understand The Rules That Apply To Accounts And Features.</p></div>
            <div className="rounded-2xl border border-glass-edge bg-background/60 p-4"><FileText className="mb-2 h-5 w-5"/><strong>Current Published Versions</strong><p className="mt-1 text-muted-foreground">Check The Update Date Shown Inside Each Document.</p></div>
          </div>
        </section>
        <div className="space-y-3">
          {LEGAL.map((l) => (
            <Link key={l.to} to={l.to} className="group flex items-center justify-between gap-4 rounded-[1.6rem] border border-glass-edge bg-card/75 px-5 py-5 shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg sm:px-6">
              <span className="min-w-0"><span className="block text-lg font-semibold">{l.title}</span><span className="mt-1 block text-sm leading-6 text-muted-foreground">{l.summary}</span></span>
              <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/>
            </Link>
          ))}
        </div>
        <p className="px-2 text-xs leading-5 text-muted-foreground">These Documents Are Published Website Policies And Are Not A Substitute For Advice From A Qualified Legal Professional. Mandatory Rights Under Applicable Law Remain Unaffected.</p>
      </div>
    </Page>
  ),
});
