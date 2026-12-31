import { Link } from "@tanstack/react-router";
import { ArrowLeft, FileText, ShieldCheck } from "lucide-react";

type LegalSection = { readonly title: string; readonly paragraphs: readonly string[]; readonly bullets?: readonly string[] };
export function LegalDocument({ title, subtitle, updated, documentId, children }: { title: string; subtitle: string; updated: string; documentId: string; children: readonly LegalSection[] }) {
  return <div data-legal-document className="legal-document mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
    <Link to="/legal" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Legal Library</Link>
    <article className="overflow-hidden rounded-[2rem] border border-glass-edge bg-card/80 shadow-xl backdrop-blur-xl">
      <header className="border-b border-glass-edge bg-gradient-to-br from-blue-500/10 via-card to-card px-6 py-9 sm:px-10 sm:py-12">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-muted-foreground"><FileText className="h-4 w-4" /> Official Website Documentation</div>
        <h1 className="mt-5 max-w-3xl font-sans text-3xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">{subtitle}</p>
        <div className="mt-7 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-2xl border border-glass-edge bg-background/65 p-4"><span className="block text-xs text-muted-foreground">Document Reference</span><strong className="mt-1 block">{documentId}</strong></div>
          <div className="rounded-2xl border border-glass-edge bg-background/65 p-4"><span className="block text-xs text-muted-foreground">Last Updated</span><strong className="mt-1 block">{updated}</strong></div>
        </div>
      </header>
      <div className="grid gap-8 p-5 sm:p-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-glass-edge bg-background/60 p-4 lg:sticky lg:top-24">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">On This Document</p>
          <nav className="max-h-[60vh] space-y-1 overflow-y-auto text-sm">{children.map((section, index) => <a key={section.title} href={`#section-${index + 1}`} className="block rounded-lg px-2 py-2 text-muted-foreground hover:bg-muted hover:text-foreground">{index + 1}. {section.title}</a>)}</nav>
        </aside>
        <div className="min-w-0">
          <div className="mb-8 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm leading-6"><div className="mb-1 flex items-center gap-2 font-semibold"><ShieldCheck className="h-4 w-4" /> Please Read Carefully</div>This document describes the current intended rules and practices for this website. It should be read together with the other applicable legal documents. If a provision conflicts with a mandatory legal right, the mandatory legal requirement prevails.</div>
          <div className="space-y-10">{children.map((section, index) => <section id={`section-${index + 1}`} key={section.title} className="scroll-mt-28 border-b border-glass-edge pb-8 last:border-0">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{index + 1}. {section.title}</h2>
            <div className="mt-4 space-y-4 text-[.97rem] leading-7 text-foreground/85">{section.paragraphs.map((paragraph, p) => <p key={p}>{paragraph}</p>)}</div>
            {section.bullets && <ul className="mt-4 list-disc space-y-2 pl-6 text-[.97rem] leading-7 text-foreground/85">{section.bullets.map((bullet, b) => <li key={b}>{bullet}</li>)}</ul>}
          </section>)}</div>
          <div className="mt-8 rounded-2xl border border-glass-edge bg-muted/40 p-5 text-sm leading-6"><strong>Questions And Requests</strong><p className="mt-2">Contact Help@KREYSET.com. Do not include passwords, one-time codes, recovery links, or unnecessary sensitive information in correspondence.</p></div>
        </div>
      </div>
    </article>
  </div>;
}
