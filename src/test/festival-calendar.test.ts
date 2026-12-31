import { describe, expect, it } from "vitest";
import { getFestivalSeason } from "@/lib/festival-calendar";

function localDate(value: string) {
  const [year = 0, month = 1, day = 1] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

describe("Automatic Festival Calendar", () => {
  it("adds a winter season and New Year decorations during their date ranges", () => {
    expect(getFestivalSeason(localDate("2026-12-24"))?.id).toBe("christmas");
    expect(getFestivalSeason(localDate("2027-01-01"))?.id).toBe("new-year");
    expect(getFestivalSeason(localDate("2027-01-13"))?.id).toBe("pongal");
  });

  it("schedules Indian lunar festivals using their published dates", () => {
    expect(getFestivalSeason(localDate("2026-03-04"))?.id).toBe("holi");
    expect(getFestivalSeason(localDate("2026-11-08"))?.id).toBe("diwali");
    expect(getFestivalSeason(localDate("2026-11-07"))?.id).toBe("diwali");
  });

  it("recognizes Eid dates from the Umm al-Qura calendar with a one-day observance buffer", () => {
    expect(getFestivalSeason(localDate("2026-03-20"))?.id).toBe("eid");
    expect(getFestivalSeason(localDate("2026-05-27"))?.id).toBe("eid");
  });

  it("returns no festival outside the scheduled seasons", () => {
    expect(getFestivalSeason(localDate("2026-06-10"))).toBeNull();
  });
});
