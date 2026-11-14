export const FONT_IDS = ["default", "seasons", "comic", "pixel", "signature", "roboto", "verdana"] as const;
export type FontChoice = (typeof FONT_IDS)[number];
export const FONT_LABELS: Record<FontChoice, string> = {
  default: "Default", seasons: "The Seasons", comic: "Comic Sans", pixel: "Pixel",
  signature: "Signature", roboto: "Roboto", verdana: "Verdana",
};
export const QUALITY = [
  { id: "4k", label: "4K" },
  { id: "hd", label: "HD" },
  { id: "saver", label: "Battery Saver" },
] as const;
export const MOTION = [
  { id: "fade", label: "Fade In & Out" },
  { id: "slide", label: "Slide" },
  { id: "none", label: "None" },
] as const;
export type Quality = (typeof QUALITY)[number]["id"];
export type Motion = (typeof MOTION)[number]["id"];

export type Prefs = {
  theme: "light" | "dark";
  visuals: "2d" | "3d";
  quality: Quality;
  motion: Motion;
  font: FontChoice;
  language: "en";
  textSize: number;
  reduceMotion: boolean;
  highContrast: boolean;
  customCursor: boolean;
  optionalCookies: boolean;
  capitalised: boolean;
};

export const TEXT_MIN = 80;
export const TEXT_MAX = 130;

export const DEFAULT_PREFS: Prefs = {
  theme: "light", visuals: "3d", quality: "4k", motion: "fade", font: "default", language: "en",
  textSize: 100, reduceMotion: false, highContrast: false, customCursor: true, optionalCookies: false, capitalised: false,
};

/** Cleans Saved Preferences So Old Or Broken Values Fall Back To Defaults. */
export function sanitizePrefs(raw: unknown): Prefs {
  const s = (raw && typeof raw === "object" ? raw : {}) as Partial<Record<keyof Prefs, unknown>>;
  const d = DEFAULT_PREFS;
  const pick = <T extends string>(v: unknown, list: readonly T[], f: T): T => (list.includes(v as T) ? (v as T) : f);
  const bool = (v: unknown, f: boolean) => (typeof v === "boolean" ? v : f);
  const size = typeof s.textSize === "number" && Number.isFinite(s.textSize)
    ? Math.min(TEXT_MAX, Math.max(TEXT_MIN, Math.round(s.textSize))) : d.textSize;
  return {
    theme: pick(s.theme, ["light", "dark"] as const, d.theme),
    visuals: pick(s.visuals, ["2d", "3d"] as const, d.visuals),
    quality: pick(s.quality, QUALITY.map((q) => q.id), d.quality),
    motion: pick(s.motion, MOTION.map((m) => m.id), d.motion),
    font: pick(s.font, FONT_IDS, d.font),
    language: "en",
    textSize: size,
    reduceMotion: bool(s.reduceMotion, d.reduceMotion),
    highContrast: bool(s.highContrast, d.highContrast),
    customCursor: bool(s.customCursor, d.customCursor),
    optionalCookies: bool(s.optionalCookies, d.optionalCookies),
    capitalised: bool(s.capitalised, d.capitalised),
  };
}
