import { createContext,useContext,useEffect,useState,type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { recordAccountSession } from '@/lib/community.functions';
import { supabase } from '@/integrations/supabase/client';
const Account=createContext<{user:User|null;ready:boolean}>({user:null,ready:false});

function clientDetails() {
 const ua=navigator.userAgent;
 const browser=/Edg\//.test(ua)?'Microsoft Edge':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'Other';
 const operatingSystem=/Windows NT/.test(ua)?'Windows':/Android/.test(ua)?'Android':/(iPhone|iPad|iPod)/.test(ua)?'iOS':/Mac OS X/.test(ua)?'macOS':/Linux/.test(ua)?'Linux':'Other';
 const device=/(iPad|Tablet)/i.test(ua)?'Tablet':/(Mobile|Android|iPhone|iPod)/i.test(ua)?'Mobile':'Desktop';
 return {device,operatingSystem,browser};
}

export function AccountProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<User|null>(null);
 const [ready,setReady]=useState(false);
 const cache=useQueryClient();
 const router=useRouter();
 const recordSession=useServerFn(recordAccountSession);
 useEffect(()=>{
  let active=true;
  void supabase.auth.getSession().then(async({data:{session}})=>{
   if(!active)return;
   if(session)setUser(session.user);
   try {
    const {data,error}=await supabase.auth.getUser();
    if(!active)return;
    if(!error)setUser(data.user);
    else if(!session)setUser(null);
   } catch {
    if(!session)setUser(null);
   }
   if(active){setReady(true);void router.invalidate();}
  }).catch(()=>{if(active){setReady(true);void router.invalidate();}});
  const {data}=supabase.auth.onAuthStateChange((event,session)=>{
   if(!['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event))return;
   setUser(session?.user??null);
   void router.invalidate();
   if(event!=='SIGNED_OUT') {
    void cache.invalidateQueries();
    if(event==='SIGNED_IN'&&session) {
     const details=clientDetails();
     queueMicrotask(()=>{void recordSession({data:details}).catch(()=>{});});
    }
   }
  });
  return()=>{active=false;data.subscription.unsubscribe();};
 },[cache,router,recordSession]);
 return <Account.Provider value={{user,ready}}>{children}</Account.Provider>;
}
export const useAccount=()=>useContext(Account);
