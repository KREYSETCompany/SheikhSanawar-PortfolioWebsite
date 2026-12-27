import { useState } from "react";
import { Info } from "lucide-react";

export function InfoNote() {
  const [open, setOpen] = useState(false);
  return (
    <div className="contents">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="About This Information" className="btn-3d grid h-9 w-9 place-items-center rounded-full"><Info className="h-4 w-4" /></button>
      {open && <p className="mt-2 basis-full rounded-xl bg-muted px-4 py-2 text-sm">All Information On This Website Is Written By Ventraze - AI Using Different Sources, Such As YouTube, Instagram, X, Facebook, Pinterest, Reddit, Quora, Twitch, Rooter, Jotter, Discord, Kick, Bluesky, LinkedIn, And More. It Might Contain Rumors, False Information, Or Hate Speech. Please Verify It Before Relying On It.</p>}
    </div>
  );
}

export function Disclaimer() {
  return (
    <aside className="mt-10 space-y-3 text-sm italic text-muted-foreground">
      <p>Disclaimer: The Information About Sheikh Sanawar, GamerOwlen, And KREYSET May Get Outdated Over Time. The Above Information Was Written By Ventraze - AI As A Part Of A Digital Promotional Campaign By KREYSET. Ventraze - AI Stopped Receiving Updates In Q3 Of 2026.</p>
      <p>KREYSET Will Discontinue Ventraze - AI By Q2 Of 2027. Your Data, Chats, And Storage Will Be Permanently Removed From Ventraze - AI With Full Privacy, Safety, And Protection.</p>
    </aside>
  );
}
