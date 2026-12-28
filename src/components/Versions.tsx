import { useRef, useState, type PointerEvent } from "react";
import { useLocation } from "@tanstack/react-router";
import { useVersion, LATEST } from "@/lib/versions";

// A Floating Window That Can Be Dragged And Made Small, Like Picture In Picture.
export function UpdateNotice() {
  const v = useVersion();
  const path = useLocation({ select: (l) => l.pathname });
  const [small, setSmall] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const start = useRef<{ x: number; y: number } | null>(null);
  if (!v.pending || (path !== "/" && path !== "/settings")) return null;
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
  };
  const move = (e: PointerEvent) => {
    if (!start.current) return;
    // Keeps The Window On The Screen.
    const x = Math.max(32 - window.innerWidth + 260, Math.min(0, e.clientX - start.current.x));
    const y = Math.max(160 - window.innerHeight, Math.min(0, e.clientY - start.current.y));
    setPos({ x, y });
  };
  const up = () => { start.current = null; };
  return (
    <div role="dialog" aria-label="New Version" style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }} className="fixed bottom-4 right-4 z-[85] w-64 overflow-hidden rounded-3xl border bg-background shadow-2xl">
      <div onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="flex cursor-move touch-none select-none items-center justify-between gap-2 bg-muted px-4 py-2">
        <p className="font-semibold">New Version {LATEST}</p>
        <button type="button" aria-label={small ? "Open Window" : "Make Window Small"} className="h-8 w-8 rounded-full" onClick={() => setSmall(!small)}>{small ? "▢" : "—"}</button>
      </div>
      {!small && (
        <div className="space-y-3 p-4">
          <p className="text-sm">A New Update Is Ready.</p>
          <button type="button" className="btn-solid w-full rounded-2xl px-4 py-2" onClick={v.update}>Update</button>
        </div>
      )}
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
    </section>
  );
}
