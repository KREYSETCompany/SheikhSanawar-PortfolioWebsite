export type FestivalId =
  "new-year" | "pongal" | "holi" | "eid" | "diwali" | "independence-day" | "christmas";

export type FestivalSeason = {
  id: FestivalId;
  name: string;
};

const hinduFestivalDates: Record<number, { holi: string; diwali: string }> = {
  2026: { holi: "2026-03-04", diwali: "2026-11-08" },
  2027: { holi: "2027-03-22", diwali: "2027-10-29" },
  2028: { holi: "2028-03-11", diwali: "2028-11-17" },
  2029: { holi: "2029-03-01", diwali: "2029-11-05" },
  2030: { holi: "2030-03-20", diwali: "2030-10-26" },
  2031: { holi: "2031-03-09", diwali: "2031-11-14" },
  2032: { holi: "2032-03-27", diwali: "2032-11-02" },
  2033: { holi: "2033-03-16", diwali: "2033-10-22" },
  2034: { holi: "2034-03-05", diwali: "2034-11-10" },
  2035: { holi: "2035-03-24", diwali: "2035-10-30" },
};

const eidFormatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const eidDatesByYear = new Map<number, string[]>();

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDateKey(key: string, offset: number) {
  const date = new Date(`${key}T00:00:00Z`);
  const shifted = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + offset),
  );
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}-${String(shifted.getUTCDate()).padStart(2, "0")}`;
}

function getEidDates(year: number) {
  const cached = eidDatesByYear.get(year);
  if (cached) return cached;
  const dates: string[] = [];
  const start = Date.UTC(year, 0, 1);
  const end = Date.UTC(year + 1, 0, 1);
  for (let timestamp = start; timestamp < end; timestamp += 86_400_000) {
    const parts = eidFormatter.formatToParts(new Date(timestamp));
    const day = Number(parts.find((part) => part.type === "day")?.value);
    const month = parts.find((part) => part.type === "month")?.value;
    if ((day === 1 && month === "Shawwal") || (day === 10 && month === "Dhuʻl-Hijjah")) {
      const eidDate = new Date(timestamp);
      dates.push(
        `${eidDate.getUTCFullYear()}-${String(eidDate.getUTCMonth() + 1).padStart(2, "0")}-${String(eidDate.getUTCDate()).padStart(2, "0")}`,
      );
    }
  }
  eidDatesByYear.set(year, dates);
  return dates;
}

function isEidWindow(date: Date) {
  const current = localDateKey(date);
  const year = date.getFullYear();
  return [year - 1, year, year + 1].some((scanYear) =>
    getEidDates(scanYear).some((eidDate) =>
      [shiftDateKey(eidDate, -1), eidDate, shiftDateKey(eidDate, 1)].includes(current),
    ),
  );
}

export function getFestivalSeason(date: Date): FestivalSeason | null {
  const key = localDateKey(date);
  const month = date.getMonth();
  const day = date.getDate();
  const festivalDates = hinduFestivalDates[date.getFullYear()];

  if ((month === 11 && day >= 30) || (month === 0 && day <= 2)) {
    return { id: "new-year", name: "New Year" };
  }
  if (month === 11 && day >= 20 && day <= 26) {
    return { id: "christmas", name: "Christmas" };
  }
  if (
    festivalDates &&
    [
      shiftDateKey(festivalDates.diwali, -1),
      festivalDates.diwali,
      shiftDateKey(festivalDates.diwali, 1),
    ].includes(key)
  ) {
    return { id: "diwali", name: "Diwali" };
  }
  if (festivalDates && [festivalDates.holi, shiftDateKey(festivalDates.holi, 1)].includes(key)) {
    return { id: "holi", name: "Holi" };
  }
  if (isEidWindow(date)) return { id: "eid", name: "Eid" };
  if (month === 0 && day >= 13 && day <= 16) return { id: "pongal", name: "Pongal And Sankranti" };
  if (month === 7 && day === 15) return { id: "independence-day", name: "Indian Independence Day" };
  return null;
}
