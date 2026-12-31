import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Code2, Palette, MapPin, Save, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getUserPreferences, saveUserPreferences } from "@/lib/community.functions";

const countries=["India","USA","UK","Canada","Australia","Japan","China","UAE","Saudi Arabia"];
const palettes=["default","ocean","forest","sunset","mono"] as const;
const wallpapers=["default","soft-grid","stars","gradient"] as const;
type Pref={palette:typeof palettes[number];animations:boolean;background_animations:boolean;wallpaper:typeof wallpapers[number];country:string;state:string;city:string;gender:string};
const defaults:Pref={palette:"default",animations:true,background_animations:true,wallpaper:"default",country:"",state:"",city:"",gender:""};
export function DeveloperSettingsPanel(){
 const load=useServerFn(getUserPreferences),save=useServerFn(saveUserPreferences),cache=useQueryClient();
 const {data,isLoading}=useQuery({queryKey:["developer-user-preferences"],queryFn:()=>load()});
 const [v,setV]=useState<Pref>(defaults);const [status,setStatus]=useState("");const [busy,setBusy]=useState(false);const [enabled,setEnabled]=useState(false);
 useEffect(()=>{if(data)setV({palette:(palettes.includes(data.palette)?data.palette:"default") as Pref["palette"],animations:data.animations??true,background_animations:data.background_animations??true,wallpaper:(wallpapers.includes(data.wallpaper)?data.wallpaper:"default") as Pref["wallpaper"],country:data.country||"",state:data.state||"",city:data.city||"",gender:data.gender||""});},[data]);
 function patch<K extends keyof Pref>(key:K,value:Pref[K]){setV(old=>({...old,[key]:value}));}
 async function submit(){setBusy(true);setStatus("");try{await save({data:{...v,country:v.country||null,state:v.state||null,city:v.city||null,gender:v.gender||null}});setStatus("Developer Preferences Saved.");await cache.invalidateQueries({queryKey:["developer-user-preferences"]});await cache.invalidateQueries({queryKey:["developer-theme"]});}catch(e){setStatus(e instanceof Error?e.message:"Could Not Save Preferences.");}finally{setBusy(false);}}
 return <section className="glass-panel space-y-5 rounded-2xl p-5 sm:p-7">
  <h2 className="flex items-center gap-3 text-xl font-semibold"><Code2 className="h-5 w-5"/>Developer Settings</h2>
  <p className="text-sm text-muted-foreground">Restricted Settings. Access Is Verified On The Server Against The Approved Account List.</p>
  <label className="flex items-center justify-between gap-4 rounded-xl border border-glass-edge p-4"><span><span className="block font-medium">Developer Settings</span><span className="text-sm text-muted-foreground">Enable Or Hide The Developer Controls.</span></span><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)} aria-label="Enable Developer Settings" className="h-5 w-5"/></label>
  {enabled ? (isLoading?<p>Loading Preferences...</p>:<>
   <div><h3 className="flex items-center gap-2 font-semibold"><Palette className="h-4 w-4"/>Colour Palette</h3><select className="field mt-2 w-full px-3 py-2" value={v.palette} onChange={e=>patch("palette",e.target.value as Pref["palette"])}>{palettes.map(x=><option key={x} value={x}>{x.charAt(0).toUpperCase()+x.slice(1)}</option>)}</select></div>
   <div><h3 className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4"/>Animations And Wallpaper</h3><label className="mt-3 flex items-center gap-2"><input type="checkbox" checked={v.animations} onChange={e=>patch("animations",e.target.checked)}/>Enable Interface Animations</label><label className="mt-2 flex items-center gap-2"><input type="checkbox" checked={v.background_animations} onChange={e=>patch("background_animations",e.target.checked)}/>Enable Background Animations</label><select className="field mt-3 w-full px-3 py-2" value={v.wallpaper} onChange={e=>patch("wallpaper",e.target.value as Pref["wallpaper"])}>{wallpapers.map(x=><option key={x} value={x}>{x.replace("-"," ").replace(/^./,s=>s.toUpperCase())}</option>)}</select><p className="mt-1 text-xs text-muted-foreground">Saved Preferences Are Applied Across The Website.</p></div>
   <div><h3 className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4"/>Profile Details</h3><label className="mt-3 block text-sm">Country<select className="field mt-1 w-full px-3 py-2" value={v.country} onChange={e=>patch("country",e.target.value)}><option value="">Select Country</option>{countries.map(x=><option key={x}>{x}</option>)}</select></label><label className="mt-3 block text-sm">State / Region<input className="field mt-1 w-full px-3 py-2" maxLength={80} value={v.state} onChange={e=>patch("state",e.target.value)}/></label><label className="mt-3 block text-sm">City<input className="field mt-1 w-full px-3 py-2" maxLength={80} value={v.city} onChange={e=>patch("city",e.target.value)}/></label><label className="mt-3 block text-sm">Gender (Optional)<input className="field mt-1 w-full px-3 py-2" maxLength={40} value={v.gender} onChange={e=>patch("gender",e.target.value)} placeholder="Enter Only If You Want To"/></label></div>
   <div className="rounded-xl border border-glass-edge p-3"><p className="text-sm font-semibold">Configured Country List</p><p className="mt-1 text-sm text-muted-foreground">{countries.join(" · ")}</p></div>
   <Button disabled={busy} onClick={()=>void submit()}><Save className="mr-2 h-4 w-4"/>{busy?"Saving...":"Save Preferences"}</Button>
   {status&&<p role="status" className="text-sm text-muted-foreground">{status}</p>}
  </>) : <p className="text-sm text-muted-foreground">Developer Controls Are Off.</p>}
 </section>;
}