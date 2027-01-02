import { useMemo, useState } from "react";
import { Layers3, Search, X } from "lucide-react";
import { DISCOVERY_CATEGORIES } from "@/lib/discovery-taxonomy";

const symbols = ["✦", "⌘", "🎮", "✎", "♡", "⌘", "✧", "▣", "◉", "☁", "✚", "▤", "❝", "✓", "▣", "✧", "▦", "◈"];
const marks: Record<string, string> = { KREYSET: "K", "Sheikh Sanawar": "SS", GamerOwlen: "GO", Google: "G", Meta: "∞", NVIDIA: "N", Samsung: "S", Apple: "A", Microsoft: "M" };
const brandLogos: Record<string, string> = { Google: "google", Meta: "meta", NVIDIA: "nvidia", Samsung: "samsung", Apple: "apple", Microsoft: "microsoft" };
const aliases: Record<string, string> = { ai: "artificial intelligence machine learning generative ai", tech: "technology software hardware", phones: "phones mobiles smartphones", creator: "content creation content creators", qna: "questions and answers", sex: "sex education sexual health reproductive health consent" };

function Visual({ name, index }: { name: string; index: number }) {
  return <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-glass-edge bg-muted text-sm font-bold">{brandLogos[name] ? <img src={`https://cdn.simpleicons.org/${brandLogos[name]}`} alt="" loading="lazy" className="h-5 w-5 object-contain" onError={event => { event.currentTarget.style.display = "none"; }} /> : marks[name] ?? symbols[index % symbols.length]}</span>;
}

export function CategoryPicker({ value, onChange, allowAll = false }: { value: string; onChange: (value: string) => void; allowAll?: boolean }) {
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const matches = useMemo(() => {
    const query = term.trim().toLowerCase();
    const aliasTerms = aliases[query]?.split(" ") || [];
    return DISCOVERY_CATEGORIES.filter(item => {
      const text = (item.name + " " + item.group).toLowerCase();
      return !query || text.includes(query) || aliasTerms.some(word => word.length > 2 && text.includes(word));
    }).slice(0, 12);
  }, [term]);
  return (
    <div className="relative">
      <div className="field flex items-center gap-2 rounded-2xl px-3 py-2">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input value={open ? term : value === "All" ? "" : value} onFocus={() => { setOpen(true); setTerm(""); }} onChange={event => { setTerm(event.target.value); setOpen(true); }} onKeyDown={event => { if (event.key === "Escape") setOpen(false); if (event.key === "Enter" && matches[0]) { event.preventDefault(); onChange(matches[0].name); setTerm(""); setOpen(false); } }} placeholder="Search Categories" aria-label="Search Categories" className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm outline-none" />
        {value !== "All" && <button type="button" aria-label="Clear Category" onClick={() => { onChange(allowAll ? "All" : "Content Creation"); setTerm(""); setOpen(false); }} className="rounded-full p-1 hover:bg-muted"><X className="h-4 w-4" /></button>}
      </div>
      {open && <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-glass-edge bg-card p-2 shadow-2xl">
        {allowAll && <button type="button" onClick={() => { onChange("All"); setTerm(""); setOpen(false); }} className="mb-1 flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-muted"><Layers3 className="h-5 w-5" /><span className="text-sm font-semibold">All Categories</span></button>}
        {matches.map((item, index) => <button key={item.name} type="button" onClick={() => { onChange(item.name); setTerm(""); setOpen(false); }} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-muted ${value === item.name ? "bg-muted" : ""}`}>
          <Visual name={item.name} index={index} />
          <span className="min-w-0"><span className="block text-sm font-semibold">{item.name}</span><span className="block text-xs text-muted-foreground">{item.group}</span></span>
        </button>)}
        {matches.length === 0 && <p className="p-4 text-sm text-muted-foreground">No Matching Categories.</p>}
      </div>}
    </div>
  );
}
