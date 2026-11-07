import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage, type LegalSection } from "@/components/legal/legal-page";
import { LEGAL_DOCUMENTS, OPERATOR_NAME, PRIVACY_CONTACT_EMAIL } from "@/lib/config/legal";
import { buildPageMetadata } from "@/lib/seo/metadata";

/*
 * Approved by the owner (November 2026). Deliberately omits a governing-law and jurisdiction clause,
 * which the owner has not yet decided (see LEGAL_POLICY_CHECKLIST.md).
 */

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Use",
  description:
    "Terms for using the RayneOps GTM website: its informational purpose, illustrative content, enquiries, acceptable use, intellectual property and limitations.",
  path: LEGAL_DOCUMENTS.terms.path,
});

const mail = <a href={`mailto:${PRIVACY_CONTACT_EMAIL}`}>{PRIVACY_CONTACT_EMAIL}</a>;

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>
          These Terms of Use apply to your use of the website at <strong>gtm.rayneops.dev</strong> (the &ldquo;GTM website&rdquo;), which
          is operated by <strong>{OPERATOR_NAME}</strong> (&ldquo;RayneOps&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;). RayneOps GTM is the
          go-to-market systems and services practice of RayneOps.
        </p>
        <p>
          By using the GTM website, you agree to these terms. If you do not agree, please do not use it. How we handle personal
          information is explained separately in our <Link href={LEGAL_DOCUMENTS.privacy.path}>Privacy Policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: "purpose",
    title: "Purpose of the website",
    body: (
      <p>
        The GTM website describes the go-to-market services RayneOps GTM offers and lets businesses send a project enquiry. It does
        not provide user accounts, software access, online purchases or payments.
      </p>
    ),
  },
  {
    id: "services",
    title: "Descriptions of our services",
    body: (
      <>
        <p>
          The website describes three ways of working with RayneOps GTM: <strong>advisory</strong> work (such as strategy and research),{" "}
          <strong>implementation</strong> (designing, setting up and handing over GTM workflows and systems), and{" "}
          <strong>managed operations</strong> (running agreed parts of those systems on an ongoing basis).
        </p>
        <p>
          These descriptions are general. Not every service is suitable for, or available to, every business, and the content and
          scope of any engagement are agreed individually. We may decline an enquiry or engagement at our discretion.
        </p>
        <p>
          RayneOps may develop its own GTM software in the future. No such software is currently available through the GTM website,
          and nothing on it is an offer of, or commitment to provide, any software product.
        </p>
      </>
    ),
  },
  {
    id: "informational-content",
    title: "Informational content",
    body: (
      <p>
        Content on the GTM website is general information about our services and approach. It is not legal, financial, tax,
        regulatory or other professional advice, and you should not rely on it as such. We aim to keep it accurate and current, but
        it may be incomplete or out of date, and we may change it at any time without notice.
      </p>
    ),
  },
  {
    id: "illustrative-use-cases",
    title: "Illustrative use cases",
    body: (
      <p>
        The use cases on the GTM website are illustrative scenarios. They describe example workflows. They are not case studies of
        real clients, and they do not describe delivered projects or results that have been achieved. Any similarity to a real
        business is coincidental.
      </p>
    ),
  },
  {
    id: "no-guarantee",
    title: "No promise of business results",
    body: (
      <>
        <p>
          RayneOps does not promise or warrant any particular business outcome from using the GTM website or our services. This
          includes the number or quality of leads, meetings, sales conversions, pipeline value, revenue or return on investment.
        </p>
        <p>
          Results depend on many factors outside our control, including your offer, market, pricing, team, timing and follow-through.
          Measures discussed on the website are examples of what could be tracked, not targets or predictions.
        </p>
      </>
    ),
  },
  {
    id: "enquiries",
    title: "Enquiries do not create an engagement",
    body: (
      <>
        <p>Submitting an enquiry, receiving our acknowledgement or reply, or having a discovery conversation:</p>
        <ul>
          <li>does not create a contract, client relationship or obligation for either party;</li>
          <li>does not commit RayneOps to providing any service, or you to buying one; and</li>
          <li>does not create a confidential or professional relationship, unless we agree otherwise in writing.</li>
        </ul>
        <p>
          Budget ranges on the enquiry form are indicative and help us suggest a realistic scope. They are not prices, quotes or
          offers.
        </p>
        <p>
          Paid services are provided only under a separate written agreement or statement of work, which sets out the scope, fees and
          terms for that engagement. If such an agreement conflicts with these terms, the agreement takes precedence for that
          engagement.
        </p>
      </>
    ),
  },
  {
    id: "your-information",
    title: "Information you submit",
    body: (
      <>
        <p>When you submit an enquiry, you are responsible for the information you provide. You confirm that:</p>
        <ul>
          <li>it is accurate to the best of your knowledge;</li>
          <li>you are entitled to share it, including any information about your organization; and</li>
          <li>
            it does not include confidential information you are not permitted to disclose, sensitive personal information, or
            personal information about other people that is not needed for your enquiry.
          </li>
        </ul>
        <p>
          You keep any rights you have in what you submit. You allow us to use it to consider and respond to your enquiry, as
          described in the <Link href={LEGAL_DOCUMENTS.privacy.path}>Privacy Policy</Link>. Please do not send confidential material
          through the form. If confidentiality matters, ask us about it first.
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: (
      <>
        <p>When using the GTM website, you must not:</p>
        <ul>
          <li>use it for any unlawful, fraudulent or harmful purpose;</li>
          <li>submit spam, bulk or automated enquiries, or enquiries in someone else&apos;s name without their permission;</li>
          <li>attempt to bypass rate limits, spam protection or other security measures;</li>
          <li>probe, scan or test the website&apos;s vulnerability without our written permission;</li>
          <li>introduce malware or attempt to interfere with the website&apos;s operation; or</li>
          <li>scrape or copy the website in a way that places an unreasonable load on it.</li>
        </ul>
        <p>
          If you believe you have found a security issue, please report it to {mail}.
        </p>
      </>
    ),
  },
  {
    id: "intellectual-property",
    title: "Intellectual property",
    body: (
      <p>
        The GTM website, including its text, design, graphics, diagrams and the RayneOps name and logo, is owned by RayneOps or its
        licensors and is protected by intellectual property laws. You may view and share pages for your own information and for
        evaluating our services. You may not otherwise copy, republish, modify or use our content, name or logo, including to suggest
        an endorsement or affiliation, without our prior written permission.
      </p>
    ),
  },
  {
    id: "third-parties",
    title: "Third-party services and links",
    body: (
      <p>
        The GTM website relies on third-party providers, described in the Privacy Policy, and links to other websites, including the
        RayneOps corporate website. We are not responsible for the content, availability or practices of websites we do not control.
        A link does not mean we endorse a third party.
      </p>
    ),
  },
  {
    id: "availability",
    title: "Availability and changes",
    body: (
      <p>
        We may change, suspend or withdraw all or part of the GTM website at any time. We do not promise that it will always be
        available, uninterrupted or free of errors.
      </p>
    ),
  },
  {
    id: "disclaimers",
    title: "Disclaimers and limitation of liability",
    body: (
      <>
        <p>
          To the extent permitted by law, the GTM website and its content are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;,
          without warranties of any kind, whether express or implied.
        </p>
        <p>
          To the extent permitted by law, RayneOps is not liable for any indirect or consequential loss, or for any loss of profits,
          revenue, business, opportunity or data, arising from your use of, or inability to use, the GTM website or reliance on its
          content.
        </p>
        <p>
          Nothing in these terms excludes or limits any liability that cannot be excluded or limited under applicable law, or affects
          any rights you have as a consumer that cannot be waived. Liability in connection with paid services is governed by the
          written agreement for those services.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms from time to time. The &ldquo;Last updated&rdquo; date at the top shows when they last changed in a
        material way. Continued use of the GTM website after an update means you accept the updated terms.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: <p>Questions about these terms can be sent to {mail}.</p>,
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      doc="terms"
      intro={
        <p>
          These terms explain the basis on which you may use the RayneOps GTM website, what its content does and does not mean, and
          how enquiries relate to any future engagement.
        </p>
      }
      summary={[
        "The website describes RayneOps GTM services and lets you send an enquiry. It sells nothing and has no accounts.",
        "Content is general information. Use cases are illustrative examples, not real clients or results.",
        "RayneOps does not promise any business outcome, such as leads, meetings or revenue.",
        "An enquiry does not create a contract. Paid work happens only under a separate written agreement.",
        "Please use the site and form lawfully, and do not try to get around its security measures.",
      ]}
      sections={sections}
    />
  );
}
