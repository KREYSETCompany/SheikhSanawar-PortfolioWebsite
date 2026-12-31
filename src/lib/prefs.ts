export const FONT_IDS = ["default", "seasons", "comic", "pixel", "signature", "roboto", "verdana"] as const;
export type FontChoice = (typeof FONT_IDS)[number];
export const FONT_LABELS: Record<FontChoice, string> = {
  default: "Default", seasons: "The Seasons", comic: "Comic Sans", pixel: "Pixel",
  signature: "Signature", roboto: "Roboto", verdana: "Verdana",
};
export const QUALITY = [
  { id: "142p", label: "142P" }, { id: "244p", label: "244P" }, { id: "360p", label: "360P" }, { id: "480p", label: "480P" },
  { id: "720p", label: "720P" }, { id: "1080p", label: "1080P" }, { id: "2k", label: "2K" }, { id: "4k", label: "4K" },
] as const;
/** Effects Level For Each Quality: Saver Removes Shadows And Motion, Reduced Removes Blur, Full Shows Everything. */
export function effectsFor(q: Quality): "saver" | "reduced" | "full" {
  if (q === "142p" || q === "244p" || q === "360p") return "saver";
  if (q === "480p" || q === "720p" || q === "1080p") return "reduced";
  return "full";
}
export const LANGUAGES = [
  { id: "en", label: "English" }, { id: "hi", label: "हिन्दी" }, { id: "ur", label: "اردو" }, { id: "te", label: "తెలుగు" },
  { id: "ta", label: "தமிழ்" }, { id: "kn", label: "ಕನ್ನಡ" }, { id: "ml", label: "മലയാളം" }, { id: "mr", label: "मराठी" },
  { id: "gu", label: "ગુજરાતી" }, { id: "pa", label: "ਪੰਜਾਬੀ" }, { id: "bn", label: "বাংলা" }, { id: "ru", label: "Русский" },
  { id: "ja", label: "日本語" }, { id: "es", label: "Español" }, { id: "ar", label: "العربية" }, { id: "pt", label: "Português" },
  { id: "de", label: "Deutsch" }, { id: "fr", label: "Français" }, { id: "ko", label: "한국어" },
] as const;
export const MOTION = [
  { id: "fade", label: "Fade In & Out" },
  { id: "slide", label: "Slide" },
  { id: "none", label: "None" },
] as const;
export type Quality = (typeof QUALITY)[number]["id"];
export type Motion = (typeof MOTION)[number]["id"];
export type DeviceType = "pc" | "laptop" | "tablet" | "tv" | "mobile";

export type Prefs = {
  theme: "light" | "dark" | "system";
  visuals: "2d" | "3d";
  quality: Quality;
  motion: Motion;
  deviceType: DeviceType;
  font: FontChoice;
  language: "en";
  textSize: number;
  reduceMotion: boolean;
  highContrast: boolean;
  customCursor: boolean;
  optionalCookies: boolean;
  capitalised: boolean;
  soundEffects: boolean;
  soundProfile: "rain" | "waterfall" | "echo" | "soft-pop";
  seasonalEffects: boolean;
  nav: "sidebar" | "header";
  customPaletteEnabled: boolean;
  customBackground: string;
  customAccent: string;
  customText: string;
};

export const TEXT_MIN = 64;
export const TEXT_MAX = 130;

export const DEFAULT_PREFS: Prefs = {
  theme: "dark", visuals: "3d", quality: "4k", motion: "fade", deviceType: "pc", font: "verdana", language: "en",
  textSize: 80, reduceMotion: false, highContrast: false, customCursor: true, optionalCookies: false, capitalised: false, soundEffects: false, soundProfile: "rain", seasonalEffects: true, nav: "sidebar",
  customPaletteEnabled: false, customBackground: "#111111", customAccent: "#ffffff", customText: "#ffffff",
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
    theme: pick(s.theme, ["light", "dark", "system"] as const, d.theme),
    visuals: pick(s.visuals, ["2d", "3d"] as const, d.visuals),
    quality: s.quality === "hd" ? "1080p" : s.quality === "saver" ? "360p" : pick(s.quality, QUALITY.map((q) => q.id), d.quality),
    motion: pick(s.motion, MOTION.map((m) => m.id), d.motion),
    deviceType: pick(s.deviceType, ["pc", "laptop", "tablet", "tv", "mobile"] as const, d.deviceType),
    font: pick(s.font, FONT_IDS, d.font),
    language: "en",
    textSize: size,
    reduceMotion: bool(s.reduceMotion, d.reduceMotion),
    highContrast: bool(s.highContrast, d.highContrast),
    customCursor: bool(s.customCursor, d.customCursor),
    optionalCookies: bool(s.optionalCookies, d.optionalCookies),
    capitalised: bool(s.capitalised, d.capitalised),
    soundEffects: bool(s.soundEffects, d.soundEffects),
    soundProfile: pick(s.soundProfile, ["rain", "waterfall", "echo", "soft-pop"] as const, d.soundProfile),
    seasonalEffects: bool(s.seasonalEffects, d.seasonalEffects),
    nav: pick(s.nav, ["sidebar", "header"] as const, d.nav),
    customPaletteEnabled: bool(s.customPaletteEnabled, d.customPaletteEnabled),
    customBackground: typeof s.customBackground === "string" && /^#[0-9a-fA-F]{6}$/.test(s.customBackground) ? s.customBackground : d.customBackground,
    customAccent: typeof s.customAccent === "string" && /^#[0-9a-fA-F]{6}$/.test(s.customAccent) ? s.customAccent : d.customAccent,
    customText: typeof s.customText === "string" && /^#[0-9a-fA-F]{6}$/.test(s.customText) ? s.customText : d.customText,
  };
}
