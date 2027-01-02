export type DailyPoint = { date: string; views: number; seconds: number; likes: number; comments: number };
export type DailyEvent = { created_at: string; views?: number; seconds?: number; likes?: number; comments?: number };

const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' });

// Adds Events Into One Row Per Day, Using Indian Time.
export function groupByDay(events: DailyEvent[]): DailyPoint[] {
  const days = new Map<string, DailyPoint>();
  for (const e of events) {
    const date = day.format(new Date(e.created_at));
    const point = days.get(date) ?? { date, views: 0, seconds: 0, likes: 0, comments: 0 };
    point.views += e.views ?? 0;
    point.seconds += e.seconds ?? 0;
    point.likes += e.likes ?? 0;
    point.comments += e.comments ?? 0;
    days.set(date, point);
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}
