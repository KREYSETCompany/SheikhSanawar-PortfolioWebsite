import { createFileRoute } from "@tanstack/react-router";
import { Instagram, Users, Youtube } from "lucide-react";
import { Page } from "@/components/PageIntro";
import { PinnedProfiles } from "@/components/PinnedProfiles";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community — Sheikh Sanawar" },
      { name: "description", content: "Find Other People On Community Page. Send A Friend Request, Text, Calls, And Gift Them. Start Your Friendship Now." },
      { property: "og:title", content: "Community — Sheikh Sanawar" },
      { property: "og:description", content: "Find Other People On Community Page. Send A Friend Request, Text, Calls, And Gift Them. Start Your Friendship Now." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <Page title="Community">
      <div className="mt-10"><PinnedProfiles /></div>
      <div className="card-line mt-8 rounded-[1.6rem] px-7 py-10 text-center">
        <Users className="mx-auto h-8 w-8" />
        <p className="mt-4 text-2xl">Join The Community</p>
        <p className="mt-2 text-base text-muted-foreground">Create An Account To Post On The Blog, Follow Others, Like And Comment. You Can Also Join In On Instagram And YouTube.</p>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <a href="https://www.instagram.com/sheikhsanawar60" target="_blank" rel="noreferrer" className="btn-3d flex items-center gap-3 rounded-2xl px-5 py-4 text-lg"><Instagram className="h-6 w-6" /> Instagram</a>
        <a href="https://www.youtube.com/@GamerOwlen" target="_blank" rel="noreferrer" className="btn-3d flex items-center gap-3 rounded-2xl px-5 py-4 text-lg"><Youtube className="h-6 w-6" /> YouTube</a>
      </div>
    </Page>
  ),
});
