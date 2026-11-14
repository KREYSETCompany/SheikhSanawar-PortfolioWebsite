import { describe, expect, it } from "vitest";
import { DEFAULT_PREFS, effectsFor, sanitizePrefs } from "@/lib/prefs";

describe("Website Settings", () => {
  it("starts in light theme with 3D visuals, 4K quality, and fade slideshow", () => {
    expect(DEFAULT_PREFS.theme).toBe("light");
    expect(DEFAULT_PREFS.visuals).toBe("3d");
    expect(DEFAULT_PREFS.quality).toBe("4k");
    expect(DEFAULT_PREFS.motion).toBe("fade");
  });
  it("keeps text size between 80% and 130%", () => {
    expect(sanitizePrefs({ textSize: 40 }).textSize).toBe(80);
    expect(sanitizePrefs({ textSize: 500 }).textSize).toBe(130);
    expect(sanitizePrefs({ textSize: 90 }).textSize).toBe(90);
  });
  it("falls back to the default font for unknown saved fonts", () => {
    expect(sanitizePrefs({ font: "modern" }).font).toBe("default");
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
    expect(sanitizePrefs({ theme: "blue" }).theme).toBe("light");
  });
  it("only allows English as the language for now", () => {
    expect(sanitizePrefs({ language: "hi" }).language).toBe("en");
  });
});
