import { BadgeCheck } from "lucide-react";
import mark from "@/assets/ventraze-mark.png";
import photo from "@/assets/gallery/photo-7.jpg.asset.json";
import gamer from "@/assets/gallery/photo-15.jpg.asset.json";

export const PINNED = [
  { name: "Sheikh Sanawar", username: "sheikhsanawar", img: photo.url, note: "Content Creator, Gamer, And Entrepreneur" },
  { name: "GamerOwlen", username: "gamerowlen", img: gamer.url, note: "Gaming And Creator Identity" },
  { name: "KREYSET", username: "kreyset", img: mark, note: "Technology Company" },
];

export function PinnedProfiles() {
  return (
    <div className="space-y-3">
      {PINNED.map((p) => (
        <div key={p.name} className="card-line flex items-center gap-4 rounded-2xl px-5 py-4">
          <img src={p.img} alt={p.name} className="h-12 w-12 shrink-0 rounded-full bg-muted object-cover" />
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-lg">{p.name}<BadgeCheck className="h-5 w-5 fill-gold text-background" aria-label="Verified" /></p>
            <p className="truncate text-sm text-muted-foreground">{p.note}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
