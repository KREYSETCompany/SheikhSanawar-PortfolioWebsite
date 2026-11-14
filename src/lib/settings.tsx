import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type FontChoice = "pixel" | "modern" | "classic";
type Settings = {
  theme: "dark" | "light";
  font: FontChoice;
  capitalised: boolean;
  setTheme: (t: "dark" | "light") => void;
  setFont: (f: FontChoice) => void;
  setCapitalised: (c: boolean) => void;
};
const Ctx = createContext<Settings | null>(null);
const KEY = "ss-portfolio-settings";

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [font, setFont] = useState<FontChoice>("pixel");
  const [capitalised, setCapitalised] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "{}");
      if (s.theme) setTheme(s.theme);
      if (s.font) setFont(s.font);
      if (typeof s.capitalised === "boolean") setCapitalised(s.capitalised);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    const r = document.documentElement;
    r.classList.toggle("light", theme === "light");
    r.classList.toggle("capitalised", capitalised);
    if (ready) localStorage.setItem(KEY, JSON.stringify({ theme, font, capitalised }));
  }, [theme, font, capitalised, ready]);
  return (
    <Ctx.Provider value={{ theme, font, capitalised, setTheme, setFont, setCapitalised }}>{children}</Ctx.Provider>
  );
}
export function useSettings() {
  const c = useContext(Ctx);
  if (!c) throw new Error("SettingsProvider Missing");
  return c;
}
export const fontClass: Record<FontChoice, string> = {
  pixel: "font-pixel",
  modern: "font-display",
  classic: "font-serif-display",
};
