import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPublicContentEngagementStats, recordPublicContentEngagement } from "@/lib/engagement.functions";

export function ContentEngagement({ type, id }: { type: "post" | "question" | "answer"; id: string }) {
  const record = useServerFn(recordPublicContentEngagement);
  const cache = useQueryClient();
  const loadStats = useServerFn(getPublicContentEngagementStats);
  const { data } = useQuery({
    queryKey: ["content-engagement-stats", type, id],
    queryFn: () => loadStats({ data: { type, id } }),
    staleTime: 30000,
  });

  useEffect(() => {
    let visitorId = sessionStorage.getItem("sheikh-content-visitor");
    if (!visitorId) {
      visitorId = crypto.randomUUID();
      sessionStorage.setItem("sheikh-content-visitor", visitorId);
    }
    let activeSince = document.visibilityState === "visible" ? Date.now() : 0;
    let seconds = 0;
    let finished = false;
    const send = (event: "view" | "dwell", dwellSeconds = 0) => {
      void record({ data: { type, id, event, seconds: dwellSeconds, visitorId } }).then(() => cache.invalidateQueries({ queryKey: ["content-engagement-stats", type, id] })).catch(() => {});
    };
    send("view");
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (activeSince) seconds += Math.floor((Date.now() - activeSince) / 1000);
        activeSince = 0;
      } else if (!activeSince) activeSince = Date.now();
    };
    const flush = () => {
      if (finished) return;
      finished = true;
      if (activeSince && document.visibilityState === "visible") seconds += Math.floor((Date.now() - activeSince) / 1000);
      if (seconds > 0) send("dwell", Math.min(seconds, 3600));
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [id, type, record, cache]);

  return <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">
    {(data?.views ?? 0).toLocaleString()} Views · {Math.round((data?.dwellSeconds ?? 0) / 60).toLocaleString()} Min Total Time Spent
  </p>;
}
