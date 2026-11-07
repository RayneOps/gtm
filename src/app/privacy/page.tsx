import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage, LegalTable, type LegalSection } from "@/components/legal/legal-page";
import { LEGAL_DOCUMENTS, OPERATOR_NAME, PRIVACY_CONTACT_EMAIL, PRIVACY_POLICY_VERSION } from "@/lib/config/legal";
import {
  DUPLICATE_WINDOW_MINUTES,
  MAX_BODY_KILOBYTES,
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_RECORD_MAX_MINUTES,
  RATE_LIMIT_WINDOW_MINUTES,
} from "@/lib/config/limits";
import { CORPORATE_URL } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { MIN_FILL_MS } from "@/lib/validations/enquiry";

/*
 * Approved by the owner (November 2026). Every factual statement below describes behaviour in this
 * repository (see LEGAL_POLICY_CHECKLIST.md for the code reference behind each claim, and for the
 * decisions that remain open). Numbers come from the same constants the code enforces.
 */

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How RayneOps handles personal information submitted through the RayneOps GTM website and its project enquiry form, including service providers, retention and your rights.",
  path: LEGAL_DOCUMENTS.privacy.path,
});

const mail = (
  <a href={`mailto:${PRIVACY_CONTACT_EMAIL}`}>{PRIVACY_CONTACT_EMAIL}</a>
);

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <p>
          The website at <strong>gtm.rayneops.dev</strong> (the &ldquo;GTM website&rdquo;) is operated by <strong>{OPERATOR_NAME}</strong>.
          RayneOps GTM is the go-to-market systems and services practice of RayneOps. In this policy, &ldquo;RayneOps&rdquo;,
          &ldquo;we&rdquo;, &ldquo;us&rdquo; and &ldquo;our&rdquo; refer to RayneOps as the operator of the GTM website and the party
          that decides how and why the personal information described here is used.
        </p>
        <p>You can contact us about privacy at {mail}.</p>
      </>
    ),
  },
  {
    id: "scope",
    title: "What this policy covers",
    body: (
      <>
        <p>This policy covers personal information processed when you:</p>
        <ul>
          <li>visit and browse the GTM website;</li>
          <li>submit a project enquiry through the form on the <Link href="/contact">contact page</Link>; and</li>
          <li>receive the acknowledgement email that follows a successful enquiry, or correspond with us about your enquiry.</li>
        </ul>
        <p>
          It does not cover the RayneOps corporate website at{" "}
          <a href={CORPORATE_URL}>rayneops.dev</a> or other RayneOps websites, which have their own policies. If you later
          engage RayneOps for paid services, the written agreement for that engagement may include additional data-protection
          terms.
        </p>
      </>
    ),
  },
  {
    id: "information-we-collect",
    title: "Information we collect",
    body: (
      <>
        <h3>Information you provide in the enquiry form</h3>
        <LegalTable
          caption="Enquiry form fields"
          head={["Field", "Required?", "Why we ask"]}
          rows={[
            ["Your name", "Required", "To address you and identify your enquiry"],
            ["Business or organization", "Required", "To understand who the enquiry is from"],
            ["Email address", "Required", "To reply to you and send the acknowledgement email"],
            ["Phone number", "Optional", "To call you, if you prefer that"],
            ["Website", "Optional", "To understand your business before replying"],
            ["Main GTM challenge", "Required", "Chosen from a fixed list, to route and prepare our reply"],
            ["Project description", "Required", "To understand what you need. Free text, up to 3,000 characters"],
            ["Approximate budget", "Optional", "Chosen from fixed ranges, to suggest a realistic scope. It is not a quote"],
            ["Privacy acknowledgement", "Required", "Confirms you have seen this policy and want us to reply"],
          ]}
        />
        <p>
          Please do not include sensitive personal information (for example, health, financial account or government
          identification details) or personal information about other people that we do not need to answer your enquiry.
        </p>

        <h3>Information created when you submit</h3>
        <ul>
          <li>
            <strong>Submission time.</strong> The date and time your enquiry was received, recorded in the notification email.
          </li>
          <li>
            <strong>Policy acknowledgement record.</strong> The notification records that the privacy acknowledgement was given and
            which version of this policy applied (currently version {PRIVACY_POLICY_VERSION}).
          </li>
          <li>
            <strong>Website source.</strong> The notification records that the enquiry came from gtm.rayneops.dev.
          </li>
        </ul>

        <h3>Technical and security information</h3>
        <ul>
          <li>
            <strong>IP address.</strong> Used to limit repeated submissions and to protect the form from abuse. Before it is used as a
            rate-limiting key, it is converted into a one-way hash, so the raw address is not stored by our rate limiter. A hashed
            identifier can still be personal information, and we treat it as such.
          </li>
          <li>
            <strong>Submission fingerprint.</strong> A one-way hash of your email address and project description, used to recognize
            an identical submission sent twice in quick succession.
          </li>
          <li>
            <strong>Time spent on the form.</strong> Measured in your browser and sent with the enquiry. Submissions completed in
            under {MIN_FILL_MS / 1000} seconds are treated as automated. It is used only for this check and is not included in any email.
          </li>
          <li>
            <strong>Spam-trap field.</strong> The form contains a hidden field that people do not see. Submissions that fill it in
            are treated as automated and are not delivered.
          </li>
          <li>
            <strong>Request information processed by our hosting provider.</strong> As with any website, our hosting provider
            processes information such as IP address, browser and device information, the page requested and the time of the
            request, in order to deliver pages and keep the service secure.
          </li>
        </ul>

        <h3>What we do not collect</h3>
        <p>
          The GTM website has no user accounts, payments or database. It does not use analytics, advertising trackers or social
          media pixels, and it does not set cookies. See the <Link href={LEGAL_DOCUMENTS.cookies.path}>Cookie Policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use-information",
    title: "How we use information",
    body: (
      <>
        <p>We use the information described above to:</p>
        <ul>
          <li>receive, read and respond to your project enquiry, and follow up on it;</li>
          <li>send you a single acknowledgement email confirming that your enquiry was received;</li>
          <li>assess whether and how RayneOps GTM could help, and prepare for a discovery conversation if you want one;</li>
          <li>protect the website and the enquiry form from spam, abuse and security threats;</li>
          <li>keep a reasonable record of business correspondence; and</li>
          <li>comply with legal obligations and establish, exercise or defend legal claims, where necessary.</li>
        </ul>
        <p>
          We do not sell your personal information, use it for advertising, or add you to marketing lists. Automated spam checks
          (the spam-trap field, the minimum completion time and rate limits) can stop a submission from being delivered. They do
          not make any other decision about you. If you think a genuine enquiry was blocked, email {mail}.
        </p>
      </>
    ),
  },
  {
    id: "lawful-bases",
    title: "Legal bases for processing",
    body: (
      <>
        <p>Where the law requires a legal basis for processing personal information, we rely on the following, as applicable:</p>
        <ul>
          <li>
            <strong>Steps you ask us to take before a possible contract.</strong> Responding to your enquiry and discussing a potential
            engagement.
          </li>
          <li>
            <strong>Legitimate interests.</strong> Answering business enquiries, keeping records of correspondence, and protecting the
            website and form from abuse. We balance these interests against your rights and keep the information we use to a minimum.
          </li>
          <li>
            <strong>Legal obligations.</strong> Where we must keep or disclose information to comply with the law.
          </li>
          <li>
            <strong>Consent.</strong> Where applicable law requires your consent for a particular use, the acknowledgement on the form
            also records that consent. You can withdraw it at any time by emailing {mail}. Withdrawal does not affect processing that
            has already taken place.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "acknowledgement-emails",
    title: "Acknowledgement emails",
    body: (
      <>
        <p>
          After our system confirms that your enquiry has been accepted for delivery to our inbox, we send one automatic
          acknowledgement email to the address you entered. If the enquiry cannot be delivered, no acknowledgement is sent.
        </p>
        <p>
          The acknowledgement is a transactional message, not marketing. It does not repeat the content of your enquiry, and it may
          address you by first name. Because anyone can type an email address into a form, it is deliberately written so that it
          cannot be used to send someone else&apos;s text to a third party. If you receive one without having submitted an enquiry,
          you can ignore it or tell us at {mail}.
        </p>
      </>
    ),
  },
  {
    id: "no-marketing",
    title: "No automatic marketing enrollment",
    body: (
      <>
        <p>Submitting an enquiry does not subscribe you to anything. Specifically, we do not:</p>
        <ul>
          <li>create or update a marketing contact for you in our email platform;</li>
          <li>add you to the RayneOps Insights newsletter or any other mailing list; or</li>
          <li>change the subscription or unsubscribe status of any existing contact.</li>
        </ul>
        <p>
          RayneOps Insights is a separate publication on the corporate website, with its own sign-up and confirmation process and
          its own privacy terms.
        </p>
      </>
    ),
  },
  {
    id: "service-providers",
    title: "Service providers and recipients",
    body: (
      <>
        <p>
          We use the service providers below to run the GTM website and handle enquiries. They process personal information on our
          behalf and under their own terms and security practices. They may keep operational, security and delivery logs in line
          with their own retention practices.
        </p>
        <LegalTable
          caption="Service providers"
          head={["Provider", "Role", "Information involved"]}
          rows={[
            [
              "Brevo",
              "Sends the enquiry notification to our inbox and the acknowledgement email to you, using its transactional email service. We do not ask Brevo to create or update marketing contacts or to subscribe you to anything.",
              "Everything in the notification (all form fields, submission time, policy acknowledgement), your email address and first name for the acknowledgement, and delivery records. Depending on account settings, Brevo may also record whether an email was delivered, opened or had a link clicked.",
            ],
            [
              "Google (Gmail)",
              "Hosts the central RayneOps inbox that receives enquiry notifications and our replies.",
              "The notification email and any correspondence that follows. Kept in the inbox according to our mailbox settings and Google's retention practices.",
            ],
            [
              "Vercel",
              "Hosts the GTM website and runs the server code that processes the enquiry form.",
              "Request information such as IP address, browser details, pages requested and timestamps. Vercel may keep operational and security logs. Our application does not write enquiry contents to these logs.",
            ],
            [
              "Upstash",
              "Provides shared storage for rate limiting and duplicate-submission protection. It is not used for analytics, and it does not receive the content of your enquiry.",
              `A hashed IP identifier with a submission counter, kept for up to about ${RATE_LIMIT_RECORD_MAX_MINUTES} minutes; and a hashed submission fingerprint, kept for ${DUPLICATE_WINDOW_MINUTES} minutes. Both expire automatically.`,
            ],
          ]}
        />
        <p>We may also share personal information:</p>
        <ul>
          <li>with RayneOps personnel who need it to respond to and manage your enquiry;</li>
          <li>with professional advisers, such as lawyers or accountants, where necessary;</li>
          <li>where required by law, regulation or valid legal process, or to protect rights, safety and security; and</li>
          <li>
            in connection with a reorganization, merger or transfer of all or part of the RayneOps business, in which case the
            information would remain subject to protections consistent with this policy.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "international-transfers",
    title: "International processing",
    body: (
      <p>
        Our service providers operate internationally, and personal information may be processed in countries other than the one
        you live in, including countries whose data-protection laws differ from yours. Where the law requires it, we rely on the
        safeguards our providers offer for international transfers, such as contractual protections in their data-processing
        terms.
      </p>
    ),
  },
  {
    id: "security",
    title: "How we protect information",
    body: (
      <>
        <p>Measures in place on the GTM website include:</p>
        <ul>
          <li>encrypted connections (HTTPS) for all pages and form submissions;</li>
          <li>validation of every submitted field on our server, and a {MAX_BODY_KILOBYTES} KB limit on the size of a submission;</li>
          <li>rejection of form submissions sent from other websites;</li>
          <li>
            rate limiting (at most {RATE_LIMIT_MAX_REQUESTS} enquiries per {RATE_LIMIT_WINDOW_MINUTES} minutes from one connection),
            duplicate detection and spam traps;
          </li>
          <li>safe handling of submitted text in emails, so it cannot alter the email&apos;s content or structure;</li>
          <li>API keys held only on the server, never in the browser; and</li>
          <li>no website database, so enquiries are not stored on the website itself.</li>
        </ul>
        <p>
          No method of transmission or storage is completely secure, and we cannot guarantee absolute security. If you believe your
          information has been compromised, contact {mail}.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep information",
    body: (
      <>
        <p>We keep personal information only for as long as we need it for the purposes in this policy. In practice:</p>
        <ul>
          <li>
            <strong>Enquiry emails and correspondence</strong> are kept in our inbox while we respond to and manage your enquiry, and
            afterwards for as long as reasonably needed for business records, any resulting engagement, and legal or accounting
            purposes. They are then deleted or anonymized as part of periodic review.
          </li>
          <li>
            <strong>Rate-limiting and duplicate records</strong> in Upstash expire automatically, after about{" "}
            {RATE_LIMIT_RECORD_MAX_MINUTES} minutes and {DUPLICATE_WINDOW_MINUTES} minutes respectively. If this protection is
            unavailable, the form temporarily stops accepting enquiries and asks you to email us instead.
          </li>
          <li>
            <strong>Provider logs</strong> held by Brevo, Google and Vercel are kept in line with each provider&apos;s retention
            practices and our account settings.
          </li>
        </ul>
        <p>
          A submitted enquiry is not deleted the moment it is sent. Copies exist in our inbox and may exist in provider logs until
          they are deleted or expire. If you ask us to delete your information, we will delete what we control, subject to any
          legal obligation to keep it.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights and how to make a request",
    body: (
      <>
        <p>Depending on where you live and the law that applies, you may have the right to:</p>
        <ul>
          <li>ask whether we hold personal information about you, and request a copy;</li>
          <li>ask us to correct inaccurate or incomplete information;</li>
          <li>ask us to delete your information;</li>
          <li>object to, or ask us to restrict, certain processing;</li>
          <li>ask for your information in a portable format;</li>
          <li>withdraw consent where we rely on it; and</li>
          <li>complain to a data-protection or privacy regulator.</li>
        </ul>
        <h3>Making a request</h3>
        <ol>
          <li>
            Email {mail} with the subject line &ldquo;Privacy request&rdquo;.
          </li>
          <li>Tell us which right you want to exercise, and the email address you used on the enquiry form.</li>
          <li>
            We may ask for information to confirm your identity before acting, so that we do not disclose or delete someone
            else&apos;s information.
          </li>
          <li>We will respond within the period required by applicable law.</li>
        </ol>
        <p>We do not charge for reasonable requests. We will not treat you differently for exercising your rights.</p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        The GTM website is intended for businesses and professionals. It is not directed at children, and we do not knowingly
        collect personal information from children. If you believe a child has submitted information, contact {mail} and we will
        delete it.
      </p>
    ),
  },
  {
    id: "links",
    title: "Links to other websites",
    body: (
      <p>
        The GTM website links to the RayneOps corporate website and may link to other sites. Those sites are governed by their own
        privacy policies, and we are not responsible for their practices.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy when our practices, providers or legal requirements change. The &ldquo;Last updated&rdquo; date at the
        top shows when it last changed in a material way. If a change significantly affects how we use information you have
        already given us, we will take reasonable steps to tell you.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Questions, concerns and requests about this policy or your personal information can be sent to {mail}.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      doc="privacy"
      intro={
        <p>
          This policy explains what personal information RayneOps collects through the RayneOps GTM website, mainly through the
          project enquiry form, how it is used and shared, how long it is kept, and the choices and rights you have.
        </p>
      }
      summary={[
        "We collect what you type into the enquiry form, plus limited technical information needed to deliver the site and stop spam.",
        "Your enquiry is emailed to the RayneOps inbox through Brevo, and you get one acknowledgement email. Nothing is stored in a website database.",
        "You are not added to any newsletter or marketing list, and we do not sell your information.",
        "The site uses no analytics, no advertising trackers and no cookies.",
        `Email ${PRIVACY_CONTACT_EMAIL} to access, correct or delete your information.`,
      ]}
      sections={sections}
    />
  );
}
