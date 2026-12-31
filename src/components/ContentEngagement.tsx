import { useEffect } from "react";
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
  useEffect(() => {
    const sessionId = getSessionId();
    let activeSince: number | null = document.visibilityState === "visible" ? Date.now() : null;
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

    void record({ data: { type, id, sessionId, event: "view", seconds: 0 } }).catch(() => {});
    const accrue = () => {
      if (activeSince !== null) {
        pendingSeconds += Math.max(0, Math.floor((Date.now() - activeSince) / 1000));
        activeSince = Date.now();
      }
    };
    const interval = window.setInterval(() => {
      accrue();
      if (pendingSeconds >= 15) void sendDwell();
    }, 15000);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        accrue();
        activeSince = null;
        void sendDwell();
      } else {
        activeSince = Date.now();
      }
    };
    const onPageHide = () => {
      accrue();
      activeSince = null;
      void sendDwell();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      accrue();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      void sendDwell();
    };
  }, [id, type, record]);
  return null;
}
