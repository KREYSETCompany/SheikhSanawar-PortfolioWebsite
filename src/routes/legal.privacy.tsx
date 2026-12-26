import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Page } from "@/components/PageIntro";

const SECTIONS: [string, string[]][] = [
  ['Scope', ['This Privacy Policy Explains How Information Is Handled When You Use The Website.']],
  ['Information We Collect', ['Account Details Such As Your Email Address, Name, Username, And Profile Picture, Including Basic Details Received From Google When You Choose Google Sign-In.', 'Content You Create, Such As Posts, Comments, Media, Messages, And Friend Connections, And Information You Send Through Contact Forms.', 'Technical And Usage Information, Such As Browser Type, Pages Visited, And Similar Analytics Data.']],
  ['How We Use Information', ['We Use Information To Provide Accounts And Features, Display Your Content, Send Notifications, Answer Requests, Protect The Website, Understand Usage, And Meet Legal Obligations.']],
  ['Public Information', ['Your Name, Username, Profile Picture, And Published Posts May Be Visible To Anyone And May Appear In Search Engines. Please Do Not Publish Your Address, Phone Number, Birth Date, Or Other Sensitive Details.']],
  ['Service Providers', ['We Rely On Third Parties Including Supabase For Accounts And Data, Lovable For Hosting And AI Services, Google For Sign-In And Tag Manager, And AI Model Providers That Process Ventraze - AI! Messages. Their Own Policies Also Apply, And Data May Be Processed Outside India.']],
  ['Storage On Your Device', ['Settings, Saved Account Sessions, Ventraze - AI! Chats, Memories, And Screen Time Data May Be Stored In Your Browser. Memories Are Sent With Your Messages So That The Assistant Can Apply Them. Clearing Browser Data Removes Locally Stored Items.']],
  ['Retention And Security', ['We Keep Information Only As Long As Needed For The Purposes Above Or As Required By Law. We Use Reasonable Safeguards, Although No Online Service Can Guarantee Complete Security.']],
  ['Your Choices And Rights', ['You May Request Access, Correction, Or Deletion Of Your Personal Data, Withdraw Consent, Or Raise A Grievance By Writing To Help@KREYSET.com. You May Also Have Further Rights Under Indian Data Protection Law.']],
  ['Children', ['Persons Under 18 Should Use The Website Only With Verifiable Consent From A Parent Or Guardian Where The Law Requires It. A Parent Or Guardian May Contact Us To Review Or Remove A Child’s Information.']],
  ['Changes', ['We May Update This Policy And Will Revise The Date Above When We Do.']],
];

export const Route = createFileRoute("/legal/privacy")({
  head: () => ({ meta: [
    { title: "Privacy Policies — Sheikh Sanawar" }, { name: "description", content: "Privacy Policies For The Sheikh Sanawar Portfolio Website." },
    { property: "og:title", content: "Privacy Policies — Sheikh Sanawar" }, { property: "og:description", content: "Privacy Policies For This Website." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: () => (
    <Page title="Privacy Policies">
      <Link to="/legal" className="mt-4 inline-flex items-center gap-2 hover:underline"><ArrowLeft className="h-4 w-4" /> Legal</Link>
      <p className="mt-6 text-sm text-muted-foreground">Last Updated: 26 December 2026</p>
      <div className="mt-6 space-y-8 text-base leading-relaxed">
        {SECTIONS.map(([heading, paragraphs], i) => (
          <section key={heading} className="space-y-3">
            <h2 className="font-serif text-2xl font-bold">{i + 1}. {heading}</h2>
            {paragraphs.map((t) => <p key={t}>{t}</p>)}
          </section>
        ))}
      </div>
    </Page>
  ),
});
