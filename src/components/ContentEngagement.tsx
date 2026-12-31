import { useEffect, useRef } from "react";
import { useServerFn } from "@tanstack/react-start";
import { recordPublicContentEngagement } from "@/lib/engagement.functions";

function getSessionId() {
  const key = "ss-engagement-session";
  try {
    const existing = sessionStorage.getItem(key);
    if (existing) return existing;
    const id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export function ContentEngagement({ type, id }: { type: "post" | "question" | "answer"; id: string }) {
  const record = useServerFn(recordPublicContentEngagement);
  const markerRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const sessionId = getSessionId();
    let inViewport = false;
    let pageVisible = document.visibilityState === "visible";
    let activeSince: number | null = null;
    let pendingSeconds = 0;
    let sending = false;

    const sendDwell = async () => {
      if (sending || pendingSeconds <= 0) return;
      sending = true;
      try {
        while (pendingSeconds > 0) {
          const seconds = Math.min(30, pendingSeconds);
          pendingSeconds -= seconds;
          try {
            await record({ data: { type, id, sessionId, event: "dwell", seconds } });
          } catch {
            pendingSeconds = Math.min(60, pendingSeconds + seconds);
            break;
          }
        }
      } finally {
        sending = false;
      }
    };

    const accrue = () => {
      if (activeSince !== null) {
        pendingSeconds += Math.max(0, Math.floor((Date.now() - activeSince) / 1000));
        activeSince = Date.now();
      }
    };
    const syncActiveState = () => {
      const shouldTrack = inViewport && pageVisible;
      if (shouldTrack && activeSince === null) activeSince = Date.now();
      else if (!shouldTrack && activeSince !== null) {
        accrue();
        activeSince = null;
        void sendDwell();
      }
    };

    void record({ data: { type, id, sessionId, event: "view", seconds: 0 } }).catch(() => {});
    const target = markerRef.current?.parentElement || markerRef.current;
    const observer = new IntersectionObserver(entries => {
      inViewport = !!entries[0]?.isIntersecting;
      syncActiveState();
    }, { threshold: 0.1 });
    if (target) observer.observe(target);

    const interval = window.setInterval(() => {
      accrue();
      if (pendingSeconds >= 15) void sendDwell();
    }, 15000);
    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible";
      syncActiveState();
    };
    const onPageHide = () => {
      accrue();
      activeSince = null;
      inViewport = false;
      void sendDwell();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      accrue();
      activeSince = null;
      observer.disconnect();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      void sendDwell();
    };
  }, [id, type, record]);
  return <span ref={markerRef} aria-hidden="true" className="pointer-events-none absolute h-px w-px opacity-0" />;
}
