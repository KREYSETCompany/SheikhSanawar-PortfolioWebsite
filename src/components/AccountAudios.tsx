import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Pause, Pencil, Play, Trash2, Upload } from "lucide-react";
import { useAccount } from "@/lib/account";
import { supabase } from "@/integrations/supabase/client";
import { removeAccountAudio, renameAccountAudio, saveAccountAudio } from "@/lib/community.functions";
import { useMusic } from "@/lib/music";
import { audioNameSchema } from "@/lib/community-schemas";
import { checkAudioFile } from "@/lib/music-library";
import { Button } from "@/components/ui/button";

export function AccountAudios({ part }: { part: "upload" | "list" }) {
  const { user } = useAccount();
  const save = useServerFn(saveAccountAudio), rename = useServerFn(renameAccountAudio), remove = useServerFn(removeAccountAudio);
  const m=useMusic();
  const rows=m.tracks.filter(t=>t.account);
  const input=useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [edit, setEdit] = useState<{ id: string; name: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const [offer, setOffer] = useState<{ file: File; name: string } | null>(null);
  const [pendingOffer, setPendingOffer] = useState<{ file: File; name: string } | null>(null);
  useEffect(() => { if (!pendingOffer) return; const t = setTimeout(() => setOffer(pendingOffer), 3500); return () => clearTimeout(t); }, [pendingOffer]);

  const upload = async () => {
    const named=audioNameSchema.safeParse(name);
    if (!file || !named.success) return setMsg("Choose An Audio And Give It A Name.");
    const invalid=checkAudioFile(file);
    if(invalid)return setMsg(invalid);
    setBusy(true); setMsg(""); setOffer(null);
    try {
      const error=await m.addLocal(file,named.data);
      if(error)throw new Error(error);
      setMsg("Music Added On This Device.");
      setPendingOffer({ file, name: named.data });
      setFile(null); setName("");if(input.current)input.current.value="";
    } catch (e) { setMsg(e instanceof Error ? e.message : "Audio Could Not Be Saved."); } finally { setBusy(false); }
  };

  const saveToAccount = async () => {
    if (!user || !offer) return;
    setBusy(true); setMsg("");
    try {
      const ext = offer.file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "mp3";
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("account-audio").upload(path, offer.file);
      if (error) throw error;
      try{await save({ data: { name: offer.name, path } });}catch(e){await supabase.storage.from("account-audio").remove([path]);throw e;}
      const copy=[...m.tracks].reverse().find(t=>t.local&&t.name===offer.name);
      if(copy) await m.removeLocal(copy.id);
      await m.refreshSaved(); setOffer(null); setPendingOffer(null); setMsg("Music Saved In Your Account.");
    } catch (e) { setMsg(e instanceof Error ? e.message : "Audio Could Not Be Saved."); } finally { setBusy(false); }
  };

  if (part === "upload") return (
    <div className="card-line mt-6 space-y-3 rounded-2xl p-4">
      <p className="text-lg">Upload Background Music</p>
      <input ref={input} aria-label="Choose Audio" type="file" accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="block max-w-full" />
      <input aria-label="Audio Name" placeholder="Name Your Audio" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} className="field w-full px-4 py-3 text-base" />
      <Button onClick={() => void upload()} disabled={busy}><Upload className="h-5 w-5" />{busy ? "Saving..." : "Upload Music"}</Button>
      {offer && (
        <div className="field space-y-2 px-4 py-3" role="status">
          <p className="text-base">Save "{offer.name}" In Your Account To Listen On Any Device?</p>
          <div className="flex flex-wrap gap-2">
            {user ? <Button onClick={() => void saveToAccount()} disabled={busy}>Save To Account</Button>
              : <Button asChild><Link to="/auth">Sign In To Save</Link></Button>}
            <Button variant="outline" onClick={() => { setOffer(null); setPendingOffer(null); }}>Not Now</Button>
          </div>
        </div>
      )}
      {msg && <p role="status" className="text-sm">{msg}</p>}
    </div>
  );

  return (
    <div className="mt-3 space-y-3">
      {rows.map((r) => (
        <div key={r.id} className="field space-y-2 px-4 py-3">
          <div className="flex items-center gap-2">
            {edit?.id === r.id
              ? <input aria-label="Audio Name" value={edit.name} maxLength={80} onChange={(e) => setEdit({ id: r.id, name: e.target.value })} className="field min-w-0 flex-1 px-3 py-1.5 text-base" />
              : <span className="min-w-0 flex-1 truncate text-base">{r.name}</span>}
            {edit?.id === r.id
              ? <Button variant="ghost" size="icon" aria-label="Save Name" onClick={async () => { try{const named=audioNameSchema.safeParse(edit.name);if(!named.success){setMsg("Please Enter An Audio Name.");return;}await rename({ data: { id: r.id, name: named.data } });await m.refreshSaved();setEdit(null);}catch(e){setMsg(e instanceof Error?e.message:"Could Not Rename Music.");} }}><Check className="h-4 w-4" /></Button>
              : <Button variant="ghost" size="icon" aria-label={`Rename ${r.name}`} onClick={() => setEdit({ id: r.id, name: r.name })}><Pencil className="h-4 w-4" /></Button>}
            <Button variant="ghost" size="icon" aria-label={`Delete ${r.name}`} className="text-destructive" onClick={async () => { if (window.confirm("Delete This Audio?")) { try{if(m.current.id===r.id&&m.playing)m.toggle();await remove({ data: { id: r.id } });await m.refreshSaved();}catch(e){setMsg(e instanceof Error?e.message:"Could Not Delete Music.");} } }}><Trash2 className="h-4 w-4" /></Button>
          </div>
          <Button disabled={!m.enabled} variant="outline" onClick={()=>m.play(r.id)} aria-label={`${m.current.id===r.id&&m.playing?'Pause':'Play'} ${r.name}`}>
            {m.current.id===r.id&&m.playing?<Pause/>:<Play/>}{m.current.id===r.id&&m.playing?'Pause':'Play'}
          </Button>
        </div>
      ))}
      {msg && <p role="status" className="text-sm">{msg}</p>}
    </div>
  );
}
