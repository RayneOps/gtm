import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage, LegalTable, type LegalSection } from "@/components/legal/legal-page";
import { LEGAL_DOCUMENTS, PRIVACY_CONTACT_EMAIL } from "@/lib/config/legal";
import { DUPLICATE_WINDOW_MINUTES, RATE_LIMIT_RECORD_MAX_MINUTES } from "@/lib/config/limits";
import { buildPageMetadata } from "@/lib/seo/metadata";

/*
 * Approved by the owner (November 2026). Claims verified against the production build on 2026-11-06:
 * no Set-Cookie header on any route (pages, 404, robots, sitemap, OG image, enquiry API), no
 * document.cookie or Web Storage use in source or client bundles, and no third-party scripts,
 * styles, fonts or frames. The E2E suite (e2e/legal.spec.ts) re-checks this on every run.
 */

export const metadata: Metadata = buildPageMetadata({
  title: "Cookie Policy",
  description:
    "The RayneOps GTM website sets no cookies and uses no analytics or advertising trackers. This policy explains what that means and how security processing differs from cookies.",
  path: LEGAL_DOCUMENTS.cookies.path,
});

const mail = <a href={`mailto:${PRIVACY_CONTACT_EMAIL}`}>{PRIVACY_CONTACT_EMAIL}</a>;

const sections: LegalSection[] = [
  {
    id: "summary",
    title: "Our current position",
    body: (
      <>
        <p>
          The RayneOps GTM website at gtm.rayneops.dev <strong>does not set cookies</strong> and does not use similar technologies to
          store information on your device.
        </p>
        <LegalTable
          caption="Cookies and similar technologies on the GTM website"
          head={["Category", "Used?", "Notes"]}
          rows={[
            ["Strictly necessary cookies", "No", "The site works without any cookies, including the enquiry form."],
            ["Analytics or performance cookies", "No", "No analytics service is installed."],
            ["Advertising or targeting cookies", "No", "No advertising networks, retargeting or social media pixels."],
            ["Functional or preference cookies", "No", "The site does not remember preferences between visits."],
            ["Local storage, session storage and similar", "No", "The site's code does not write to browser storage."],
            ["Third-party scripts or embeds", "No", "No external scripts, embedded videos, maps or widgets. Fonts are served from our own domain."],
          ]}
        />
      </>
    ),
  },
  {
    id: "what-are-cookies",
    title: "What cookies are",
    body: (
      <p>
        Cookies are small text files a website asks your browser to store on your device. They are often used to keep you signed in,
        remember preferences, measure visits or show advertising. Similar technologies include browser local storage, session storage
        and tracking pixels.
      </p>
    ),
  },
  {
    id: "security-processing",
    title: "Security processing is not a cookie",
    body: (
      <>
        <p>
          To protect the enquiry form from spam and abuse, our server processes some information when you submit it. This happens on
          our server, not on your device, and does not involve cookies:
        </p>
        <ul>
          <li>
            a one-way hash of your IP address, used to limit repeated submissions, kept for up to about {RATE_LIMIT_RECORD_MAX_MINUTES}{" "}
            minutes;
          </li>
          <li>a one-way hash of your email address and message, used to spot duplicates, kept for {DUPLICATE_WINDOW_MINUTES} minutes; and</li>
          <li>standard request information processed by our hosting provider to deliver pages and keep the service secure.</li>
        </ul>
        <p>
          The <Link href={LEGAL_DOCUMENTS.privacy.path}>Privacy Policy</Link> explains this processing in full.
        </p>
      </>
    ),
  },
  {
    id: "hosting-provider",
    title: "Our hosting provider",
    body: (
      <p>
        The site is hosted by Vercel. Our configuration does not ask Vercel to set cookies for visitors. If Vercel&apos;s automated
        security protections are activated, for example to challenge suspected malicious traffic during an attack, Vercel may set a
        strictly necessary security cookie for that purpose. We do not use it to track you.
      </p>
    ),
  },
  {
    id: "emails",
    title: "Emails",
    body: (
      <p>
        The acknowledgement email you receive after an enquiry is sent through Brevo. Depending on our account settings, transactional
        emails may contain technology that records whether the email was opened or a link was clicked. This is not a cookie on the
        GTM website. It is described in the <Link href={`${LEGAL_DOCUMENTS.privacy.path}#service-providers`}>Privacy Policy</Link>.
      </p>
    ),
  },
  {
    id: "other-websites",
    title: "Other websites",
    body: (
      <p>
        Links from the GTM website to the RayneOps corporate website or other sites take you to services with their own cookie
        practices and policies. Please read those policies when you visit them.
      </p>
    ),
  },
  {
    id: "no-banner",
    title: "Why there is no cookie banner",
    body: (
      <p>
        Cookie consent banners are used to ask permission before setting non-essential cookies. Because the GTM website sets none,
        there is nothing to consent to, so we do not show one. If we add analytics or any other non-essential cookie or tracking
        technology in future, we will update this policy first and, where the law requires it, ask for your consent before using it.
      </p>
    ),
  },
  {
    id: "managing-cookies",
    title: "Managing cookies in your browser",
    body: (
      <p>
        Most browsers let you view, block and delete cookies through their settings. Blocking cookies will not affect your use of the
        GTM website, because it does not depend on them.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We will update this policy if the way the GTM website uses cookies or similar technologies changes. The &ldquo;Last updated&rdquo;
        date at the top shows when it last changed in a material way.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: <p>Questions about this policy can be sent to {mail}.</p>,
  },
];

export default function CookiesPage() {
  return (
    <LegalPage
      doc="cookies"
      intro={<p>This policy explains how the RayneOps GTM website uses cookies and similar technologies. The short answer is that it does not.</p>}
      summary={[
        "The GTM website sets no cookies of any kind.",
        "There are no analytics, advertising trackers, social media pixels or third-party scripts.",
        "Spam and abuse protection runs on our server and does not store anything on your device.",
        "If that ever changes, we will update this policy first and ask for consent where required.",
      ]}
      sections={sections}
    />
  );
}
