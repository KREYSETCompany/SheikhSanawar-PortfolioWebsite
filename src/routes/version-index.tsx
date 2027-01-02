import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Clock3, Search } from "lucide-react";
import { ReadAloudButton } from "@/components/ReadAloudButton";
import { VERSIONS, LATEST, nextVersionId } from "@/lib/versions";

export const Route = createFileRoute("/version-index")({
  head: () => ({ meta: [
    { title: "Version Index — Sheikh Sanawar" },
    { name: "robots", content: "noindex, nofollow" },
    { name: "description", content: "A Chronological Index Of Website Performance, Reliability, Accessibility, And Interface Updates." },
  ] }),
  component: VersionIndex,
});

function VersionIndex() {
  const [search, setSearch] = useState("");
  const overview = "Website Version Index. Latest Recorded Version " + LATEST + ". This page lists published website versions and their performance, reliability, accessibility, and interface changes.";
  const term = search.trim().toLowerCase();
  const releases = VERSIONS.filter((release) =>
    !term || [release.id, release.date, release.title, release.category, release.why ?? "", ...release.areas, ...release.notes].some((value) => value.toLowerCase().includes(term)),
  );

  return <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
    <Link to="/settings" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4"/>Website Settings</Link>
    <header className="mt-7 overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      <div className="bg-gradient-to-br from-muted/70 via-card to-card p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-muted-foreground">Release Archive</p><h1 className="mt-2 font-serif text-3xl font-bold sm:text-5xl">Version Index</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">A Verified Record Of Website Performance, Reliability, Accessibility, And Interface Improvements.</p></div>
          <div className="rounded-2xl border border-border bg-background/70 px-4 py-3 text-right"><p className="text-xs text-muted-foreground">Latest Recorded</p><p className="mt-1 text-2xl font-bold tabular-nums">{LATEST}</p></div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground">Next Sequence: {nextVersionId(LATEST)}</span>
          <span className="text-xs text-muted-foreground">A Version Is Listed Only After Its Changes Are Recorded As A Release.</span>
        </div>
        <div className="mt-5"><ReadAloudButton text={overview}/></div>
      </div>
      <div className="border-t border-border p-4 sm:p-5">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/>
          <input data-preserve-case aria-label="Search Version History" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search Versions, Dates, Or Changes" className="field min-h-11 w-full rounded-xl pl-10 pr-4 text-sm"/>
        </label>
      </div>
    </header>
    <section className="mt-6 space-y-3" aria-label="Website Version History">
      {releases.length ? releases.map((release) => {
        const description = `Version ${release.id}. ${release.title}. Released ${release.date}. ${release.why ?? ""} ${release.notes.join(". ")}. Areas: ${release.areas.join(", ")}.`;
        return <article key={release.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:border-foreground/30 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Version {release.id}</h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Clock3 className="h-3.5 w-3.5"/>{release.date}</span>
          </div>
          <p className="mt-1 font-medium">{release.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{release.category} · {release.areas.join(", ")}</p>
          {release.why && <p className="mt-2 text-sm leading-6">Why: {release.why}</p>}
          <ul className="mt-3 grid gap-2 text-sm leading-6 text-muted-foreground sm:grid-cols-2">{release.notes.map(note=><li key={note} className="flex items-start gap-2 rounded-xl bg-muted/35 px-3 py-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/60"/><span>{note}</span></li>)}</ul>
          <div className="mt-4"><ReadAloudButton text={description} label="Listen To Version"/></div>
        </article>;
      }) : <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No Matching Version History Found.</div>}
    </section>
  </main>;
}
