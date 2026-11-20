import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Page } from "@/components/PageIntro";
export const Route = createFileRoute("/legal/community-guidelines")({
  head: () => ({ meta: [
    { title: "Community Guidelines — Sheikh Sanawar" }, { name: "description", content: "Community Guidelines For The Sheikh Sanawar Portfolio Website." },
    { property: "og:title", content: "Community Guidelines — Sheikh Sanawar" }, { property: "og:description", content: "Community Guidelines For This Website." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: () => (
    <Page title="Community Guidelines">
      <Link to="/legal" className="mt-4 inline-flex items-center gap-2 hover:underline"><ArrowLeft className="h-4 w-4" /> Legal</Link>
      <div className="mt-8 space-y-6 text-lg leading-relaxed">
        <p>Be Kind And Respectful. No Hate, Harassment, Or Threats.</p>
        <p>Only Post Content You Own Or Have The Right To Share.</p>
        <p>No Spam, Scams, Or Misleading Links.</p>
        <p>Do Not Share Anyone’s Private Details.</p>
        <p>Do Not Pretend To Be Sheikh Sanawar, GamerOwlen, Or KREYSET. Golden Badges Are Only For Their Confirmed Accounts.</p>
      </div>
      <p className="mt-10 text-sm text-muted-foreground">This Website Is A Product/Service From KREYSET. Questions: Help@KREYSET.com</p>
    </Page>
  ),
});
