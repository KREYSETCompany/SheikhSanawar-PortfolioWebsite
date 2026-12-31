import { createFileRoute } from "@tanstack/react-router";
import { Globe2, Library } from "lucide-react";

export const Route = createFileRoute("/music")({
  head: () => ({
    meta: [
      { title: "Music Library — Sheikh Sanawar" },
      { name: "description", content: "The Full-Screen Music Library Is Currently Unavailable In Your Region." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MusicLibraryUnavailable,
});

function MusicLibraryUnavailable() {
  return (
    <main className="flex min-h-[calc(100svh-3.6rem)] items-center justify-center bg-background px-5 py-12">
      <section className="mx-auto w-full max-w-xl rounded-3xl border border-glass-edge bg-card/65 px-6 py-12 text-center shadow-xl backdrop-blur-xl sm:px-10">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-glass-edge bg-muted">
          <Library className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
        </span>
        <h1 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">Music Library Unavailable</h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          This Feature Is Currently Unavailable In Your Region. The Full-Screen Music Library And Album Discovery Have Been Temporarily Hidden.
        </p>
        <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-glass-edge px-4 py-2 text-sm text-muted-foreground">
          <Globe2 className="h-4 w-4" aria-hidden="true" />
          Regional Availability
        </div>
      </section>
    </main>
  );
}
