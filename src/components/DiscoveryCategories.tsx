import { useMemo, useState } from "react";
import { BookOpen, Cpu, Gamepad2, HeartHandshake, Layers3, Search, Users } from "lucide-react";
import { DISCOVERY_CATEGORIES } from "@/lib/discovery-taxonomy";

const icons = { cpu: Cpu, users: Users, "gamepad-2": Gamepad2, "book-open": BookOpen, "heart-handshake": HeartHandshake, layers: Layers3 } as const;

export function DiscoveryCategories({ active = "All", onSelect }: { active?: string; onSelect: (category: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState("");
  const list = useMemo(() => {
    const term = search.trim().toLowerCase();
    return DISCOVERY_CATEGORIES.filter((item) => !term || `${item.name} ${item.group}`.toLowerCase().includes(term));
  }, [search]);
  const visible = expanded || search ? list : list.slice(0, 18);
  return (
    <section className="mt-7 space-y-4" aria-label="Explore Categories">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Explore Categories</h2>
        <label className="field flex min-w-0 items-center gap-2 rounded-full px-3 py-2">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find A Category" aria-label="Find A Category" className="w-40 bg-transparent text-sm outline-none sm:w-52" />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <button type="button" onClick={() => onSelect("All")} aria-pressed={active === "All"} className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border p-3 text-center transition ${active === "All" ? "border-foreground bg-muted" : "border-glass-edge bg-card/60 hover:bg-muted/60"}`}>
          <Layers3 className="h-5 w-5" /><span className="text-xs font-semibold">All Topics</span>
        </button>
        {visible.map((item) => {
          const Icon = icons[item.icon as keyof typeof icons] || Layers3;
          return <button key={item.name} type="button" onClick={() => onSelect(item.name)} aria-pressed={active === item.name} className={`flex min-h-24 min-w-0 flex-col items-center justify-center gap-2 rounded-2xl border p-3 text-center transition ${active === item.name ? "border-foreground bg-muted" : "border-glass-edge bg-card/60 hover:bg-muted/60"}`}>
            <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="line-clamp-2 text-xs font-semibold leading-tight">{item.name}</span>
          </button>;
        })}
      </div>
      {!search && <div className="flex justify-center"><button type="button" onClick={() => setExpanded((value) => !value)} className="btn-soft rounded-full px-5 py-2 text-sm">{expanded ? "Show Featured Categories" : `Browse All ${DISCOVERY_CATEGORIES.length} Categories`}</button></div>}
      {search && list.length === 0 && <p className="rounded-xl border border-border p-4 text-sm text-muted-foreground">No Categories Match Your Search.</p>}
    </section>
  );
}
