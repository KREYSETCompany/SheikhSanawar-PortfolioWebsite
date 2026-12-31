import { useEffect, useRef, useState } from "react";
import { getProfile, type Profile } from "@/lib/community.functions";
import { getFriendData } from "@/lib/friends.functions";
import { providerIcon } from "@/components/IdHint";
import { supabase } from "@/integrations/supabase/client";
import { useSettings } from "@/lib/settings";

type Who = { name: string; username: string; email: string; avatar: string; back: boolean };

export function Extras() {
  const settings = useSettings();
  const [who, setWho] = useState<Who | null>(null);
  const [step, setStep] = useState(0);
  const [images, setImages] = useState<string[]>([]);
  const [pendingFiles, setPendingFiles] = useState<{ input: HTMLInputElement; files: File[] } | null>(null);
  const [celebration, setCelebration] = useState<{ friend: Profile; me: Profile | null } | null>(null);
  const [celebrationReady, setCelebrationReady] = useState(false);
  const skipNextChange = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (!settings.soundEffects) return;
    let context: AudioContext | null = null;
    let lastPlayed = 0;
    const play = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const control = target.closest("button, a, [role='button']");
      if (!control || control.hasAttribute("disabled") || control.getAttribute("aria-disabled") === "true") return;
      const now = Date.now();
      if (now - lastPlayed < 90) return;
      lastPlayed = now;
      try {
        const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        context ??= new AudioCtor();
        if (context.state === "suspended") void context.resume();
        const start = context.currentTime;
        const gain = context.createGain();
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.045, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + (settings.soundProfile === "waterfall" ? 0.42 : 0.2));
        gain.connect(context.destination);
        const oscillator = context.createOscillator();
        oscillator.type = settings.soundProfile === "echo" ? "sine" : settings.soundProfile === "waterfall" ? "triangle" : "sine";
        const liked = !!target.closest("[data-like], [aria-label*='Like'], [title*='Like']");
        const base = liked ? 660 : settings.soundProfile === "echo" ? 390 : settings.soundProfile === "waterfall" ? 210 : settings.soundProfile === "soft-pop" ? 520 : 740;
        oscillator.frequency.setValueAtTime(base, start);
        oscillator.frequency.exponentialRampToValueAtTime(base * (settings.soundProfile === "waterfall" ? 0.55 : 1.35), start + 0.16);
        oscillator.connect(gain);
        oscillator.start(start);
        oscillator.stop(start + 0.45);
        if (settings.soundProfile === "echo") {
          const echo = context.createOscillator();
          const echoGain = context.createGain();
          echo.type = "sine"; echo.frequency.value = base * 0.72;
          echoGain.gain.setValueAtTime(0.018, start + 0.08);
          echoGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.38);
          echo.connect(echoGain); echoGain.connect(context.destination); echo.start(start + 0.08); echo.stop(start + 0.4);
        }
      } catch { /* Audio Is Optional And Must Never Block Interface Actions. */ }
    };
    document.addEventListener("click", play, true);
    return () => { document.removeEventListener("click", play, true); if (context) void context.close(); };
  }, [settings.soundEffects, settings.soundProfile]);
  useEffect(() => {
    let activeUserId: string | null = null;
    let friendChannel: ReturnType<typeof supabase.channel> | null = null;
    let knownFriendIds = new Set<string>();
    let friendBaselineReady = false;
    const refreshFriends = async (userId: string, baseline = false) => {
      try {
        const data = await getFriendData();
        const nextIds = new Set(data.friends.flatMap((item) => item.profile ? [item.profile.id] : []));
        if (!baseline && friendBaselineReady) {
          const added = data.friends.find((item) => item.profile && !knownFriendIds.has(item.profile.id));
          if (added?.profile) {
            const me = await getProfile({ data: { id: userId } }).catch(() => null);
            setCelebration({ friend: added.profile, me });
          }
        }
        knownFriendIds = nextIds;
        friendBaselineReady = true;
      } catch { /* The Normal Friends Query Will Surface Any Loading Or Permission Error. */ }
    };
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        if (friendChannel) void supabase.removeChannel(friendChannel);
        friendChannel = null; activeUserId = null; knownFriendIds = new Set(); friendBaselineReady = false;
        localStorage.removeItem("ss-active"); setWho(null); setCelebration(null);
        return;
      }
      const u = session?.user;
      if (!u) return;
      if (activeUserId !== u.id) {
        if (friendChannel) void supabase.removeChannel(friendChannel);
        activeUserId = u.id; knownFriendIds = new Set(); friendBaselineReady = false;
        friendChannel = supabase.channel(`friend-celebration-${u.id}-${Math.random().toString(36).slice(2)}`)
          .on("postgres_changes", { event: "*", schema: "public", table: "friend_requests", filter: `requester_id=eq.${u.id}` }, () => { void refreshFriends(u.id); })
          .on("postgres_changes", { event: "*", schema: "public", table: "friend_requests", filter: `addressee_id=eq.${u.id}` }, () => { void refreshFriends(u.id); })
          .subscribe((status) => { if (status === "SUBSCRIBED") void refreshFriends(u.id, true); });
      }
      if (event !== "SIGNED_IN" || localStorage.getItem("ss-active") === u.id) return;
      const back = !!localStorage.getItem("ss-seen-" + u.id) || Date.now() - Date.parse(u.created_at) > 86400000;
      setTimeout(async () => {
        try {
          const p = await getProfile({ data: { id: u.id } }).catch(() => null);
          const row = (p ?? {}) as Record<string, string>;
          const metadata = (u.user_metadata ?? {}) as Record<string, unknown>;
          const username = row["username"] || (typeof metadata["preferred_username"] === "string" ? metadata["preferred_username"] : "");
          const metadataName = typeof metadata["full_name"] === "string" ? metadata["full_name"] : typeof metadata["name"] === "string" ? metadata["name"] : "";
          const name = row["name"] || metadataName || username || u.email?.split("@")[0] || "Your Account";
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
      e.stopImmediatePropagation();
      setPendingFiles({ input, files: selected });
      setImages(selected.map((file) => URL.createObjectURL(file)));
    };
    document.addEventListener("change", pick, true);
    return () => { data.subscription.unsubscribe(); if (friendChannel) void supabase.removeChannel(friendChannel); document.removeEventListener("change", pick, true); };
  }, []);
  useEffect(() => {
    setCelebrationReady(false);
    if (!celebration) return;
    const timer = window.setTimeout(() => setCelebrationReady(true), 1080);
    return () => window.clearTimeout(timer);
  }, [celebration]);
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
      {celebration && <div role="dialog" aria-modal="true" aria-label="Friendship Accepted" className="fixed inset-0 z-[115] grid place-items-center overflow-hidden bg-background/90 p-5 text-center backdrop-blur-2xl" onClick={() => setCelebration(null)}>
        <div className="friend-celebration-glow pointer-events-none absolute inset-0" />
        <div className="relative w-full max-w-xl rounded-[2rem] border border-glass-edge bg-card/70 p-7 shadow-2xl backdrop-blur-2xl sm:p-10" onClick={(event) => event.stopPropagation()}>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-metal">Friendship Connected</p>
          <div className="mt-8 flex items-center justify-center gap-3 sm:gap-8">
            <div className="friend-avatar-enter friend-avatar-crash-left">{celebration.me?.avatar_url ? <img src={celebration.me.avatar_url} alt={celebration.me.name || "Your Profile Picture"} className="h-24 w-24 rounded-full border-2 border-glass-edge object-cover shadow-xl sm:h-32 sm:w-32" /> : <div className="grid h-24 w-24 place-items-center rounded-full border border-glass-edge bg-muted text-3xl font-semibold sm:h-32 sm:w-32">{(celebration.me?.name || "Y").slice(0,1)}</div>}</div>
            <span className="text-3xl text-metal">+</span>
            <div className="friend-avatar-enter friend-avatar-crash-right">{celebration.friend.avatar_url ? <img src={celebration.friend.avatar_url} alt={celebration.friend.name || celebration.friend.username} className="h-24 w-24 rounded-full border-2 border-glass-edge object-cover shadow-xl sm:h-32 sm:w-32" /> : <div className="grid h-24 w-24 place-items-center rounded-full border border-glass-edge bg-muted text-3xl font-semibold sm:h-32 sm:w-32">{(celebration.friend.name || celebration.friend.username).slice(0,1)}</div>}</div>
          </div>
          {celebrationReady && <>
          <h2 className="liquid-text-glow mt-8 text-2xl font-bold sm:text-3xl">Hey, {celebration.me?.name || "Welcome"}!</h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">Start Your Conversation With <strong className="text-foreground">{celebration.friend.name || celebration.friend.username}</strong>.</p>
          <p className="mt-2 text-sm text-muted-foreground">{celebration.me?.name || "You"} And {celebration.friend.name || celebration.friend.username} Are Now Friends.</p>
          <button type="button" className="btn-solid mt-7 rounded-full px-7 py-3" onClick={() => setCelebration(null)}>Continue</button>
          </>}
          <button type="button" aria-label="Close Friendship Celebration" className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground hover:bg-muted" onClick={() => setCelebration(null)}>×</button>
        </div>
      </div>}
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
