export function TypingHero() {
  return (
    <section className="portfolio-hero-simple relative isolate flex min-h-[34rem] flex-col items-center justify-center overflow-hidden px-5 py-28 text-center">
      <div className="portfolio-hero-simple__shade" aria-hidden="true" />
      <h1 className="relative z-10 mt-5 text-balance font-serif text-4xl font-medium tracking-[-0.035em] text-foreground sm:text-5xl md:text-6xl">Sheikh Sanawar</h1>
      <div className="portfolio-hero-simple__lightline relative z-10 mx-auto mt-5 h-px w-32 opacity-70 sm:w-48" aria-hidden="true" />
      <p className="relative z-10 mt-6 text-sm font-medium tracking-[0.24em] text-foreground/65 sm:text-base">PORTFOLIO WEBSITE</p>
    </section>
  );
}
