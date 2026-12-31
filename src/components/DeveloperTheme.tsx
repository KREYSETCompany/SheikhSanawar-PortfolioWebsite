import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getUserPreferences } from "@/lib/community.functions";
import { useAccount } from "@/lib/account";

export function DeveloperTheme(){
 const {user}=useAccount();const load=useServerFn(getUserPreferences);
 const {data}=useQuery({queryKey:["developer-theme",user?.id],queryFn:()=>load(),enabled:!!user});
 useEffect(()=>{
  const root=document.documentElement;
  root.dataset["kreysetPalette"]=data?.palette||"default";
  root.dataset["kreysetWallpaper"]=data?.wallpaper||"default";
  root.dataset["kreysetAnimations"]=data?.animations===false?"off":"on";
  root.dataset["kreysetBackgroundAnimations"]=data?.background_animations===false?"off":"on";
  return ()=>{delete root.dataset["kreysetPalette"];delete root.dataset["kreysetWallpaper"];delete root.dataset["kreysetAnimations"];delete root.dataset["kreysetBackgroundAnimations"];};
 },[data]);
 return <style>{`
 :root[data-kreyset-palette="ocean"]{--primary:198 75% 38%;--ring:198 75% 38%}
 :root[data-kreyset-palette="forest"]{--primary:145 42% 32%;--ring:145 42% 32%}
 :root[data-kreyset-palette="sunset"]{--primary:18 78% 48%;--ring:18 78% 48%}
 :root[data-kreyset-palette="mono"]{--primary:220 8% 30%;--ring:220 8% 30%}
 :root[data-kreyset-wallpaper="soft-grid"] body{background-image:linear-gradient(to right,hsl(var(--foreground)/.035) 1px,transparent 1px),linear-gradient(to bottom,hsl(var(--foreground)/.035) 1px,transparent 1px);background-size:28px 28px}
 :root[data-kreyset-wallpaper="stars"] body{background-image:radial-gradient(hsl(var(--foreground)/.12) .7px,transparent .7px);background-size:24px 24px}
 :root[data-kreyset-wallpaper="gradient"] body{background-image:radial-gradient(ellipse at top right,hsl(var(--primary)/.12),transparent 55%)}
 :root[data-kreyset-animations="off"] *,:root[data-kreyset-animations="off"] *::before,:root[data-kreyset-animations="off"] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
 :root[data-kreyset-background-animations="off"] body{background-attachment:initial}
 `}</style>;
}