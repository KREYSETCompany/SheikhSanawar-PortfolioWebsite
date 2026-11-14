import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DEFAULT_PREFS, sanitizePrefs, type Prefs } from "./prefs";

export type { FontChoice, Prefs } from "./prefs";

type Ctx = Prefs & { set: (p: Partial<Prefs>) => void; reset: () => void };
const SettingsCtx = createContext<Ctx | null>(null);
const KEY = "ss-portfolio-settings-v2";

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { setPrefs(sanitizePrefs(JSON.parse(localStorage.getItem(KEY) || "{}"))); } catch { /* Keep Defaults */ }
    setReady(true);
  }, []);

  useEffect(() => {
    const r = document.documentElement;
    r.classList.toggle("dark", prefs.theme === "dark");
    r.classList.toggle("flat", prefs.visuals === "2d");
    r.classList.toggle("q-hd", prefs.quality === "hd");
    r.classList.toggle("q-saver", prefs.quality === "saver");
    r.classList.toggle("rm", prefs.reduceMotion);
    r.classList.toggle("hc", prefs.highContrast);
    r.classList.toggle("cursor-star", prefs.customCursor);
    r.classList.toggle("capitalised", prefs.capitalised);
    r.setAttribute("data-font", prefs.font);
    r.style.fontSize = `${prefs.textSize}%`;
    if (ready) localStorage.setItem(KEY, JSON.stringify(prefs));
  }, [prefs, ready]);

  const set = (p: Partial<Prefs>) => setPrefs((cur) => ({ ...cur, ...p }));
  const reset = () => setPrefs(DEFAULT_PREFS);
  return <SettingsCtx.Provider value={{ ...prefs, set, reset }}>{children}</SettingsCtx.Provider>;
}

export function useSettings() {
  const c = useContext(SettingsCtx);
  if (!c) throw new Error("SettingsProvider Missing");
  return c;
}
