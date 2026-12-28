import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Page } from "@/components/PageIntro";

const SECTIONS: [string, string[]][] = [
 ['Purpose And Scope', ['This Privacy Policy Explains How Information May Be Collected, Used, Stored, Shared, And Protected When You Access The Sheikh Sanawar Portfolio Website And Its Community, Blog, Account, Media, And Ventraze - AI! Features.', 'This Policy Should Be Read With The Terms And Conditions And Community Guidelines. Feature-specific notices may explain additional processing.']],
 ['Information You Provide', ['Depending On The Features You Use, Information May Include Your Name, Username, Email Address, Profile Image, Profile Details, Posts, Comments, Questions, Answers, Uploaded Media, Messages, reports, and support requests.', 'Do Not Publish Private Or Sensitive Information About Yourself Or Others Unless You Have Considered The Consequences And Have A Lawful Reason To Do So.']],
 ['Information Collected Automatically', ['The Website And Its Service Providers May Process Technical Information Such As IP Address, browser and device characteristics, operating system, request logs, approximate region, timestamps, and diagnostic events.', 'Usage information may include pages and features accessed, interactions, performance data, error reports, and engagement signals used to operate and improve community features.']],
 ['Authentication And Account Security', ['When You Sign In, Authentication Providers Process Information Needed To Verify Your Identity And Maintain Your Session. If You Choose A Third-Party Sign-In Option, That Provider May Share basic account information according to your settings and its own policy.', 'The Website May Process Security Events To Detect Abuse, protect accounts, investigate incidents, and enforce access restrictions.']],
 ['How Information Is Used', ['Information May Be Used To Create And Manage Accounts, display profiles and user-submitted content, enable community interactions, provide notifications, respond to support requests, operate AI features, prevent abuse, troubleshoot errors, and comply with legal obligations.', 'Engagement information may be used to calculate community rankings and understand feature use. Rankings may be affected by views, time spent, likes, comments, and other recorded signals.']],
 ['Public And Shared Information', ['Profile names, usernames, profile images, and published posts or questions may be visible to other users and may be indexed or cached by search engines. Deleting public content may not immediately remove copies held by search engines or third parties.', 'Consider carefully what you publish. Do Not Share Home Addresses, precise location, personal phone numbers, passwords, financial credentials, or private records in public areas.']],
 ['Cookies And Local Device Storage', ['The Website May Use Browser Storage To Remember Preferences, authentication sessions, interface settings, and locally saved Ventraze - AI! conversations. Local data may remain on a device until removed by the browser or user.', 'Where cookies or similar technologies are used, their purpose and controls may depend on the service and applicable law. Device storage may be cleared through browser settings, which can sign you out or remove local preferences.']],
 ['Ventraze - AI! Processing', ['When You Use Ventraze - AI!, your prompts and relevant conversation context may be sent to the Website’s server and AI service providers to generate responses or requested media. Processing may involve service providers located in different countries.', 'Chats may be stored locally or processed by connected services depending on the feature and configuration. Do Not Enter Passwords, one-time codes, or highly sensitive information. AI outputs may be inaccurate.']],
 ['Service Providers And International Transfers', ['The Website May Rely On Providers For Hosting, databases, authentication, storage, analytics, email, and AI processing. Current infrastructure may include Supabase, Lovable, Google services, and AI model providers, depending on feature configuration.', 'Those providers process information under their own contractual terms and privacy documentation. Information may be processed outside India where infrastructure or providers operate internationally, subject to applicable law and safeguards.']],
 ['Sharing And Disclosure', ['Information May Be Shared With Service Providers acting on the Website Operator’s instructions, with other users as required for social features, or where disclosure is reasonably necessary to protect users, enforce policies, investigate abuse, or comply with law.', 'The Website Operator Does Not Sell Personal Information To Advertisers. Information Is Not Shared With Unrelated Parties For Their Independent Marketing Without An Appropriate Legal Basis.']],
 ['Retention And Deletion', ['Information Is Retained For As Long As Needed To Provide Features, maintain security, resolve disputes, comply with legal obligations, and enforce policies. Retention periods vary by data type and operational need.', 'Deletion requests may be subject to identity verification, legal exceptions, backup cycles, and records required for security or compliance. Public copies held by third parties may remain outside the Website Operator’s control.']],
 ['Security Measures', ['Reasonable Technical And Organisational Measures Are Used To Protect Information Against Unauthorised Access, loss, misuse, or alteration. No internet transmission or storage system can be guaranteed completely secure.', 'Users Should Protect Their Devices And Authentication Credentials, use unique passwords, and report suspected account compromise promptly.']],
 ['Children And Young Users', ['The Website Is Not Intended To Encourage Unsafe Contact Or Exposure Of Young Users. Where parental or guardian consent is required by law, access should occur only after the required consent is obtained.', 'A Parent Or Lawful Guardian May Contact Help@KREYSET.com To Raise A Privacy Concern Or Request Review Of A Young Person’s Information, subject to verification and applicable law.']],
 ['Your Choices And Rights', ['Subject To Applicable Law, You May Request Access To, correction of, or deletion of personal information, withdraw consent where processing is based on consent, or raise a grievance.', 'Requests May Be Sent To Help@KREYSET.com. The Website Operator May Need To Verify Your Identity And May Explain If A Legal Exception Or Technical Limitation Applies.']],
 ['Policy Updates And Contact', ['This Policy May Be Updated When Features, service providers, or legal requirements change. The Last Updated Date On This Page Identifies The Current Published Version.', 'For Privacy Questions, Requests, Or Grievances, Contact Help@KREYSET.com. Please Do Not Include Passwords, authentication codes, or unnecessary sensitive information in your request.']],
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
