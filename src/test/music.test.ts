import { describe, expect, it } from "vitest";
import { checkAudioFile } from "@/lib/music-library";

describe("Local Music Uploads", () => {
  it("accepts MP3, WAV, and OGG files", () => {
    expect(checkAudioFile({ name: "song.mp3", type: "audio/mpeg", size: 1000 })).toBeNull();
    expect(checkAudioFile({ name: "song.wav", type: "audio/wav", size: 1000 })).toBeNull();
    expect(checkAudioFile({ name: "song.ogg", type: "audio/ogg", size: 1000 })).toBeNull();
  });
  it("rejects other file types", () => {
    expect(checkAudioFile({ name: "photo.png", type: "image/png", size: 1000 })).toMatch(/Only MP3/);
  });
  it("rejects files over 20 MB", () => {
    expect(checkAudioFile({ name: "big.mp3", type: "audio/mpeg", size: 21 * 1024 * 1024 })).toMatch(/20 MB/);
  });
});
