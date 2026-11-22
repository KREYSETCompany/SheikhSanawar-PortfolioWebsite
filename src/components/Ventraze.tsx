import { lazy, Suspense, useState } from "react";
import { Bot, ShieldCheck } from "lucide-react";

const Panel = lazy(() => import("./VentrazePanel"));
const AGE_CONFIRMATION_KEY = "ss-ventraze-18plus-confirmed-v1";

/** Floating Ventraze - AI! Button With A Self-Declaration 18+ Gate. */
export function Ventraze() {
  const [open, setOpen] = useState(false);
  const [showAgeGate, setShowAgeGate] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const openVentraze = () => {
    try {
      if (window.localStorage.getItem(AGE_CONFIRMATION_KEY) === "yes") {
        setConfirmed(true);
        setOpen(true);
        return;
      }
    } catch {
      // If Storage Is Unavailable, Ask For Confirmation Each Time.
    }
    setShowAgeGate(true);
  };

  const confirmAge = () => {
    if (!confirmed) return;
    try {
      window.localStorage.setItem(AGE_CONFIRMATION_KEY, "yes");
    } catch {
      // The Confirmation Still Applies For This Page View.
    }
    setShowAgeGate(false);
    setOpen(true);
  };

  return (
    <>
      {!open && (
        <button
          onClick={openVentraze}
          aria-label="Open Ventraze - AI!"
          className="btn-solid fixed bottom-5 right-4 z-50 flex items-center gap-2 rounded-2xl px-4 py-3 text-base"
        >
          <Bot className="h-5 w-5" /> Ventraze - AI!
        </button>
      )}
      {showAgeGate && !open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4" role="presentation">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="ventraze-age-title"
            aria-describedby="ventraze-age-description"
            className="card-ink w-full max-w-md rounded-3xl bg-background p-6 sm:p-8"
          >
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border-2 border-ink">
              <ShieldCheck className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 id="ventraze-age-title" className="mt-5 text-center font-serif text-2xl font-bold">
              Adults Only · 18+
            </h2>
            <p id="ventraze-age-description" className="mt-3 text-center text-sm leading-6 text-muted-foreground">
              Ventraze Is An AI And Can Make Mistakes. It Can Discuss Mature Topics, But It Will Not Help With Exploitation, Child Sexual Content, Serious Harm, Crime, Or Non-Consensual Abuse. Your Chats Are Saved In This Browser Only.
            </p>
            <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-ink p-4 text-sm leading-6">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(event) => setConfirmed(event.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-black"
              />
              <span>I Am 18 Or Older. I Understand This AI May Discuss Mature Topics, But It Cannot Provide Illegal, Abusive, Exploitative, Or Harmful Content.</span>
            </label>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              This Is A Self-Declaration, Not Identity Or Age Verification.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowAgeGate(false)}
                className="btn-3d flex-1 rounded-2xl px-4 py-3 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={confirmAge}
                disabled={!confirmed}
                className="btn-solid flex-1 rounded-2xl px-4 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continue
              </button>
            </div>
          </section>
        </div>
      )}
      {open && <Suspense fallback={null}><Panel onClose={() => setOpen(false)} /></Suspense>}
    </>
  );
}
