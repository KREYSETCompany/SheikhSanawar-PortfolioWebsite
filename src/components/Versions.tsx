import { Link } from "@tanstack/react-router";
import { ArrowUpRight, History, Sparkles } from "lucide-react";
import { useVersion, LATEST, VERSIONS, nextVersionId } from "@/lib/versions";

// Shown On The Notifications Page When A New Version Is Ready.
export function UpdateNotice() {
  const v = useVersion();
  if (!v.pending) return null;
  return (
    <Link to="/settings" className="card-line mt-10 flex items-center gap-3 rounded-3xl p-5">
      <Sparkles className="h-6 w-6 shrink-0" />
      <span>Version {LATEST} Is Ready. Open Website Settings To Update.</span>
    </Link>
  );
}

export function VersionPanel() {
  const v = useVersion();
  return (
    <section className="card-line mt-6 space-y-3 rounded-3xl p-5">
      <h2 className="flex items-center gap-2 text-xl font-semibold"><History className="h-5 w-5"/>Versions And Updates</h2>
      <div className="flex flex-wrap items-center justify-between gap-2"><p>Your Version: {v.applied}</p><p className="text-xs text-muted-foreground">Next Sequence: {nextVersionId(LATEST)}</p></div>
      <Link to="/version-index" className="btn-3d inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm">Version Index <ArrowUpRight className="h-4 w-4"/></Link>
      <div className="space-y-4 pt-2">
        {VERSIONS.map((release) => <article key={release.id} className="rounded-2xl border border-border bg-background/40 p-4">
          <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Version {release.id}</h3><time className="text-xs text-muted-foreground">{release.date}</time></div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{release.notes.map((note) => <li key={note}>{note}</li>)}</ul>
        </article>)}
      </div>
      {!v.isLatest && <button type="button" className="btn-solid rounded-2xl px-4 py-2" onClick={v.update}>Update To {LATEST}</button>}
      {v.canUndo && <button type="button" className="btn-3d rounded-2xl px-4 py-2" onClick={v.undo}>Undo Version</button>}
      {v.undone && <p className="text-sm">You Will Move Back To The Latest Version Within 12 Hours.</p>}
    </section>
  );
}
