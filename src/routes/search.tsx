import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Search, Sparkles } from "lucide-react";
import { searchSiteContent } from "@/lib/community.functions";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({
    query: typeof search["query"] === "string" ? search["query"] : "",
  }),
  head: () => ({ meta: [
    { title: "Search — Sheikh Sanawar" },
    { name: "description", content: "Search Public Profiles, Posts, Questions, Answers, Gallery Items, And Website Pages." },
    { name: "robots", content: "noindex" },
  ] }),
  component: SearchPage,
});

function SearchPage() {
  const routeSearch = Route.useSearch();
  const [value, setValue] = useState(routeSearch.query);
  const search = useServerFn(searchSiteContent);
  const query = useQuery({
    queryKey: ["site-search", value.trim()],
    queryFn: () => search({ data: { query: value.trim() } }),
    enabled: value.trim().length >= 2,
    staleTime: 15000,
  });
  return <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
    <div className="flex items-center gap-3"><Sparkles className="h-7 w-7"/><h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl">Search Everything</h1></div>
    <p className="mt-3 text-lg text-muted-foreground">Find Profiles, Posts, Questions, Answers, Gallery Items, And Website Pages.</p>
    <label className="glass-card mt-8 flex items-center gap-3 rounded-[1.6rem] border border-glass-edge bg-card/60 px-5 py-4 backdrop-blur-xl">
      <Search className="h-5 w-5 shrink-0 text-muted-foreground"/>
      <input value={value} onChange={(event)=>setValue(event.target.value)} placeholder="Search Anything Across The Website..." aria-label="Search Everything Across The Website" className="min-w-0 flex-1 bg-transparent text-base outline-none"/>
    </label>
    {value.trim().length<2 ? <p className="mt-8 text-sm text-muted-foreground">Enter At Least Two Characters To Search The Website.</p> : query.isLoading ? <p className="mt-8">Searching Across The Website...</p> : query.error ? <p role="alert" className="mt-8 text-destructive">Search Is Temporarily Unavailable.</p> : !query.data?.length ? <p className="mt-8">No Related Public Results Were Found.</p> : <div className="mt-8 space-y-3">{query.data.map((item,index)=><a key={item.type+item.slug+index} href={item.url} className="glass-card block rounded-[1.6rem] border border-glass-edge bg-card/50 p-5 backdrop-blur-xl transition-transform hover:-translate-y-0.5"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{item.type}</p><h2 className="mt-2 text-lg font-semibold">{item.title}</h2><p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{item.excerpt}</p><span className="mt-4 inline-block text-sm font-semibold">Open Result ↗</span></a>)}</div>}
  </div>;
}
