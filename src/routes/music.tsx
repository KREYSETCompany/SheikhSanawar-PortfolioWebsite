import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ExternalLink, Library, Music2, Search, Sparkles } from "lucide-react";

const albums = [
  { title: "P-Pop Culture", artist: "Karan Aujla", id: "56ojNOZ9rz0PnhSaHHTL7y" },
  { title: "Winning Speech", artist: "Karan Aujla", id: "0pLUWCJtTpJCcYpzSTK7oC" },
  { title: "The Eminem Show", artist: "Eminem", id: "2cWBwpqMsDJC1ZUwz813lo" },
  { title: "Recovery", artist: "Eminem", id: "47BiFcV59TQi2s9SkBo2pb" },
  { title: "Kamikaze", artist: "Eminem", id: "3HNnxK7NgLXbDoxRZxNWiR" },
  { title: "Starboy", artist: "The Weeknd", id: "2ODvWsOgouMbaA5xf0RkJe" },
  { title: "After Hours", artist: "The Weeknd", id: "4yP0hdKOZPNshxUOjY0cZj" },
  { title: "Iceman", artist: "Drake", id: "0OAv7DCME2AV4q1KPO95HY" },
  { title: "Scorpion", artist: "Drake", id: "1ATL5GLyefJaxhQzSPVrLX" },
];

export const Route = createFileRoute("/music")({
  head: () => ({
    meta: [
      { title: "Music Library — Sheikh Sanawar" },
      { name: "description", content: "Explore The Testing Music Collection And Your Personal Audio Library." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MusicLibraryPage,
});

function MusicLibraryPage() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return term ? albums.filter((album) => `${album.title} ${album.artist}`.toLowerCase().includes(term)) : albums;
  }, [query]);

  return (
    <div className="min-h-[calc(100vh-3.6rem)] bg-background">
      <section className="relative overflow-hidden border-b border-glass-edge">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-cyan-500/10" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
          <div className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground"><Library className="h-4 w-4" />Personal Music Space</div>
          <h1 className="mt-4 font-serif text-5xl font-bold tracking-tight sm:text-7xl">Music Library</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">A Place For Albums You Want To Explore, Alongside Audio You Upload And Keep In Your Account.</p>
          <div className="mt-8 flex max-w-xl items-center gap-3 rounded-2xl border border-glass-edge bg-card/70 px-4 py-3 shadow-lg backdrop-blur-xl">
            <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
            <input aria-label="Search Albums And Artists" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Albums Or Artists" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600"><Sparkles className="h-4 w-4" />Testing Collection</div>
            <h2 className="mt-2 font-serif text-3xl font-bold">Albums</h2>
            <p className="mt-1 text-sm text-muted-foreground">Spotify Embeds Provided For Testing. Playback Availability Is Controlled By Spotify And Your Region.</p>
          </div>
          <span className="rounded-full border border-glass-edge px-3 py-1.5 text-sm text-muted-foreground">{filtered.length} Albums</span>
        </div>

        {filtered.length ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((album) => (
              <article key={album.id} className="overflow-hidden rounded-3xl border border-glass-edge bg-card/65 p-3 shadow-xl backdrop-blur-xl">
                <div className="flex items-center gap-3 px-2 pb-3 pt-1">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-muted"><Music2 className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1"><h3 className="truncate text-lg font-semibold">{album.title}</h3><p className="text-sm text-muted-foreground">{album.artist}</p></div>
                  <a href={`https://open.spotify.com/album/${album.id}`} target="_blank" rel="noreferrer" aria-label={`Open ${album.title} On Spotify`} className="rounded-full p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"><ExternalLink className="h-4 w-4" /></a>
                </div>
                <iframe title={`${album.title} By ${album.artist} — Spotify Album Player`} src={`https://open.spotify.com/embed/album/${album.id}?utm_source=generator`} width="100%" height="352" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowFullScreen loading="lazy" className="block w-full rounded-xl" />
              </article>
            ))}
          </div>
        ) : <div className="rounded-3xl border border-glass-edge p-10 text-center text-muted-foreground">No Albums Match Your Search.</div>}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-8">
        <div className="rounded-3xl border border-glass-edge bg-card/60 p-6 text-center shadow-lg backdrop-blur-xl sm:p-9">
          <Library className="mx-auto h-8 w-8 text-muted-foreground" />
          <h2 className="mt-4 text-xl font-semibold">Discover Audio Library</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">The Discover Audio Library Is Not Available In Your Region Right Now. You Can Still Explore The Spotify Testing Collection And Manage Your Own Uploaded Music From Account Dashboard → Music.</p>
        </div>
      </section>
    </div>
  );
}
