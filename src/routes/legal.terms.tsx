import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Page } from "@/components/PageIntro";

const SECTIONS: [string, string[]][] = [
  ['Acceptance Of Terms', ['These Terms And Conditions (“Terms”) Govern Your Access To And Use Of The Sheikh Sanawar Portfolio Website (“Website”), Operated Under The KREYSET Name. By Accessing Or Using The Website, You Agree To Be Bound By These Terms, The Privacy Policy, And The Community Guidelines. If You Do Not Agree, Please Do Not Use The Website.']],
  ['Eligibility And Minors', ['If You Are Under 18 Years Of Age, You May Use The Website Only With The Consent And Supervision Of A Parent Or Lawful Guardian, Who Accepts These Terms On Your Behalf.']],
  ['Accounts And Security', ['You Agree To Provide Accurate Information And To Keep Your Login Details Confidential. You Are Responsible For Activity Under Your Account. Do Not Impersonate Another Person. Account Switching Stores Sign-In Sessions On Your Device And Should Not Be Used On Shared Devices.']],
  ['Your Content', ['You Retain Ownership Of The Content You Submit. You Grant Us A Non-Exclusive, Royalty-Free Licence To Host, Store, And Display That Content Solely To Operate The Website. You Confirm That You Hold The Necessary Rights And Permissions, Including The Consent Of People Shown In Your Media.']],
  ['Intellectual Property', ['Unless Stated Otherwise, The Text, Photographs, Designs, Audio, And Branding On The Website Belong To Sheikh Sanawar Or KREYSET. You May View Them For Personal, Non-Commercial Purposes. Copying, Redistribution, Or Commercial Use Requires Prior Written Permission. Third-Party Names And Logos Belong To Their Respective Owners.']],
  ['Prohibited Conduct', ['You Must Not Break Any Law, Harass Others, Upload Harmful Or Infringing Material, Introduce Malicious Code, Attempt Unauthorised Access, Scrape Personal Data, Or Disrupt The Website.']],
  ['Ventraze - AI!', ['Ventraze - AI! Is An Automated Assistant And Is Not A Human. Its Replies And Images May Be Inaccurate Or Incomplete. They Are Not Medical, Legal, Financial, Or Other Professional Advice. Verify Important Information Independently And Do Not Share Sensitive Personal Details.']],
  ['Moderation And Termination', ['We May Remove Content Or Restrict Accounts That Breach These Terms Or Create Risk For Others. You May Stop Using The Website At Any Time And May Request Deletion Of Your Account.']],
  ['Disclaimers And Liability', ['The Website Is Provided On An “As Is” And “As Available” Basis. To The Extent Permitted By Law, We Disclaim Implied Warranties And Are Not Liable For Indirect Or Consequential Loss. Nothing In These Terms Limits Any Right Or Liability That Cannot Lawfully Be Limited.']],
  ['Changes, Law, And Contact', ['We May Revise These Terms. The Date Above Shows The Latest Version. These Terms Are Governed By The Laws Of India, And Courts In Hyderabad, Telangana Have Jurisdiction, Subject To Applicable Law. Questions May Be Sent To Help@KREYSET.com.']],
];

export const Route = createFileRoute("/legal/terms")({
  head: () => ({ meta: [
    { title: "Terms & Conditions — Sheikh Sanawar" }, { name: "description", content: "Terms & Conditions For The Sheikh Sanawar Portfolio Website." },
    { property: "og:title", content: "Terms & Conditions — Sheikh Sanawar" }, { property: "og:description", content: "Terms & Conditions For This Website." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: () => (
    <Page title="Terms & Conditions">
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
