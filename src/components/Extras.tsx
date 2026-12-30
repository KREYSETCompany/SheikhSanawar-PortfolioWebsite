import { useEffect, useRef, useState } from "react";
import { getProfile } from "@/lib/community.functions";
import { providerIcon } from "@/components/IdHint";
import { supabase } from "@/integrations/supabase/client";

type Who = { name: string; username: string; email: string; avatar: string; back: boolean };

export function Extras() {
  const [who, setWho] = useState<Who | null>(null);
  const [step, setStep] = useState(0);
  const [images, setImages] = useState<string[]>([]);
  const [pendingFiles, setPendingFiles] = useState<{ input: HTMLInputElement; files: File[] } | null>(null);
  const skipNextChange = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") return localStorage.removeItem("ss-active");
      const u = session?.user;
      if (!u || event !== "SIGNED_IN" || localStorage.getItem("ss-active") === u.id) return;
      const back = !!localStorage.getItem("ss-seen-" + u.id) || Date.now() - Date.parse(u.created_at) > 86400000;
      setTimeout(async () => {
        try {
          const p = await getProfile({ data: { id: u.id } }).catch(() => null);
          const row = (p ?? {}) as Record<string, string>;
          const metadata = (u.user_metadata ?? {}) as Record<string, unknown>;
          const username = row["username"] || (typeof metadata["preferred_username"] === "string" ? metadata["preferred_username"] : "");
          const metadataName = typeof metadata["full_name"] === "string" ? metadata["full_name"] : typeof metadata["name"] === "string" ? metadata["name"] : "";
          const name = row["name"] || metadataName || username || (u.email ? u.email.split("@")[0] : "Your Account");
          localStorage.setItem("ss-active", u.id);
          localStorage.setItem("ss-seen-" + u.id, "1");
          setStep(0);
          setWho({ back, email: u.email ?? "", username, avatar: row["avatar_url"] || "", name });
        } catch {
          // Do Not Mark The Welcome As Shown Until Account Details Have Been Read.
        }
      }, 0);
    });
    const pick = (e: Event) => {
      const input = e.target as HTMLInputElement;
      if (input.type !== "file" || !input.files?.length) return;
      if (skipNextChange.current === input) { skipNextChange.current = null; return; }
      const selected = Array.from(input.files);
      if (!selected.every((file) => file.type.startsWith("image/") && file.type !== "image/svg+xml" && file.size > 0 && file.size <= 10 * 1024 * 1024)) return;
      const list = selected;
      if (!list.length) return;
      e.stopImmediatePropagation();
      setPendingFiles({ input, files: list });
      setImages(list.map((file) => URL.createObjectURL(file)));
    };
    document.addEventListener("change", pick, true);
    return () => { data.subscription.unsubscribe(); document.removeEventListener("change", pick, true); };
  }, []);
  useEffect(() => {
    if (!who) return;
    const a = setTimeout(() => setStep(1), 2500), b = setTimeout(() => setWho(null), 5000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [who]);
  return (
    <>
      {images.length > 0 && pendingFiles && (
        <div role="dialog" aria-modal="true" aria-label="Confirm Image Upload" className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-background/95 p-4 backdrop-blur-2xl">
          <div className="flex w-full max-w-4xl items-center justify-between gap-4">
            <div><p className="text-xl font-semibold">Preview Your Images</p><p className="text-sm text-muted-foreground">{pendingFiles.files.length} Image{pendingFiles.files.length === 1 ? "" : "s"} Selected. Confirm To Upload.</p></div>
            <button type="button" aria-label="Cancel Image Selection" className="rounded-full border border-glass-edge p-3" onClick={() => { images.forEach(URL.revokeObjectURL); pendingFiles.input.value = ""; setImages([]); setPendingFiles(null); }}><span className="text-xl">×</span></button>
          </div>
          <div className="my-5 grid max-h-[72vh] w-full max-w-4xl grid-cols-1 gap-3 overflow-y-auto sm:grid-cols-2">
            {images.map((src) => <div key={src} className="grid min-h-0 place-items-center overflow-hidden rounded-2xl border border-glass-edge bg-card/50 p-2"><img src={src} alt="Selected Image Preview" className="max-h-[62vh] w-full object-contain" /></div>)}
          </div>
          <div className="flex w-full max-w-4xl justify-end gap-3">
            <button type="button" className="rounded-full border border-glass-edge px-6 py-3" onClick={() => { images.forEach(URL.revokeObjectURL); pendingFiles.input.value = ""; setImages([]); setPendingFiles(null); }}>✕ Cancel</button>
            <button type="button" className="btn-solid rounded-full px-7 py-3" onClick={() => { const transfer = new DataTransfer(); pendingFiles.files.forEach((file) => transfer.items.add(file)); pendingFiles.input.files = transfer.files; skipNextChange.current = pendingFiles.input; const input = pendingFiles.input; images.forEach(URL.revokeObjectURL); setImages([]); setPendingFiles(null); input.dispatchEvent(new Event("change", { bubbles: true })); }}>✓ Confirm & Upload</button>
          </div>
        </div>
      )}
      {who && (
        <div className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-background p-6 text-center" onClick={() => setWho(null)}>
          {who.avatar && <img src={who.avatar} alt="" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-3xl" />}
          <div key={step} className="relative animate-in fade-in zoom-in-95 duration-700">
            {step === 0 ? (
              <>
                {who.avatar ? <img src={who.avatar} alt="" className="mx-auto h-28 w-28 rounded-full object-cover" /> : <span className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-muted text-4xl">{who.name[0]}</span>}
                <p className="mt-4 text-2xl font-semibold">{who.name}</p>
                {who.username && <p className="text-lg">@{who.username}</p>}
                <p className="mt-1 text-muted-foreground">{who.email}{providerIcon(who.email) && <img src={providerIcon(who.email)} alt="" className="ml-2 inline-block h-5 w-5" />}</p>
              </>
            ) : <p className="text-3xl font-semibold">Welcome {who.back ? "Back " : ""}To Sheikh Sanawar - Portfolio Website By KREYSET!</p>}
          </div>
        </div>
      )}
    </>
  );
}
