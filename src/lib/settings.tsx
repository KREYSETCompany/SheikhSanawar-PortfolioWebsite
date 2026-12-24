import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DEFAULT_PREFS, effectsFor, sanitizePrefs, type Prefs } from "./prefs";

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

  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => setSystemDark(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const r = document.documentElement;
    const fx = effectsFor(prefs.quality);
    r.classList.toggle("dark", prefs.theme === "dark" || (prefs.theme === "system" && systemDark));
    r.classList.toggle("flat", prefs.visuals === "2d");
    r.classList.toggle("q-hd", fx === "reduced");
    r.classList.toggle("q-saver", fx === "saver");
    r.classList.toggle("rm", prefs.reduceMotion);
    r.classList.toggle("hc", prefs.highContrast);
    r.classList.toggle("cursor-star", prefs.customCursor);
    r.classList.toggle("capitalised", prefs.capitalised);
    r.classList.toggle("not-capitalised", !prefs.capitalised);
    r.setAttribute("data-font", prefs.font);
    r.style.fontSize = `${prefs.textSize}%`;
    if (ready) localStorage.setItem(KEY, JSON.stringify(prefs));
  }, [prefs, ready, systemDark]);

  const set = (p: Partial<Prefs>) => setPrefs((cur) => ({ ...cur, ...p }));
  const reset = () => setPrefs(DEFAULT_PREFS);
  return <SettingsCtx.Provider value={{ ...prefs, set, reset }}>{children}</SettingsCtx.Provider>;
}

export function useSettings() {
  const c = useContext(SettingsCtx);
  if (!c) throw new Error("SettingsProvider Missing");
  return c;
}
