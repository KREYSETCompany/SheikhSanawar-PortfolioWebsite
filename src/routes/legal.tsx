import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/PageIntro";

export const Route = createFileRoute("/legal")({
  head: () => ({
    meta: [
      { title: "Legal Documentation — Sheikh Sanawar" },
      { name: "description", content: "Privacy, Terms, And Cookie Information For The Sheikh Sanawar Portfolio Website." },
      { property: "og:title", content: "Legal Documentation — Sheikh Sanawar" },
      { property: "og:description", content: "Privacy, Terms, And Cookie Information." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Legal,
});

const docs = [
  ["Privacy", "When You Send A Message, Your Name, Email, Category, And Message Are Stored In A Secure Database So Sheikh Sanawar Can Read And Reply. They Are Not Shown On This Website Or Sold. To Ask For Your Message To Be Deleted, Send A Request Through The Stay Connected Page."],
  ["Cookies And Local Storage", "This Website Does Not Use Tracking Or Advertising Cookies. Your Website Settings (Theme, Visuals, Fonts, Accessibility, And Music Choices) Are Saved Only On Your Own Device. The Optional Cookies Setting Only Records Your Choice — No Optional Cookies Are Used Right Now."],
  ["Photos And Content", "All Photos Belong To Sheikh Sanawar. You May Download Them For Personal Viewing, But Do Not Edit, Resell, Or Present Them As Your Own."],
  ["Music", "The Background Music \"Velvet Love\" Is An AI-Generated Track By KREYSET. It Plays Only When You Press Play."],
  ["Terms", "This Is A Personal Portfolio, Provided As-Is. Links To Other Websites, Such As Instagram, YouTube, And KREYSET, Follow Their Own Terms."],
];

function Legal() {
  return (
    <Page title="Legal Documentation">
      <p className="card-line mt-10 rounded-2xl p-5 text-base">
        This Page Explains How This Website Works In Plain Language. It Is Not Legal Advice And Has Not Been Reviewed For Legal Compliance.
      </p>
      {docs.map(([t, d], i) => (
        <section key={t} className="mt-12 border-t-2 border-ink pt-8">
          <div className="flex items-start justify-between gap-4">
            <h2 className="font-serif text-3xl font-bold">{t}</h2><span className="pt-1 text-sm">{String(i + 1).padStart(2, "0")}</span>
          </div>
          <p className="mt-4 text-lg leading-relaxed">{d}</p>
        </section>
      ))}
    </Page>
  );
}
