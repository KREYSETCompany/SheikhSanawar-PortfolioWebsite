import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { useVersion, LATEST } from "@/lib/versions";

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
      <h2 className="text-xl font-semibold">Versions And Updates</h2>
      <p>Your Version: {v.applied}</p>
      {!v.isLatest && <button type="button" className="btn-solid rounded-2xl px-4 py-2" onClick={v.update}>Update To {LATEST}</button>}
      {v.canUndo && <button type="button" className="btn-3d rounded-2xl px-4 py-2" onClick={v.undo}>Undo Version</button>}
      {v.undone && <p className="text-sm">You Will Move Back To The Latest Version Within 12 Hours.</p>}
    </section>
  );
}
