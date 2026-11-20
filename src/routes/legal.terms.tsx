import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Page } from "@/components/PageIntro";
export const Route = createFileRoute("/legal/terms")({
  head: () => ({ meta: [
    { title: "Terms & Conditions — Sheikh Sanawar" }, { name: "description", content: "Terms & Conditions For The Sheikh Sanawar Portfolio Website." },
    { property: "og:title", content: "Terms & Conditions — Sheikh Sanawar" }, { property: "og:description", content: "Terms & Conditions For This Website." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: () => (
    <Page title="Terms & Conditions">
      <Link to="/legal" className="mt-4 inline-flex items-center gap-2 hover:underline"><ArrowLeft className="h-4 w-4" /> Legal</Link>
      <div className="mt-8 space-y-6 text-lg leading-relaxed">
        <p>By Using This Website You Agree To Use It Respectfully And Lawfully.</p>
        <p>All Photos, Music, And Content Belong To Sheikh Sanawar Or KREYSET Unless Stated Otherwise. Downloads Are For Personal Viewing Only.</p>
        <p>You Are Responsible For Anything You Post With Your Account. Posts That Break The Community Guidelines May Be Removed.</p>
        <p>Ventraze - AI! Can Make Mistakes. Do Not Rely On It For Important Decisions.</p>
      </div>
      <p className="mt-10 text-sm text-muted-foreground">This Website Is A Product/Service From KREYSET. Questions: Help@KREYSET.com</p>
    </Page>
  ),
});
