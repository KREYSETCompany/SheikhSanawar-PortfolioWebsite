import { Link } from "@tanstack/react-router";
import { ArrowLeft, FileText, ShieldCheck, Scale } from "lucide-react";

type LegalSection = { readonly title: string; readonly paragraphs: readonly string[]; readonly bullets?: readonly string[] };

export function LegalDocument({ title, subtitle, updated, documentId, children }: { title: string; subtitle: string; updated: string; documentId: string; children: readonly LegalSection[] }) {
  return (
    <div data-legal-document className="legal-document mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link to="/legal" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Legal Library</Link>
      <article className="overflow-hidden border border-[color:var(--legal-gold-edge)] bg-[color:var(--legal-paper)] text-[color:var(--legal-ink)] shadow-2xl">
        <header className="relative border-b-2 border-[color:var(--legal-gold)] px-6 py-10 text-center sm:px-12 sm:py-14">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[color:var(--legal-gold)] text-[color:var(--legal-gold)]"><Scale className="h-7 w-7" /></div>
          <p className="text-[0.68rem] font-bold uppercase tracking-[.28em] text-[color:var(--legal-muted)]">Sheikh Sanawar • Official Website Document</p>
          <div className="mx-auto my-5 h-px max-w-28 bg-[color:var(--legal-gold)]" />
          <h1 className="mx-auto max-w-4xl font-serif text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{title}</h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-[color:var(--legal-muted)] sm:text-base">{subtitle}</p>
          <div className="mx-auto mt-8 grid max-w-3xl gap-px overflow-hidden border border-[color:var(--legal-gold-edge)] bg-[color:var(--legal-gold-edge)] text-left sm:grid-cols-2">
            <div className="bg-[color:var(--legal-paper)] p-4"><span className="block text-[0.65rem] font-bold uppercase tracking-widest text-[color:var(--legal-muted)]">Document Reference</span><strong className="mt-1 block text-sm">{documentId}</strong></div>
            <div className="bg-[color:var(--legal-paper)] p-4"><span className="block text-[0.65rem] font-bold uppercase tracking-widest text-[color:var(--legal-muted)]">Last Updated</span><strong className="mt-1 block text-sm">{updated}</strong></div>
          </div>
          <p className="mt-7 text-[0.65rem] font-semibold uppercase tracking-[.24em] text-[color:var(--legal-muted)]">Read Carefully • Retain For Reference</p>
        </header>
        <div className="grid gap-8 p-5 sm:p-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="h-fit border border-[color:var(--legal-gold-edge)] bg-[color:var(--legal-paper-alt)] p-4 lg:sticky lg:top-24">
            <p className="mb-3 border-b border-[color:var(--legal-gold-edge)] pb-3 text-xs font-bold uppercase tracking-[.16em]">Contents</p>
            <nav className="max-h-[65vh] space-y-1 overflow-y-auto text-sm">{children.map((section, index) => <a key={section.title} href={`#section-${index + 1}`} className="block rounded px-2 py-2 leading-5 text-[color:var(--legal-muted)] hover:bg-[color:var(--legal-gold-wash)] hover:text-[color:var(--legal-ink)]"><span className="mr-2 text-[color:var(--legal-gold)]">{String(index + 1).padStart(2, "0")}</span>{section.title}</a>)}</nav>
          </aside>
          <div className="min-w-0">
            <div className="mb-8 border-l-4 border-[color:var(--legal-gold)] bg-[color:var(--legal-gold-wash)] p-4 text-sm leading-6"><div className="mb-1 flex items-center gap-2 font-bold"><ShieldCheck className="h-4 w-4" /> Important Notice</div>This document describes the current published website rules and practices. It must be read subject to mandatory rights and requirements under applicable law. Where a provision conflicts with mandatory law, the mandatory legal requirement prevails.</div>
            <div className="space-y-9">
              {children.map((section, index) => (
                <section id={`section-${index + 1}`} key={section.title} className="scroll-mt-28 border-b border-[color:var(--legal-gold-edge)] pb-8 last:border-0">
                  <div className="mb-3 flex items-baseline gap-3"><span className="font-serif text-xl font-bold text-[color:var(--legal-gold)]">{String(index + 1).padStart(2, "0")}.</span><h2 className="font-serif text-xl font-bold tracking-tight sm:text-2xl">{section.title}</h2></div>
                  <div className="space-y-4 text-[.96rem] leading-8 text-[color:var(--legal-ink)]">{section.paragraphs.map((paragraph, p) => <p key={p}>{paragraph}</p>)}</div>
                  {section.bullets && <ul className="mt-4 list-disc space-y-2 pl-6 text-[.96rem] leading-7">{section.bullets.map((bullet, b) => <li key={b}>{bullet}</li>)}</ul>}
                </section>
              ))}
            </div>
            <div className="mt-8 border border-[color:var(--legal-gold-edge)] bg-[color:var(--legal-paper-alt)] p-5 text-sm leading-6"><strong>Questions And Requests</strong><p className="mt-2">Contact Help@KREYSET.com. Do Not Include Passwords, One-Time Codes, Recovery Links, Or Unnecessary Sensitive Information In Correspondence.</p></div>
            <footer className="mt-12 border-t-2 border-[color:var(--legal-gold)] pt-8">
              <div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-end">
                <div><p className="text-[0.65rem] font-bold uppercase tracking-[.2em] text-[color:var(--legal-muted)]">Issued By</p><p className="mt-2 font-serif text-xl font-bold">Sheikh Sanawar</p><p className="mt-1 max-w-sm text-sm leading-6 text-[color:var(--legal-muted)]">Founder, CEO, President, Chairman</p><p className="mt-5 text-xs text-[color:var(--legal-muted)]">© {new Date().getFullYear()} Sheikh Sanawar. All Rights Reserved.</p></div>
                <div className="min-w-48"><p className="mb-2 text-[0.65rem] font-bold uppercase tracking-[.2em] text-[color:var(--legal-muted)]">Founder’s Signature</p><img src="/sheikh-sanawar-signature.svg" alt="Signature Of Sheikh Sanawar" className="h-16 w-52 object-contain object-left" /><div className="mt-2 border-t border-[color:var(--legal-ink)] pt-2 text-xs text-[color:var(--legal-muted)]">Sheikh Sanawar • Document Publisher</div></div>
              </div>
            </footer>
          </div>
        </div>
      </article>
    </div>
  );
}
