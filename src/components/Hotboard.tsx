import { Link } from "@tanstack/react-router";
import { Flame } from "lucide-react";

export function Hotboard() {
  return <Link to="/hotboard" aria-label="Open Community Hotboard" className="btn-3d flex h-10 items-center gap-1.5 rounded-full px-3 text-sm"><Flame className="h-4 w-4"/>Hotboard</Link>;
}
