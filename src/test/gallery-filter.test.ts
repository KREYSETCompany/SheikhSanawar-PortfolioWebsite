import { describe, expect, it } from "vitest";
import { filterGallery } from "@/lib/gallery-filter";

const base = { caption: null, created_at: "2026-11-14T00:00:00Z" };
const items = [
  { ...base, title: "Signature Look", category: "Signature", tags: ["chain", "portrait"], sort_order: 1 },
  { ...base, title: "Red Jacket", category: "Portraits", tags: ["red"], sort_order: 2 },
  { ...base, title: "Childhood In Red", category: "Childhood", tags: ["childhood", "red"], sort_order: 3, created_at: "2026-11-15T00:00:00Z" },
];

describe("Gallery Search, Filter And Sort", () => {
  it("finds photos by tag", () => {
    expect(filterGallery(items, { q: "Chain" }).map((i) => i.title)).toEqual(["Signature Look"]);
  });
  it("limits results to the chosen category", () => {
    expect(filterGallery(items, { q: "red", cat: "Childhood" }).map((i) => i.title)).toEqual(["Childhood In Red"]);
  });
  it("shows the newest upload first and keeps curated order for ties", () => {
    expect(filterGallery(items, { sort: "newest" }).map((i) => i.sort_order)).toEqual([3, 1, 2]);
  });
  it("sorts A to Z by title", () => {
    expect(filterGallery(items, { sort: "az" }).map((i) => i.title)).toEqual(["Childhood In Red", "Red Jacket", "Signature Look"]);
  });
});
