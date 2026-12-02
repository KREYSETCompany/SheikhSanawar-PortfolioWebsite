import { createFileRoute } from "@tanstack/react-router";
import { Users } from "lucide-react";
import { Page } from "@/components/PageIntro";
import { PinnedProfiles } from "@/components/PinnedProfiles";
import { CommunityMembers } from "@/components/CommunityMembers";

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
        <p className="mt-2 text-base text-muted-foreground">Create An Account To Post On The Blog, Follow Others, Like And Comment.</p>
      </div>
      <h2 className="mt-12 font-serif text-4xl font-bold tracking-tight">Members</h2>
      <div className="mt-6"><CommunityMembers /></div>
    </Page>
  ),
});
