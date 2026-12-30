import { useEffect, useState } from "react";
import { getProfile } from "@/lib/community.functions";
import { providerIcon } from "@/components/IdHint";
import { supabase } from "@/integrations/supabase/client";

type Who = { name: string; username: string; email: string; avatar: string; back: boolean };

export function Extras() {
  const [who, setWho] = useState<Who | null>(null);
  const [step, setStep] = useState(0);
  const [images, setImages] = useState<string[]>([]);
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
      if (input.type !== "file") return;
      const list = Array.from(input.files ?? []).filter((f) => f.type.startsWith("image/"));
      if (list.length) setImages(list.map((f) => URL.createObjectURL(f)));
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
      {images.length > 0 && (
        <div role="dialog" aria-label="Selected Images" className="fixed bottom-4 left-4 right-4 z-[95] mx-auto max-w-sm space-y-2 bg-background p-3">
          {images.map((src) => <img key={src} src={src} alt="Selected" className="max-h-[40vh] w-full object-contain" />)}
          <button type="button" className="btn-3d w-full rounded-full px-4 py-2" onClick={() => { images.forEach(URL.revokeObjectURL); setImages([]); }}>Close Preview</button>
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
