import { ArrowUpRight } from "lucide-react";
import { EMAILS } from "@/lib/contact";

export function EmailCards() {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
    {EMAILS.map((email) => {
      const gmail = email.toLowerCase().endsWith("@gmail.com");
      return <article key={email} className="email-brand-card liquid-glass flex min-w-0 flex-col items-center gap-3 rounded-2xl p-4 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-white p-2.5">
          <img src={gmail ? "/gmail.png" : "/kreyset.png"} alt={gmail ? "Gmail" : "KREYSET"} className="h-full w-full object-contain" />
        </span>
        <p data-preserve-case className="w-full break-all text-sm font-semibold sm:text-base">{email}</p>
        <a href={`mailto:${email}`} className="email-brand-visit inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold">
          Visit Email <ArrowUpRight className="h-4 w-4" />
        </a>
      </article>;
    })}
  </div>;
}
