import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Page } from "@/components/PageIntro";
import { LEGAL } from "@/lib/legal";
export const Route = createFileRoute("/legal/")({
  head: () => ({ meta: [
    { title: "Legal — Sheikh Sanawar" }, { name: "description", content: "Terms & Conditions, Privacy Policies, And Community Guidelines For The Sheikh Sanawar Portfolio Website." },
    { property: "og:title", content: "Legal — Sheikh Sanawar" }, { property: "og:description", content: "Legal Documentations For This Website." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: () => (
    <Page title="Legal Documentations">
      <div className="mt-10 space-y-4">
        {LEGAL.map((l) => (
          <Link key={l.to} to={l.to} className="card-ink flex items-center justify-between gap-4 rounded-[1.6rem] px-6 py-5">
            <span><span className="block text-xl">{l.title}</span><span className="mt-1 block text-base text-muted-foreground">{l.summary}</span></span>
            <ArrowUpRight className="h-5 w-5 shrink-0" />
          </Link>
        ))}
      </div>
    </Page>
  ),
});
