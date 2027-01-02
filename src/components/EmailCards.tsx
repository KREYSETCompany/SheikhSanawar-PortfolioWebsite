import { ArrowUpRight } from "lucide-react";
import { EMAILS } from "@/lib/contact";

export function EmailCards() {

  return (
    <div className="relative">
      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Email Addresses">
        {EMAILS.map((email) => {
          const gmail = email.toLowerCase().endsWith("@gmail.com");
          return (
            <article key={email} className="email-brand-card liquid-glass flex min-h-[15rem] min-w-[min(78vw,18rem)] snap-start flex-col items-center justify-between gap-3 rounded-[1.65rem] p-5 text-center sm:min-w-[18rem]">
              <span className="text-xs font-semibold uppercase tracking-[.2em] text-muted-foreground">{gmail ? "Google Gmail" : "KREYSET Mail"}</span>
              <span aria-hidden="true" className={`grid h-16 w-16 place-items-center rounded-full border border-black/10 bg-white text-2xl font-black tracking-tight ${gmail ? "text-[#4285f4]" : "text-[#2424b8]"}`}><img src={gmail ? "/gmail.png" : "/kreyset.png"} alt="" className="h-9 w-9 object-contain" /></span>
              <p data-preserve-case className="w-full break-all text-sm font-semibold sm:text-base">{email.replace(/@gmail\.com$/i, "@Gmail.Com").replace(/@kreyset\.com$/i, "@KREYSET.Com")}</p>
              <a href={`mailto:${email}`} className="email-brand-visit inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold">
                Open Email <ArrowUpRight className="h-4 w-4" />
              </a>
            </article>
          );
        })}
      </div>
      <p className="mt-1 text-center text-xs text-muted-foreground">Swipe To Explore Email Addresses</p>
    </div>
  );
}
