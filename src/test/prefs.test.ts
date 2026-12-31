import { describe, expect, it } from "vitest";
import { DEFAULT_PREFS, effectsFor, sanitizePrefs } from "@/lib/prefs";

describe("Website Settings", () => {
  it("starts in dark theme with 3D visuals, 4K quality, and fade slideshow", () => {
    expect(DEFAULT_PREFS.theme).toBe("dark");
    expect(DEFAULT_PREFS.visuals).toBe("3d");
    expect(DEFAULT_PREFS.quality).toBe("4k");
    expect(DEFAULT_PREFS.motion).toBe("fade");
    expect(DEFAULT_PREFS.deviceType).toBe("pc");
    expect(sanitizePrefs({ deviceType: "tv" }).deviceType).toBe("tv");
    expect(sanitizePrefs({ deviceType: "unknown" }).deviceType).toBe("pc");
  });
  it("starts with Verdana and 80% text size", () => {
    expect(DEFAULT_PREFS.font).toBe("verdana");
    expect(DEFAULT_PREFS.textSize).toBe(80);
    expect(DEFAULT_PREFS.capitalised).toBe(false);
    expect(DEFAULT_PREFS.seasonalEffects).toBe(true);
  });
  it("keeps text size between 64% and 130%", () => {
    expect(sanitizePrefs({ textSize: 40 }).textSize).toBe(64);
    expect(sanitizePrefs({ textSize: 64 }).textSize).toBe(64);
    expect(sanitizePrefs({ textSize: 500 }).textSize).toBe(130);
    expect(sanitizePrefs({ textSize: 90 }).textSize).toBe(90);
  });
  it("falls back to the default font for unknown saved fonts", () => {
    expect(sanitizePrefs({ font: "modern" }).font).toBe("verdana");
    expect(sanitizePrefs({ font: "pixel" }).font).toBe("pixel");
  });
  it("offers 142P to 4K quality and upgrades old saved choices", () => {
    expect(sanitizePrefs({ quality: "142p" }).quality).toBe("142p");
    expect(sanitizePrefs({ quality: "hd" }).quality).toBe("1080p");
    expect(sanitizePrefs({ quality: "saver" }).quality).toBe("360p");
    expect(effectsFor("142p")).toBe("saver");
    expect(effectsFor("720p")).toBe("reduced");
    expect(effectsFor("4k")).toBe("full");
  });
  it("supports light, dark, and system theme", () => {
    expect(sanitizePrefs({ theme: "system" }).theme).toBe("system");
    expect(sanitizePrefs({ theme: "blue" }).theme).toBe("dark");
  });
  it("only allows English as the language for now", () => {
    expect(sanitizePrefs({ language: "hi" }).language).toBe("en");
  });
  it("allows seasonal effects to be disabled and defaults them on", () => {
    expect(sanitizePrefs({ seasonalEffects: false }).seasonalEffects).toBe(false);
    expect(sanitizePrefs({}).seasonalEffects).toBe(true);
  });
  it("uses natural writing case unless the saved triple-click preference is enabled", () => {
    expect(sanitizePrefs({ capitalised: false }).capitalised).toBe(false);
    expect(sanitizePrefs({ capitalised: true }).capitalised).toBe(true);
  });
});
