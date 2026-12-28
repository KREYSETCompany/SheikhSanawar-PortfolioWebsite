import { Link, useLocation } from "@tanstack/react-router";
import { useVersion, LATEST } from "@/lib/versions";

export function UpdateNotice() {
  const v = useVersion();
  const path = useLocation({ select: (l) => l.pathname });
  if (!v.pending || (path !== "/" && path !== "/settings")) return null;
  return (
    <div role="dialog" aria-label="New Version" className="fixed bottom-4 left-4 right-4 z-[85] mx-auto max-w-sm space-y-3 bg-background p-5 shadow-2xl">
      <p className="text-xl font-semibold">New Version {LATEST}</p>
      <p className="text-sm">No Download Needed. It Updates Right Away.</p>
      <button type="button" className="btn-solid w-full rounded-2xl px-4 py-2" onClick={v.update}>Update</button>
    </div>
  );
}

export function VersionPanel() {
  const v = useVersion();
  return (
    <section className="card-line mt-6 space-y-3 rounded-3xl p-5">
      <h2 className="text-xl font-semibold">Versions And Updates</h2>
      <p>Your Version: {v.applied}</p>
      {!v.isLatest && <button type="button" className="btn-solid rounded-2xl px-4 py-2" onClick={v.update}>Update To {LATEST}</button>}
      {v.canUndo && <button type="button" className="btn-3d rounded-2xl px-4 py-2" onClick={v.undo}>Undo Version</button>}
      {v.undone && <p className="text-sm">You Will Move Back To The Latest Version Within 12 Hours.</p>}
      <Link to="/versions" className="block underline">View Version Index</Link>
    </section>
  );
}
