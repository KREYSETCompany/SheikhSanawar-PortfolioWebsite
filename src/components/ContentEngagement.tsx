import { useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { recordContentEngagement } from "@/lib/community.functions";
import { useAccount } from "@/lib/account";

export function ContentEngagement({type,id}:{type:"post"|"question"|"answer";id:string}) {
 const {user}=useAccount();
 const record=useServerFn(recordContentEngagement);
 useEffect(()=>{
  if(!user)return;
  let activeSince=Date.now();
  let seconds=0;
  let finished=false;
  const flush=()=> {
   if(finished)return;
   finished=true;
   if(document.visibilityState==="visible")seconds+=Math.floor((Date.now()-activeSince)/1000);
   if(seconds>0)void record({data:{type,id,event:"dwell",seconds:Math.min(seconds,3600)}}).catch(()=>{});
  };
  void record({data:{type,id,event:"view",seconds:0}}).catch(()=>{});
  const onVisibility=()=>{
   if(document.visibilityState==="hidden"){seconds+=Math.floor((Date.now()-activeSince)/1000);}
   else activeSince=Date.now();
  };
  document.addEventListener("visibilitychange",onVisibility);
  window.addEventListener("pagehide",flush);
  return ()=>{
   document.removeEventListener("visibilitychange",onVisibility);
   window.removeEventListener("pagehide",flush);
   flush();
  };
 },[user?.id,id,type,record]);
 return null;
}
