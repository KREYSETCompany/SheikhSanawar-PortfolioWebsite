import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/legal")({
  head: () => ({
    meta: [
      { title: "Legal Documentation — Sheikh Sanawar" },
      { name: "description", content: "Privacy, Terms, And Cookie Information For The Sheikh Sanawar Portfolio Website." },
      { property: "og:title", content: "Legal Documentation — Sheikh Sanawar" },
      { property: "og:description", content: "Privacy, Terms, And Cookie Information." },
    ],
  }),
  component: Legal,
});

function Legal() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-20">
      <h1 className="text-4xl font-bold md:text-6xl">Legal Documentation</h1>
      <p className="mt-6 rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
        This Page Explains How This Website Works In Plain Language. It Is Not Legal Advice And Has Not Been Reviewed For Legal Compliance.
      </p>
      {[
        ["Privacy", "When You Send A Message, Your Name, Email, Category, And Message Are Stored In A Secure Database So Sheikh Sanawar Can Read And Reply. They Are Not Shown On This Website Or Sold. To Ask For Your Message To Be Deleted, Send A Request Through The Stay Connected Page."],
        ["Cookies And Local Storage", "This Website Does Not Use Tracking Or Advertising Cookies. Your Theme And Font Choices Are Saved Only On Your Own Device."],
        ["Photos And Content", "All Photos Belong To Sheikh Sanawar. You May Download Them For Personal Viewing, But Do Not Edit, Resell, Or Present Them As Your Own."],
        ["Music", "The Background Music \"Velvet Love\" Is An AI-Generated Track By KREYSET. It Plays Only When You Press Play."],
        ["Terms", "This Is A Personal Portfolio, Provided As-Is. Links To Other Websites, Such As Instagram, YouTube, And KREYSET, Follow Their Own Terms."],
      ].map(([t, d]) => (
        <section key={t} className="mt-10">
          <h2 className="text-xl font-semibold">{t}</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">{d}</p>
        </section>
      ))}
    </div>
  );
}
