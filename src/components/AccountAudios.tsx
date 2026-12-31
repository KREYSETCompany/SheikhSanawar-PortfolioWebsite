import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, ImagePlus, Music2, Pause, Pencil, Play, Trash2, Upload, X } from "lucide-react";
import { useAccount } from "@/lib/account";
import { supabase } from "@/integrations/supabase/client";
import { removeAccountAudio, renameAccountAudio, saveAccountAudio } from "@/lib/community.functions";
import { useMusic } from "@/lib/music";
import { audioNameSchema } from "@/lib/community-schemas";
import { checkAudioFile } from "@/lib/music-library";
import { ownedPath } from "@/lib/community-schemas";
import { Button } from "@/components/ui/button";
import { ConfirmAction } from "@/components/ConfirmAction";

export function AccountAudios({ part }: { part: "upload" | "list" }) {
  const { user } = useAccount();
  const save = useServerFn(saveAccountAudio), rename = useServerFn(renameAccountAudio), remove = useServerFn(removeAccountAudio);
  const m=useMusic();
  const rows=m.tracks.filter(t=>t.account);
  const input=useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [caption, setCaption] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [edit, setEdit] = useState<{ id: string; name: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const saveNow = async () => {
    const named = audioNameSchema.safeParse(name);
    if (!file || !named.success) return setMsg("Give Your Audio A Name.");
    const invalid = checkAudioFile(file);
    if (invalid) return setMsg(invalid);
    if (!user) return setMsg("Please Log In To Save Your Audio.");
    setBusy(true); setMsg("");
    try {
      const ext = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "mp3";
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("account-audio").upload(path, file);
      if (error) throw error;
      try { await save({ data: { name: named.data, caption, path } }); } catch (e) { await supabase.storage.from("account-audio").remove([path]); throw e; }
      await m.refreshSaved(); setFile(null); setName(""); setCaption(""); if (input.current) input.current.value = ""; setMsg("Audio Saved In Your Account.");
    } catch (e) { setMsg(e instanceof Error ? e.message : "Audio Could Not Be Saved."); } finally { setBusy(false); }
  };
  const [msg, setMsg] = useState("");

  const [offer, setOffer] = useState<{ file: File; name: string; caption: string } | null>(null);
  const [pendingOffer, setPendingOffer] = useState<{ file: File; name: string; caption: string } | null>(null);
  useEffect(() => { if (!pendingOffer) return; const t = setTimeout(() => setOffer(pendingOffer), 500); return () => clearTimeout(t); }, [pendingOffer]);

  const upload = async () => {
    const named=audioNameSchema.safeParse(name);
    if (!file || !named.success) return setMsg("Choose An Audio And Give It A Name.");
    const invalid=checkAudioFile(file);
    if(invalid)return setMsg(invalid);
    setBusy(true); setMsg(""); setOffer(null);
    try {
      const error=await m.addLocal(file,named.data,caption);
      if(error)throw new Error(error);
      setMsg("Music Added On This Device.");
      setPendingOffer({ file, name: named.data, caption });
      setFile(null); setName("");setCaption("");if(input.current)input.current.value="";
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
      try{await save({ data: { name: offer.name, caption: offer.caption, path } });}catch(e){await supabase.storage.from("account-audio").remove([path]);throw e;}
      const copy=[...m.tracks].reverse().find(t=>t.local&&t.name===offer.name);
      if(copy) await m.removeLocal(copy.id);
      await m.refreshSaved(); setOffer(null); setPendingOffer(null); setMsg("Music Saved In Your Account.");
    } catch (e) { setMsg(e instanceof Error ? e.message : "Audio Could Not Be Saved."); } finally { setBusy(false); }
  };

  if (part === "upload") return (
    <div className="card-line mt-6 space-y-3 rounded-2xl p-4">
      <p className="text-lg font-semibold">Add Music</p>
      <p className="text-sm text-muted-foreground">Upload A Full-Length Audio Track, Add A Caption, And Keep It In Your Music Library.</p>
      <input ref={input} aria-label="Choose Audio" type="file" accept=".mp3,.wav,.ogg,.m4a,.aac,.flac,audio/*" onChange={(e) => { const f = e.target.files?.[0] ?? null; setFile(f); setMsg(""); if (f) setName(f.name.replace(/\.[^.]+$/, "").slice(0, 80)); }} className="sr-only" />
      <input aria-label="Audio Name" placeholder="Name Your Audio" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} className="field w-full px-4 py-3 text-base" />
      <textarea aria-label="Music Caption" placeholder="Add A Caption (Optional)" value={caption} maxLength={500} onChange={(e) => setCaption(e.target.value)} className="field min-h-20 w-full px-4 py-3 text-base" />
      <Button onClick={() => (file ? void saveNow() : input.current?.click())} disabled={busy}><Upload className="h-5 w-5" />{busy ? "Saving..." : file ? "Save Your Audio" : "Upload Your Audio"}</Button>
      {file && <p className="text-sm">Audio Uploaded.</p>}
      {offer && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-4"><div role="dialog" aria-modal="true" aria-label="Save Audio To Account" className="w-full max-w-sm space-y-4 bg-background p-5 text-center">
          <p className="text-base">Save "{offer.name}" In Your Account To Listen On Any Device?</p>
          <div className="flex justify-center gap-3">
            {user ? <Button onClick={() => void saveToAccount()} disabled={busy}><Check />Yes</Button>
              : <Button asChild><Link to="/auth">Sign In To Save</Link></Button>}
            <Button variant="outline" onClick={() => { setOffer(null); setPendingOffer(null); }}><X />No</Button>
          </div>
          {msg && <p className="text-sm">{msg}</p>}
          </div>
        </div>
      )}
      {msg && <p role="status" className="text-sm">{msg}</p>}
    </div>
  );

  if (libraryOpen) return (
    <div className="mt-3 space-y-4">
      <Button variant="outline" onClick={() => setLibraryOpen(false)}>Back To Your Music</Button>
      <section className="glass-panel rounded-3xl p-5 sm:p-7">
        <div className="flex items-center gap-3"><Music2 className="h-7 w-7"/><div><h3 className="text-xl font-semibold">Audio Library</h3><p className="text-sm text-muted-foreground">Discover Music And Sounds</p></div></div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {["Trending","Popular","New Releases","Music","Sounds","For You"].map(item=><div key={item} className="card-line rounded-2xl p-4 text-sm font-semibold opacity-60">{item}</div>)}
        </div>
        <div className="mt-6 rounded-2xl border border-glass-edge p-5 text-center">
          <Music2 className="mx-auto h-8 w-8 text-muted-foreground"/>
          <p className="mt-3 font-semibold">Audio Library Is Not Available In Your Region</p>
          <p className="mt-2 text-sm text-muted-foreground">You Can Still Upload And Manage Your Own Music.</p>
        </div>
      </section>
    </div>
  );

  return (
    <div className="mt-3 space-y-3">
      <Button variant="outline" className="w-full" onClick={() => setLibraryOpen(true)}><Music2 className="mr-2 h-4 w-4"/>Explore Audio Library</Button>
      {rows.map((r) => (
        <div key={r.id} className="glass-panel space-y-3 rounded-xl p-4">
          <AudioCoverEditor trackId={r.id} trackName={r.name} {...(r.coverUrl ? { coverUrl: r.coverUrl } : {})} onSaved={m.refreshSaved} />
          {r.caption && <p className="text-sm text-muted-foreground">{r.caption}</p>}
          <div className="flex items-center gap-2">
            {edit?.id === r.id
              ? <input aria-label="Audio Name" value={edit.name} maxLength={80} onChange={(e) => setEdit({ id: r.id, name: e.target.value })} className="field min-w-0 flex-1 px-3 py-1.5 text-base" />
              : <span className="min-w-0 flex-1 truncate text-base">{r.name}</span>}
            {edit?.id === r.id
              ? <Button variant="ghost" size="icon" aria-label="Save Name" onClick={async () => { try{const named=audioNameSchema.safeParse(edit.name);if(!named.success){setMsg("Please Enter An Audio Name.");return;}await rename({ data: { id: r.id, name: named.data, caption: r.caption ?? "" } });await m.refreshSaved();setEdit(null);}catch(e){setMsg(e instanceof Error?e.message:"Could Not Rename Music.");} }}><Check className="h-4 w-4" /></Button>
              : <Button variant="ghost" size="icon" aria-label={`Rename ${r.name}`} onClick={() => setEdit({ id: r.id, name: r.name })}><Pencil className="h-4 w-4" /></Button>}
            <ConfirmAction trigger={<Button variant="ghost" size="icon" aria-label={`Delete ${r.name}`} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>} title="Delete This Audio?" description="This Removes The Saved Audio From Your Account." confirmLabel="Delete Audio" onConfirm={async () => { try{if(m.current.id===r.id&&m.playing)m.toggle();await remove({ data: { id: r.id } });await m.refreshSaved();}catch(e){setMsg(e instanceof Error?e.message:"Could Not Delete Music.");} }}/>
          </div>
          <Button disabled={!m.enabled} variant="outline" onClick={()=>m.play(r.id)} aria-label={`${m.current.id===r.id&&m.playing?'Pause':'Play'} ${r.name}`}>
            {m.current.id===r.id&&m.playing?<Pause/>:<Play/>}{m.current.id===r.id&&m.playing?'Pause':'Play'}
          </Button>
        </div>
      ))}
      {rows.length === 0 && <p className="text-sm text-muted-foreground">No Saved Account Audio Yet.</p>}
      {msg && <p role="status" className="text-sm">{msg}</p>}
    </div>
  );
}

