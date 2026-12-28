import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Flame, Trophy, X } from "lucide-react";
import { getHotboard } from "@/lib/community.functions";

export function Hotboard() {
 const [open,setOpen]=useState(false);const load=useServerFn(getHotboard);
 const {data=[],isLoading}=useQuery({queryKey:["hotboard-today"],queryFn:()=>load(),refetchInterval:60000});
 return <div className="relative">
  <button type="button" onClick={()=>setOpen(v=>!v)} aria-expanded={open} aria-label="Open Hotboard" className="btn-3d flex h-10 items-center gap-1.5 rounded-full px-3 text-sm"><Flame className="h-4 w-4"/>Hotboard</button>
  {open&&<div className="fixed inset-x-3 top-[4.2rem] z-[80] max-h-[75vh] overflow-y-auto rounded-2xl border border-glass-edge bg-background p-4 shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-[23rem]">
   <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-semibold"><Trophy className="h-5 w-5"/>Today’s Hot Dishes</h2><button onClick={()=>setOpen(false)} aria-label="Close Hotboard"><X className="h-5 w-5"/></button></div>
   <p className="mt-1 text-xs text-muted-foreground">Top 10 Community Items · Daily Ranking Cycle Starts At 8:00 PM IST.</p>
   {isLoading?<p className="py-5 text-sm">Loading Rankings...</p>:data.length===0?<p className="py-5 text-sm text-muted-foreground">No Ranked Activity Yet. Rankings Will Appear As Engagement Is Recorded.</p>:<ol className="mt-3 space-y-2">{data.map((item,index)=><li key={item.content_type+item.id} className="rounded-xl border border-glass-edge p-3">
    <div className="flex items-start gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold">{index+1}</span><div className="min-w-0 flex-1">
     <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{item.content_type}</p>
     <Link onClick={()=>setOpen(false)} to={item.content_type==="post"?"/blog/$slug":"/questions/$slug"} params={{slug:item.slug}} className="mt-1 block line-clamp-2 text-sm font-semibold hover:underline">{item.title}</Link>
     <p className="mt-1 text-xs text-muted-foreground">{item.author?.name||item.author?.username||"Community Member"} · {item.views} Views · {item.likes} Likes · {item.comments} Comments</p>
    </div></div>
   </li>)}</ol>}
  </div>}
 </div>;
}