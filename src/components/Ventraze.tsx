import { lazy, Suspense, useState } from "react";
import { Bot } from "lucide-react";

const Panel = lazy(() => import("./VentrazePanel"));

/** Floating Ventraze - AI! Button. The Chat Loads Only When Opened. */
export function Ventraze() {
  const [open, setOpen] = useState(false);
  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} aria-label="Open Ventraze - AI!"
          className="btn-solid fixed bottom-5 right-4 z-50 flex items-center gap-2 rounded-full px-4 py-3 text-base">
          <Bot className="h-5 w-5" /> Ventraze - AI!
        </button>
      )}
      {open && <Suspense fallback={null}><Panel onClose={() => setOpen(false)} /></Suspense>}
    </>
  );
}
