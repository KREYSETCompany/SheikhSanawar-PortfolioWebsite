import { useEffect, useState } from "react";

export function ScreenTime() {
  const [over, setOver] = useState(false);
  useEffect(() => {
    const id = setInterval(() => {
      try {
        const limit = Number(localStorage.getItem("ss-screen-limit")) || 0;
        const day = new Date().toDateString();
        const saved = JSON.parse(localStorage.getItem("ss-screen-used") ?? "{}") as { day?: string; seconds?: number };
        const seconds = (saved.day === day ? saved.seconds ?? 0 : 0) + (document.visibilityState === "visible" ? 5 : 0);
        localStorage.setItem("ss-screen-used", JSON.stringify({ day, seconds }));
        setOver(limit > 0 && seconds >= limit * 60);
      } catch { /* storage blocked */ }
    }, 5000);
    return () => clearInterval(id);
  }, []);
  if (!over) return null;
  return (
    <div role="alertdialog" aria-label="Screen Time Limit" className="fixed inset-0 z-[100] grid place-items-center bg-background p-6 text-center">
      <div>
        <p className="text-2xl font-semibold">Time For A Break</p>
        <p className="mt-2">You Reached Today’s Screen Time Limit.</p>
        <button className="btn-solid mt-5 rounded-full px-6 py-3" onClick={() => { localStorage.setItem("ss-screen-used", JSON.stringify({ day: new Date().toDateString(), seconds: Math.max(0, (Number(localStorage.getItem("ss-screen-limit")) - 10) * 60) })); setOver(false); }}>Add 10 Minutes</button>
      </div>
    </div>
  );
}
