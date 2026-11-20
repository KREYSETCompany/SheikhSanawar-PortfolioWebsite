import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Page } from "@/components/PageIntro";
export const Route = createFileRoute("/legal/privacy")({
  head: () => ({ meta: [
    { title: "Privacy Policies — Sheikh Sanawar" }, { name: "description", content: "Privacy Policies For The Sheikh Sanawar Portfolio Website." },
    { property: "og:title", content: "Privacy Policies — Sheikh Sanawar" }, { property: "og:description", content: "Privacy Policies For This Website." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: () => (
    <Page title="Privacy Policies">
      <Link to="/legal" className="mt-4 inline-flex items-center gap-2 hover:underline"><ArrowLeft className="h-4 w-4" /> Legal</Link>
      <div className="mt-8 space-y-6 text-lg leading-relaxed">
        <p>Website Settings, Chats With Ventraze - AI!, And Music Added On This Device Are Saved Only In Your Browser.</p>
        <p>If You Create An Account, Your Name, Username, Profile Photo, Posts, Likes, Comments, Follows, And Saved Audios Are Stored So The Website Can Show Them.</p>
        <p>Messages Sent From Stay Connected Are Stored So They Can Be Read And Answered.</p>
        <p>Messages Sent To Ventraze - AI! Are Processed By An AI Service To Create Replies.</p>
        <p>To Ask About Or Remove Your Data, Write To Support@KREYSET.com.</p>
      </div>
      <p className="mt-10 text-sm text-muted-foreground">This Website Is A Product/Service From KREYSET. Questions: Help@KREYSET.com</p>
    </Page>
  ),
});
