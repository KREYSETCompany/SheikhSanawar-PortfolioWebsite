import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPublicContentEngagementStats, recordPublicContentEngagement } from "@/lib/engagement.functions";

export function ContentEngagement({ type, id }: { type: "post" | "question" | "answer"; id: string }) {
  const targetRef = useRef<HTMLParagraphElement>(null);
  const [hasViewed, setHasViewed] = useState(false);
  const record = useServerFn(recordPublicContentEngagement);
  const cache = useQueryClient();
  const loadStats = useServerFn(getPublicContentEngagementStats);
  const { data } = useQuery({
    queryKey: ["content-engagement-stats", type, id],
    queryFn: () => loadStats({ data: { type, id } }),
    staleTime: 30000,
    enabled: hasViewed,
  });

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    let visitorId = sessionStorage.getItem("sheikh-content-visitor");
    if (!visitorId) {
      visitorId = crypto.randomUUID();
      sessionStorage.setItem("sheikh-content-visitor", visitorId);
    }

    let intersecting = false;
    let activeSince = 0;
    let seconds = 0;
    let hasRecordedView = false;
    let finished = false;

    const send = (event: "view" | "dwell", dwellSeconds = 0) => {
      void record({ data: { type, id, event, seconds: dwellSeconds, visitorId } })
        .then(() => cache.invalidateQueries({ queryKey: ["content-engagement-stats", type, id] }))
        .catch(() => {});
    };
    const pause = () => {
      if (!activeSince) return;
      seconds += Math.floor((Date.now() - activeSince) / 1000);
      activeSince = 0;
    };
    const resume = () => {
      if (intersecting && document.visibilityState === "visible" && !activeSince) activeSince = Date.now();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") pause();
      else resume();
    };
    const flush = () => {
      if (finished) return;
      finished = true;
      pause();
      if (seconds > 0) send("dwell", Math.min(seconds, 3600));
    };

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      intersecting = entry.isIntersecting && entry.intersectionRatio >= 0.01;
      if (intersecting && !hasRecordedView) {
        hasRecordedView = true;
        setHasViewed(true);
        send("view");
      }
      if (intersecting) resume();
      else pause();
    }, { threshold: [0, 0.01] });

    observer.observe(target.parentElement || target);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [id, type, record, cache]);

  const seconds = data?.dwellSeconds ?? 0;
  const timeLabel = seconds < 60 ? `${seconds}s Total Time Spent` : `${Math.round(seconds / 60)} Min Total Time Spent`;
  return <p ref={targetRef} className="mt-2 text-xs text-muted-foreground" aria-live="polite">
    {(data?.views ?? 0).toLocaleString()} Views · {timeLabel}
  </p>;
}
