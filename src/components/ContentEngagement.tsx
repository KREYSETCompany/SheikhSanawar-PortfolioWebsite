import { useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { recordContentEngagement } from "@/lib/community.functions";
import { useAccount } from "@/lib/account";

export function ContentEngagement({type,id}:{type:"post"|"question"|"answer";id:string}) {
 const {user}=useAccount();const record=useServerFn(recordContentEngagement);
 useEffect(()=>{
  if(!user)return;
  let active=true;void record({data:{type,id,event:"view",seconds:0}}).catch(()=>{});
  const timer=window.setTimeout(()=>{if(active)void record({data:{type,id,event:"dwell",seconds:15}}).catch(()=>{});},15000);
  return ()=>{active=false;window.clearTimeout(timer);};
 },[user?.id,id,type,record]);
 return null;
}