export function TypingHero() {
  return (
    <section className="typing-hero editorial-hero relative isolate flex min-h-[42rem] flex-col items-center overflow-hidden px-5 pb-16 pt-28 text-center sm:min-h-[48rem] sm:pt-32">
      <div className="editorial-hero__ambient" aria-hidden="true" />
      <div className="editorial-hero__redwash editorial-hero__redwash--left" aria-hidden="true" />
      <div className="editorial-hero__redwash editorial-hero__redwash--right" aria-hidden="true" />

      <header className="editorial-hero__heading relative z-20 mx-auto w-full max-w-5xl">
        <p className="editorial-hero__eyebrow">CREATOR · GAMER · FOUNDER OF KREYSET</p>
        <h1 className="editorial-hero__title mt-4 text-balance font-sans text-4xl font-semibold tracking-[-0.055em] text-white sm:text-6xl md:text-7xl">
          Sheikh Sanawar
        </h1>
        <div className="editorial-hero__lightline mx-auto mt-5 h-px w-40 sm:w-64" aria-hidden="true" />
        <p className="mt-5 text-sm font-medium tracking-[0.24em] text-white/65 sm:text-base">PORTFOLIO WEBSITE</p>
      </header>

      <div className="editorial-hero__products relative z-10 mx-auto mt-12 grid w-full max-w-6xl grid-cols-1 items-center gap-5 sm:mt-16 sm:grid-cols-[1fr_0.78fr_1fr] sm:gap-7">
        <figure className="editorial-product editorial-product--polo group">
          <div className="editorial-product__image-wrap">
            <img
              src="/white-polo.jpg"
              alt="White polo shirt product photograph"
              className="editorial-product__image"
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <figcaption className="editorial-product__caption">
            <span>01 / ESSENTIAL</span>
            <strong>White Polo</strong>
          </figcaption>
        </figure>

        <div className="editorial-hero__centerpiece hidden sm:block" aria-hidden="true">
          <span className="editorial-hero__center-mark">SS</span>
          <span className="editorial-hero__center-rule" />
          <span className="editorial-hero__center-note">FORM · LIGHT · DETAIL</span>
        </div>

        <figure className="editorial-product editorial-product--sport group">
          <div className="editorial-product__image-wrap">
            <img
              src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1400&q=90"
              alt="Minimal white sports T-shirt product photograph"
              className="editorial-product__image"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption className="editorial-product__caption">
            <span>02 / ACTIVE</span>
            <strong>Sports T-Shirt</strong>
          </figcaption>
        </figure>
      </div>

      <p className="relative z-10 mt-10 max-w-xl text-xs leading-6 tracking-[0.12em] text-white/45 sm:mt-12 sm:text-sm">
        A PERSONAL SPACE FOR IDEAS, WORK, GAMES, AND EVERYTHING IN BETWEEN.
      </p>
    </section>
  );
}
