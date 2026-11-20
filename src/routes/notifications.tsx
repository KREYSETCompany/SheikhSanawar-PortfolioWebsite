import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { Bell, Heart, MessageCircle, UserPlus } from "lucide-react";
import { Page } from "@/components/PageIntro";
import { ProfileIdentity } from "@/components/ProfileIdentity";
import { useAccount } from "@/lib/account";
import { getNotifications, markNotificationsRead } from "@/lib/community.functions";
import { fullDate } from "@/lib/dates";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Sheikh Sanawar" },
      { name: "description", content: "Your Follows, Likes And Comments On The Sheikh Sanawar Portfolio Website." },
      { property: "og:title", content: "Notifications — Sheikh Sanawar" },
      { property: "og:description", content: "Your Follows, Likes And Comments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Notifications,
});

const text = { like: "Liked Your Post", comment: "Commented On Your Post", follow: "Started Following You" };
const icons = { like: Heart, comment: MessageCircle, follow: UserPlus };

function Notifications() {
  const { user, ready } = useAccount();
  const load = useServerFn(getNotifications);
  const mark = useServerFn(markNotificationsRead);
  const q = useQuery({ queryKey: ["notifications", user?.id], queryFn: () => load(), enabled: !!user });
  useEffect(() => { if (q.data?.some((n) => !n.read)) void mark(); }, [q.data, mark]);

  return (
    <Page title="Notifications">
      {!ready ? null : !user ? (
        <div className="card-line mt-10 rounded-[1.6rem] px-7 py-10 text-center">
          <Bell className="mx-auto h-8 w-8" />
          <p className="mt-4 text-lg">Sign In To See Who Followed You, Liked Or Commented On Your Posts.</p>
          <Link to="/auth" className="btn-solid mt-6 inline-flex rounded-2xl px-6 py-3">Sign In</Link>
        </div>
      ) : q.isLoading ? <p className="mt-10 text-lg">Loading...</p>
        : q.error ? <p role="alert" className="mt-10 text-lg text-destructive">Notifications Could Not Be Loaded.</p>
        : !q.data?.length ? (
          <div className="card-line mt-10 rounded-[1.6rem] px-7 py-10 text-center">
            <Bell className="mx-auto h-8 w-8" /><p className="mt-4 text-lg">No Notifications Yet.</p>
          </div>
        ) : (
          <ul className="mt-10 space-y-4">
            {q.data.map((n) => {
              const I = icons[n.kind];
              return (
                <li key={n.id} className={`card-line rounded-2xl px-5 py-4 ${n.read ? "" : "bg-muted"}`}>
                  <ProfileIdentity profile={n.actor} />
                  <p className="mt-3 flex items-center gap-2 text-base"><I className="h-4 w-4 shrink-0" /> {text[n.kind]}
                    {n.post_slug && <> · <Link to="/blog/$slug" params={{ slug: n.post_slug }} className="underline">{n.post_title}</Link></>}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{fullDate(n.created_at)}</p>
                </li>
              );
            })}
          </ul>
        )}
    </Page>
  );
}
