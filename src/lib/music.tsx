import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import velvet from "@/assets/velvet-love.mp3.asset.json";
import { checkAudioFile, deleteLocal, listLocal, putLocal } from "./music-library";
import { useServerFn } from "@tanstack/react-start";
import { getAccountAudios } from "./community.functions";
import { audioNameSchema } from "./community-schemas";
import { useAccount } from "./account";

export type Track = { id: string; name: string; caption?: string; description: string; label?: string; src: string; local: boolean; account?: boolean; size?: number; coverUrl?: string };
export const VELVET: Track = { id: "velvet-love", name: "Velvet Love", description: "Velvet Love By KREYSET (AI)", label: "KREYSET AI", src: velvet.url, local: false };

type Music = {
  enabled: boolean; playing: boolean; muted: boolean; volume: number; error: boolean;
  tracks: Track[]; current: Track; defaultId: string;
  toggle: () => void; play: (id: string) => void; next: () => void; prev: () => void;
  setEnabled: (v: boolean) => void; setMuted: (v: boolean) => void; setVolume: (v: number) => void; setDefault: (id: string) => void;
  addLocal: (f: File, name: string, caption?: string) => Promise<string | null>; removeLocal: (id: string) => Promise<void>;
  refreshSaved: () => Promise<void>;
};
const MusicCtx = createContext<Music | null>(null);
const KEY = "ss-portfolio-music";

export function MusicProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const {user}=useAccount();
  const listSaved=useServerFn(getAccountAudios);
  const [saved,setSaved]=useState<Track[]>([]);
  const savedOwner=useRef<string|undefined>(undefined);
  savedOwner.current=user?.id;
  const refreshSaved=useCallback(async()=>{
    const owner=user?.id;
    if(!owner){setSaved([]);return;}
    const rows=await listSaved();
    if(savedOwner.current!==owner)return;
    setSaved(previous=>rows.map((row:{id:string;name:string;caption?:string;url:string;cover_url?:string})=>({id:row.id,name:row.name,caption:row.caption??'',description:'Saved In Your Account',src:previous.find(t=>t.id===row.id)?.src??row.url,local:false,account:true,...(row.cover_url?{coverUrl:row.cover_url}:{})}))); 
  },[user?.id,listSaved]);
  useEffect(()=>{setSaved([]);void refreshSaved().catch(()=>undefined);},[refreshSaved]);
  const [enabled, setEnabledState] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [error, setError] = useState(false);
  const [ready, setReady] = useState(false);
  const [local, setLocal] = useState<Track[]>([]);
  const [defaultId, setDefaultId] = useState(VELVET.id);
  const [currentId, setCurrentId] = useState(VELVET.id);
  const urls = useRef<string[]>([]);

  useEffect(() => {
    let d = VELVET.id;
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "{}");
      if (typeof s.enabled === "boolean") setEnabledState(s.enabled);
      if (typeof s.muted === "boolean") setMuted(s.muted);
      if (typeof s.volume === "number") setVolume(Math.min(1, Math.max(0, s.volume)));
      if (typeof s.defaultId === "string") d = s.defaultId;
    } catch { /* Keep Defaults */ }
    listLocal().then((rows) => {
      const t = rows.map((r) => { const src = URL.createObjectURL(r.blob); urls.current.push(src); return { id: r.id, name: r.name, description: "Your Upload · On This Device Only", caption: r.caption ?? "", src, local: true, size: r.size }; });
      setLocal(t);
      const ok = d === VELVET.id || t.some((x) => x.id === d) ? d : VELVET.id;
      setDefaultId(ok); setCurrentId(ok);
    }).catch(() => { setDefaultId(VELVET.id); }).finally(() => setReady(true));
    return () => urls.current.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  useEffect(() => {
    if (audio.current) { audio.current.volume = volume; audio.current.muted = muted; }
    if (ready) localStorage.setItem(KEY, JSON.stringify({ enabled, muted, volume, defaultId }));
  }, [volume, muted, enabled, ready, defaultId]);

  const tracks = [VELVET, ...local, ...saved];
  const current = tracks.find((t) => t.id === currentId) ?? VELVET;

  const start = useCallback(async () => {
    const a = audio.current;
    if (!a) return;
    try { setError(false); await a.play(); } catch { setError(true); }
  }, []);
  const toggle = () => {
    const a = audio.current;
    if (!a || !enabled) return;
    if (!a.paused) a.pause(); else void start();
  };
  const pending = useRef(false);
  const play = (id: string) => {
    if (!enabled) return;
    if (id === currentId) { toggle(); return; }
    pending.current = true; setCurrentId(id);
  };
  useEffect(() => {
    const a = audio.current;
    if (!a || !pending.current) return;
    pending.current = false; a.load(); void start();
  }, [currentId, start]);
  const step = (d: number) => {
    const i = tracks.findIndex((t) => t.id === currentId);
    const t = tracks[(i + d + tracks.length) % tracks.length];
    if (t && t.id !== currentId) { pending.current = true; setCurrentId(t.id); }
  };
  const setEnabled = (v: boolean) => { setEnabledState(v); if (!v) audio.current?.pause(); };

  const addLocal = async (f: File, name: string, caption = "") => {
    const named=audioNameSchema.safeParse(name);
    if(!named.success)return "Please Enter An Audio Name.";
    const bad = checkAudioFile(f);
    if (bad) return bad;
    const id = crypto.randomUUID();
    try { await putLocal({ id, name: named.data, caption: caption.trim().slice(0,500), type: f.type, size: f.size, blob: f }); }
    catch { return "This Browser Could Not Save The File. Storage May Be Full Or Blocked."; }
    const src = URL.createObjectURL(f); urls.current.push(src);
    setLocal((l) => [...l, { id, name: named.data, caption: caption.trim().slice(0,500), description: "Your Upload · On This Device Only", src, local: true, size: f.size }]);
    return null;
  };
  const removeLocal = async (id: string) => {
    await deleteLocal(id).catch(() => undefined);
    if (currentId === id) { audio.current?.pause(); setCurrentId(VELVET.id); }
    if (defaultId === id) setDefaultId(VELVET.id);
    setLocal((l) => l.filter((t) => t.id !== id));
  };

  return (
    <MusicCtx.Provider value={{ enabled, playing, muted, volume, error, tracks, current, defaultId, toggle, play, next: () => step(1), prev: () => step(-1), setEnabled, setMuted, setVolume, setDefault: setDefaultId, addLocal, removeLocal, refreshSaved }}>
      <audio ref={audio} src={current.src} loop={tracks.length === 1} preload="none"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => step(1)} onError={() => { if (playing) setError(true); }} />
      {children}
    </MusicCtx.Provider>
  );
}

export function useMusic() {
  const c = useContext(MusicCtx);
  if (!c) throw new Error("MusicProvider Missing");
  return c;
}
