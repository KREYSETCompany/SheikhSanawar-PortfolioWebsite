import { createFileRoute } from "@tanstack/react-router";
import { Newspaper } from "lucide-react";
import { Page } from "@/components/PageIntro";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Blog — Sheikh Sanawar" },
      { name: "description", content: "Posts And Updates From Sheikh Sanawar Also Known As GamerOwlen." },
      { property: "og:title", content: "Blog — Sheikh Sanawar" },
      { property: "og:description", content: "Posts And Updates From Sheikh Sanawar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <Page title="Blog">
      <div className="card-line mt-10 rounded-[1.6rem] px-7 py-10 text-center">
        <Newspaper className="mx-auto h-8 w-8" />
        <p className="mt-4 text-2xl">No Posts Yet</p>
        <p className="mt-2 text-base text-muted-foreground">New Posts And Updates Will Appear Here Once They Are Published.</p>
      </div>
    </Page>
  ),
});
