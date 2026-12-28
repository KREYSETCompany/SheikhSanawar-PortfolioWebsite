import { createFileRoute, Link } from "@tanstack/react-router";
import { VERSIONS } from "@/lib/versions";

export const Route = createFileRoute("/versions")({
  head: () => ({ meta: [{ title: "Version Index - Sheikh Sanawar" }] }),
  component: () => (
    <div className="mx-auto max-w-3xl px-[1.15rem] pt-12">
      <h1 className="font-serif text-4xl font-bold">Version Index</h1>
      {VERSIONS.map((v) => (
        <article key={v.id} className="card-line mt-5 rounded-3xl p-5">
          <h2 className="text-2xl font-semibold">Version {v.id}</h2>
          <p className="text-sm text-muted-foreground">{v.date}</p>
          <ul className="mt-3 list-disc pl-5">{v.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </article>
      ))}
      <Link to="/settings" className="mt-6 inline-block underline">Back To Website Settings</Link>
    </div>
  ),
});
