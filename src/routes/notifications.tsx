import { createFileRoute } from "@tanstack/react-router";
import { BellOff } from "lucide-react";
import { Page } from "@/components/PageIntro";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Sheikh Sanawar" },
      { name: "description", content: "Website Notifications For The Sheikh Sanawar Portfolio Website." },
      { property: "og:title", content: "Notifications — Sheikh Sanawar" },
      { property: "og:description", content: "Website Notifications." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <Page title="Notifications">
      <div className="card-line mt-10 rounded-[1.6rem] px-7 py-10 text-center">
        <BellOff className="mx-auto h-8 w-8" />
        <p className="mt-4 text-2xl">No Notifications Yet</p>
        <p className="mt-2 text-base text-muted-foreground">Website Announcements Will Appear Here When There Are Any. Account Notifications Live In The KREYSET Account Hub.</p>
      </div>
    </Page>
  ),
});
