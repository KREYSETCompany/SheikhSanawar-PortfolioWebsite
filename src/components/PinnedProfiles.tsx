import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { UserCheck, UserPlus } from "lucide-react";
import { getPinnedProfiles, interact } from "@/lib/community.functions";
import { useAccount } from "@/lib/account";
import { Button } from "@/components/ui/button";
import { ProfileIdentity } from "./ProfileIdentity";

export function PinnedProfiles() {
  const {user}=useAccount();
  const list=useServerFn(getPinnedProfiles), follow=useServerFn(interact);
  const {data:profiles=[],refetch,isPending,isError}=useQuery({queryKey:['pinned-profiles'],queryFn:()=>list()});
  const [busy,setBusy]=useState<string|null>(null), [message,setMessage]=useState('');
  return (
    <div className="space-y-3">
      {profiles.map((p) => (
        <div key={p.id} className="card-line flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4">
          <Link to="/profile/$username" params={{username:p.username}} className="min-w-0"><ProfileIdentity profile={p}/></Link>
          {user && user.id!==p.id ? <Button variant="outline" disabled={busy===p.id} onClick={async()=>{
            setBusy(p.id);setMessage('');try{await follow({data:{kind:'follow',id:p.id,remove:p.followers.includes(user.id)}});await refetch();}catch(e){setMessage(e instanceof Error?e.message:'Could Not Follow.');}finally{setBusy(null);}
          }}>{p.followers.includes(user.id)?<UserCheck/>:<UserPlus/>}{p.followers.includes(user.id)?'Following':'Follow'}</Button> : !user ? <Button asChild variant="outline"><Link to="/auth"><UserPlus/>Follow</Link></Button> : null}
        </div>
      ))}
      {isPending && <p className="text-muted-foreground">Loading Profiles...</p>}
      {isError && <p role="status">Profiles Could Not Be Loaded.</p>}
      {message && <p role="status">{message}</p>}
    </div>
  );
}
