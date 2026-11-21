import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Pencil, Trash2, Upload } from "lucide-react";
import { useAccount } from "@/lib/account";
import { supabase } from "@/integrations/supabase/client";
import { getAccountAudios, removeAccountAudio, renameAccountAudio, saveAccountAudio } from "@/lib/community.functions";

type Row = { id: string; name: string; path: string; url?: string };

export function AccountAudios() {
  const { user } = useAccount();
  const list = useServerFn(getAccountAudios), save = useServerFn(saveAccountAudio), rename = useServerFn(renameAccountAudio), remove = useServerFn(removeAccountAudio);
  const [rows, setRows] = useState<Row[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState("");
  const [edit, setEdit] = useState<{ id: string; name: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const load = () => list().then((r) => setRows(r as Row[])).catch(() => setMsg("Your Audios Could Not Be Loaded."));
  useEffect(() => { if (user) void load(); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return <p className="mt-3 text-base text-muted-foreground"><Link to="/auth" className="underline">Sign In</Link> To Name And Save Your Audios In Your Account.</p>;

  const upload = async () => {
    const n = name.trim();
    if (!file || !n) return setMsg("Choose An Audio And Give It A Name.");
    if (!file.type.startsWith("audio/") || file.size > 20 * 1048576) return setMsg("Choose An Audio File Up To 20 MB.");
    setBusy(true); setMsg("");
    try {
      const ext = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "mp3";
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("account-audio").upload(path, file);
      if (error) throw error;
      await save({ data: { name: n.slice(0, 80), path } });
      setFile(null); setName(""); setMsg("Audio Saved In Your Account."); await load();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Audio Could Not Be Saved."); } finally { setBusy(false); }
  };

  return (
    <div className="mt-3 space-y-3">
      {rows.map((r) => (
        <div key={r.id} className="field space-y-2 px-4 py-3">
          <div className="flex items-center gap-2">
            {edit?.id === r.id
              ? <input aria-label="Audio Name" value={edit.name} maxLength={80} onChange={(e) => setEdit({ id: r.id, name: e.target.value })} className="field min-w-0 flex-1 px-3 py-1.5 text-base" />
              : <span className="min-w-0 flex-1 truncate text-base">{r.name}</span>}
            {edit?.id === r.id
              ? <button aria-label="Save Name" className="grid h-8 w-8 place-items-center" onClick={async () => { const n = edit.name.trim(); if (n) { await rename({ data: { id: r.id, name: n } }); await load(); } setEdit(null); }}><Check className="h-4 w-4" /></button>
              : <button aria-label={`Rename ${r.name}`} className="grid h-8 w-8 place-items-center" onClick={() => setEdit({ id: r.id, name: r.name })}><Pencil className="h-4 w-4" /></button>}
            <button aria-label={`Delete ${r.name}`} className="grid h-8 w-8 place-items-center text-destructive" onClick={async () => { if (window.confirm("Delete This Audio?")) { await remove({ data: { id: r.id } }); await load(); } }}><Trash2 className="h-4 w-4" /></button>
          </div>
          {r.url && <audio controls src={r.url} className="w-full" preload="none" />}
        </div>
      ))}
      {rows.length === 0 && <p className="text-base text-muted-foreground">No Saved Audios Yet.</p>}
      <input aria-label="Choose Audio" type="file" accept="audio/*" onChange={(e) => { const f = e.target.files?.[0] ?? null; setFile(f); if (f && !name) setName(f.name.replace(/\.[^.]+$/, "").slice(0, 80)); }} className="block max-w-full" />
      <input aria-label="Audio Name" placeholder="Name Your Audio" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} className="field w-full px-4 py-3 text-base" />
      <button onClick={() => void upload()} disabled={busy} className="btn-3d inline-flex items-center gap-3 rounded-2xl px-5 py-3 text-lg disabled:opacity-50"><Upload className="h-5 w-5" />{busy ? "Saving..." : "Save To Account"}</button>
      {msg && <p role="status" className="text-sm">{msg}</p>}
    </div>
  );
}
