import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";

export function TypingHero() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = query.trim();
    if (value.length >= 2) void navigate({ to: "/search", search: { query: value } });
  };
  return (
    <section className="portfolio-hero-simple relative isolate flex min-h-[34rem] flex-col items-center justify-center overflow-hidden px-5 py-28 text-center">
      <div className="portfolio-hero-simple__shade" aria-hidden="true" />
      <h1 className="relative z-10 mt-5 text-balance font-serif text-4xl font-medium tracking-[-0.035em] text-foreground sm:text-5xl md:text-6xl">Sheikh Sanawar</h1>
      <div className="portfolio-hero-simple__lightline relative z-10 mx-auto mt-5 h-px w-32 opacity-70 sm:w-48" aria-hidden="true" />
      <p className="relative z-10 mt-6 text-sm font-medium tracking-[0.24em] text-foreground/65 sm:text-base">PORTFOLIO WEBSITE</p>
      <form onSubmit={submit} role="search" className="glass-card relative z-10 mt-9 flex w-full max-w-2xl items-center gap-3 rounded-full border border-glass-edge bg-card/60 px-5 py-3.5 text-left shadow-xl backdrop-blur-xl">
        <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
        <input value={query} onChange={(event)=>setQuery(event.target.value)} minLength={2} aria-label="Search Everything" placeholder="Search Profiles, Posts, And Everything..." className="min-w-0 flex-1 bg-transparent text-base outline-none" />
        <button type="submit" disabled={query.trim().length<2} className="btn-3d rounded-full px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40">Search</button>
      </form>
    </section>
  );
}
