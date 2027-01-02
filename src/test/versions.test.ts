import { describe, expect, it } from "vitest";
import { nextVersionId } from "@/lib/versions";

describe("unbounded version sequence", () => {
  it("increments minor versions without single-digit limits", () => {
    expect(nextVersionId("2.3")).toBe("2.4");
    expect(nextVersionId("2.9")).toBe("2.10");
    expect(nextVersionId("8.6")).toBe("8.7");
    expect(nextVersionId("12.99")).toBe("12.100");
    expect(nextVersionId("2.999999999999999999999999999")).toBe("2.1000000000000000000000000000");
  });

  it("rejects malformed version strings", () => {
    expect(() => nextVersionId("2")).toThrow();
    expect(() => nextVersionId("2.x")).toThrow();
    expect(() => nextVersionId("2.3.4")).toThrow();
  });
});
