import { useEffect, useState } from "react";
import { getProfile } from "@/lib/community.functions";
import { supabase } from "@/integrations/supabase/client";

const HOSTS: Record<string, string> = { "gmail.com": "mail.google.com", "outlook.com": "outlook.live.com", "hotmail.com": "outlook.live.com", "live.com": "outlook.live.com", "protonmail.com": "proton.me", "pm.me": "proton.me", "zohomail.in": "zoho.com", "zohomail.com": "zoho.com" };

export function providerIcon(email: string) {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain?.includes(".")) return "";
  return domain === "kreyset.com" ? "/kreyset.png" : `https://icons.duckduckgo.com/ip3/${HOSTS[domain] ?? domain}.ico`;
}

export function IdHint({ value }: { value: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    setSrc("");
    let live = true;
    const t = setTimeout(async () => {
      const id = value.trim();
      const domain = id.split("@")[1]?.toLowerCase();
      if (domain?.includes(".")) return setSrc(providerIcon(id));
      if (!/^[a-zA-Z0-9_]{3,40}$/.test(id)) return;
      const { data } = await supabase.from("profiles").select("id").ilike("username", id.replace(/_/g, "\\_")).limit(1);
      const found = data?.[0]?.id;
      const url = found ? (await getProfile({ data: { id: found } }))?.avatar_url : null;
      if (live && url) setSrc(url);
    }, 400);
    return () => { live = false; clearTimeout(t); };
  }, [value]);
  return src ? <img src={src} alt="" onError={() => setSrc("")} className="pointer-events-none absolute right-3 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full object-cover" /> : null;
}