function AudioCoverEditor({ trackId, trackName, coverUrl, onSaved }: { trackId: string; trackName: string; coverUrl?: string; onSaved: () => Promise<void> }) {
  const { user } = useAccount();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const raw = user?.user_metadata['audio_cover_paths'];
  const coverMap = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
  const oldPath = coverMap[trackId];

  async function upload(file?: File) {
    if (!file || !user) return;
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.size === 0 || file.size > 5 * 1024 * 1024) {
      setMessage('Choose An Image Cover Up To 5 MB.');
      return;
    }
    setBusy(true);
    setMessage('');
    const path = `${user.id}/audio-cover-${crypto.randomUUID()}`;
    try {
      const { error } = await supabase.storage.from('blog-media').upload(path, file, { upsert: false });
      if (error) throw error;
      const next = { ...coverMap, [trackId]: path };
      const { error: saveError } = await supabase.auth.updateUser({ data: { ...user.user_metadata, audio_cover_paths: next } });
      if (saveError) {
        await supabase.storage.from('blog-media').remove([path]);
        throw saveError;
      }
      if (typeof oldPath === 'string' && ownedPath(oldPath, user.id) && oldPath !== path) await supabase.storage.from('blog-media').remove([oldPath]);
      await onSaved();
      setMessage('Album Cover Saved.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Album Cover Could Not Be Saved.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  async function removeCover() {
    if (!user || typeof oldPath !== 'string' || !ownedPath(oldPath, user.id)) return;
    setBusy(true);
    setMessage('');
    try {
      const next = { ...coverMap };
      delete next[trackId];
      const { error } = await supabase.auth.updateUser({ data: { ...user.user_metadata, audio_cover_paths: next } });
      if (error) throw error;
      await supabase.storage.from('blog-media').remove([oldPath]);
      await onSaved();
      setMessage('Album Cover Removed.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Album Cover Could Not Be Removed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {coverUrl ? <img src={coverUrl} alt={`${trackName} Album Cover`} className="h-14 w-14 shrink-0 rounded-lg border border-glass-edge object-cover" /> : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg border border-glass-edge bg-muted" aria-hidden="true"><Music2 className="h-6 w-6" /></span>}
      <input ref={inputRef} aria-label={`Album Cover For ${trackName}`} type="file" accept="image/*" disabled={busy} onChange={(event) => void upload(event.target.files?.[0])} className="sr-only" />
      <Button type="button" variant="outline" disabled={busy} onClick={() => inputRef.current?.click()}><ImagePlus className="h-4 w-4" />{coverUrl ? 'Change Cover' : 'Add Cover'}</Button>
      {coverUrl && <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${trackName} Cover`} disabled={busy} onClick={() => void removeCover()}><Trash2 className="h-4 w-4" /></Button>}
      {message && <p role="status" className="basis-full text-sm">{message}</p>}
    </div>
  );
}
