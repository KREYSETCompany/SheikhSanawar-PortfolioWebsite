import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Clock3, Volume2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { ReadAloudButton } from "@/components/ReadAloudButton";
import { VERSIONS, LATEST } from "@/lib/versions";

export const Route = createFileRoute("/version-index")({
  head: () => ({ meta: [
    { title: "Version Index — Sheikh Sanawar" },
    { name: "robots", content: "noindex, nofollow" },
    { name: "description", content: "A Chronological Index Of Website Performance, Reliability, Accessibility, And Interface Updates." },
  ] }),
  component: VersionIndex,
});

function VersionIndex() {
  const overview = "Website Version Index. Latest Recorded Version " + LATEST + ". This page lists published website versions and their performance, reliability, accessibility, and interface changes.";
  return <main className="mx-auto w-full max-w-4xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
    <Link to="/settings" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4"/>Website Settings</Link>
    <header className="mt-7 rounded-3xl border border-border bg-card p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-muted-foreground">Release Archive</p><h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">Version Index</h1></div>
        <span className="rounded-full border border-border px-3 py-1.5 text-sm">Latest · {LATEST}</span>
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">A Chronological Record Of Website Performance, Reliability, Accessibility, And Interface Improvements.</p>
      <div className="mt-4"><ReadAloudButton text={overview}/></div>
    </header>
    <section className="mt-6 space-y-3" aria-label="Website Version History">
      {VERSIONS.map((release) => {
        const description = "Version " + release.id + ". Released " + release.date + ". " + release.notes.join(". ") + ".";
        return <article key={release.id} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Version {release.id}</h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><Clock3 className="h-3.5 w-3.5"/>{release.date}</span>
          </div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">{release.notes.map(note=><li key={note}>{note}</li>)}</ul>
          <div className="mt-4"><ReadAloudButton text={description} label="Listen To Version"/></div>
        </article>;
      })}
    </section>
  </main>;
}
