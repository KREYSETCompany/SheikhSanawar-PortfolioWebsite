import { useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { EMAILS } from "@/lib/contact";

export function EmailCards() {
  const rail = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    const node = rail.current;
    if (node) node.scrollBy({ left: direction * node.clientWidth * 0.82, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div ref={rail} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Email Addresses">
        {EMAILS.map((email) => {
          const gmail = email.toLowerCase().endsWith("@gmail.com");
          return (
            <article key={email} className="email-brand-card liquid-glass flex min-h-[15rem] min-w-[min(78vw,18rem)] snap-start flex-col items-center justify-between gap-3 rounded-[1.65rem] p-5 text-center sm:min-w-[18rem]">
              <span className="text-xs font-semibold uppercase tracking-[.2em] text-muted-foreground">{gmail ? "Google Mail" : "KREYSET Mail"}</span>
              <span className="grid h-16 w-16 place-items-center rounded-full bg-white p-3">
                <img src={gmail ? "/gmail.png" : "/kreyset.png"} alt={gmail ? "Gmail" : "KREYSET"} className="h-full w-full object-contain" />
              </span>
              <p data-preserve-case className="w-full break-all text-sm font-semibold sm:text-base">{email}</p>
              <a href={`mailto:${email}`} className="email-brand-visit inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold">
                Open Email <ArrowUpRight className="h-4 w-4" />
              </a>
            </article>
          );
        })}
      </div>
      <div className="mt-1 flex items-center justify-between gap-3">
        <p className="min-w-0 flex-1 text-center text-xs text-muted-foreground">Swipe To Explore Email Addresses</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => move(-1)} aria-label="Previous Email" className="btn-3d grid h-10 w-10 place-items-center rounded-full"><ArrowLeft className="h-4 w-4" /></button>
          <button type="button" onClick={() => move(1)} aria-label="Next Email" className="btn-3d grid h-10 w-10 place-items-center rounded-full"><ArrowRight className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );
}
