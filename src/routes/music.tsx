import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, ExternalLink, Library, Music2, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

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
  const [selectedAlbum, setSelectedAlbum] = useState<(typeof albums)[number] | null>(null);
  const term = query.trim().toLowerCase();
  const filtered = useMemo(
    () => albums.filter((album) => `${album.title} ${album.artist}`.toLowerCase().includes(term)),
    [term],
  );

  return (
    <main className="min-h-[calc(100vh-3.6rem)] bg-background">
      <section className="relative overflow-hidden border-b border-glass-edge">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-cyan-500/10" />
        <div className="relative mx-auto max-w-5xl px-4 py-9 sm:px-8 sm:py-12">
          <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><Library className="h-4 w-4" />Music</div>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Your Music Library</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">Find An Album Or Artist, Then Open The Album To Listen Through Spotify.</p>
          <label className="mt-7 flex max-w-2xl items-center gap-3 rounded-2xl border border-glass-edge bg-card/80 px-4 py-3 shadow-lg backdrop-blur-xl focus-within:ring-2 focus-within:ring-primary/40">
            <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
            <input
              aria-label="Search Albums Or Artists"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Albums Or Artists"
              className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
            />
            {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear Search" className="rounded-full p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"><X className="h-4 w-4" /></button>}
          </label>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">Testing Collection</p>
            <h2 className="mt-1 text-2xl font-semibold">{term ? "Search Results" : "Browse Albums"}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{term ? `${filtered.length} Matching ${filtered.length === 1 ? "Album" : "Albums"}` : "Search To Find An Album, Or Browse The Collection Below."}</p>
          </div>
          <span className="shrink-0 rounded-full border border-glass-edge px-3 py-1.5 text-xs text-muted-foreground">{filtered.length} / {albums.length}</span>
        </div>

        {term ? (
          filtered.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">
              {filtered.map((album) => (
                <article key={album.id} className="min-w-0 overflow-hidden rounded-2xl border border-glass-edge bg-card/70 p-2 shadow-md backdrop-blur-xl sm:p-3">
                  <iframe
                    title={`${album.title} By ${album.artist} — Spotify Preview`}
                    src={`https://open.spotify.com/embed/album/${album.id}?utm_source=generator&theme=0`}
                    width="100%"
                    height="152"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                    className="block w-full rounded-xl"
                  />
                  <div className="min-w-0 px-1 pt-2">
                    <h3 className="truncate text-sm font-semibold sm:text-base">{album.title}</h3>
                    <p className="truncate text-xs text-muted-foreground sm:text-sm">{album.artist}</p>
                    <Button type="button" variant="ghost" size="sm" className="mt-1 w-full" onClick={() => setSelectedAlbum(album)}>Open Album</Button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-glass-edge px-5 py-12 text-center">
              <Search className="mx-auto h-7 w-7 text-muted-foreground" />
              <p className="mt-3 font-medium">No Albums Found</p>
              <p className="mt-1 text-sm text-muted-foreground">Try Another Album Title Or Artist Name.</p>
            </div>
          )
        ) : (
          <div className="divide-y divide-glass-edge overflow-hidden rounded-2xl border border-glass-edge bg-card/55">
            {albums.map((album) => (
              <button key={album.id} type="button" onClick={() => setSelectedAlbum(album)} className="group flex w-full min-w-0 items-center gap-3 px-3 py-3 text-left transition hover:bg-muted/60 sm:gap-4 sm:px-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground transition group-hover:text-foreground"><Music2 className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold sm:text-base">{album.title}</span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground sm:text-sm">{album.artist}</span>
                </span>
                <span className="shrink-0 text-xs font-medium text-muted-foreground group-hover:text-foreground">Open Album</span>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-10 sm:px-8">
        <div className="rounded-2xl border border-glass-edge bg-card/55 p-5 text-center sm:p-7">
          <Library className="mx-auto h-7 w-7 text-muted-foreground" />
          <h2 className="mt-3 font-semibold">Discover Audio Library</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">The Discover Audio Library Is Not Available In Your Region Right Now. You Can Still Explore The Spotify Testing Collection And Manage Your Uploaded Music From Account Dashboard → Music.</p>
        </div>
      </section>

      {selectedAlbum && (
        <div role="dialog" aria-modal="true" aria-label={`${selectedAlbum.title} Album Player`} className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-md sm:p-6" onClick={(event) => { if (event.target === event.currentTarget) setSelectedAlbum(null); }}>
          <section className="w-full max-w-xl rounded-3xl border border-white/15 bg-background p-4 shadow-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <button type="button" onClick={() => setSelectedAlbum(null)} aria-label="Back To Music Library" className="rounded-full p-2 transition hover:bg-muted"><ArrowLeft className="h-5 w-5" /></button>
                <div className="min-w-0"><h2 className="truncate font-semibold">{selectedAlbum.title}</h2><p className="truncate text-sm text-muted-foreground">{selectedAlbum.artist}</p></div>
              </div>
              <button type="button" onClick={() => setSelectedAlbum(null)} aria-label="Close Album Player" className="rounded-full p-2 transition hover:bg-muted"><X className="h-5 w-5" /></button>
            </div>
            <iframe
              title={`${selectedAlbum.title} By ${selectedAlbum.artist} — Spotify Album Player`}
              src={`https://open.spotify.com/embed/album/${selectedAlbum.id}?utm_source=generator`}
              width="100%"
              height="352"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              loading="eager"
              className="block w-full rounded-xl"
            />
            <a href={`https://open.spotify.com/album/${selectedAlbum.id}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground">Open In Spotify <ExternalLink className="h-4 w-4" /></a>
          </section>
        </div>
      )}
    </main>
  );
}
