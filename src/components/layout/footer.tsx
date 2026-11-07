import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/layout/logo";
import { LEGAL_DOCUMENTS } from "@/lib/config/legal";
import { FALLBACK_EMAIL, PARENT_TAGLINE, corporateLinks } from "@/lib/config/site";
import { CONTACT_HREF, PRIMARY_NAV } from "@/lib/data/site-content";

const RAYNEOPS_LINKS = [
  { label: "RayneOps", href: corporateLinks.home },
  { label: "About RayneOps", href: corporateLinks.company },
  { label: "RayneOps Insights", href: corporateLinks.insights },
  { label: "AI Automation services", href: corporateLinks.solutions },
];

/** This site's own legal documents. Nothing here depends on rayneops.dev. */
const LEGAL_LINKS = [
  { label: LEGAL_DOCUMENTS.privacy.title, href: LEGAL_DOCUMENTS.privacy.path },
  { label: LEGAL_DOCUMENTS.terms.title, href: LEGAL_DOCUMENTS.terms.path },
  { label: LEGAL_DOCUMENTS.cookies.title, href: LEGAL_DOCUMENTS.cookies.path },
  { label: "Privacy requests", href: `${LEGAL_DOCUMENTS.privacy.path}#your-rights` },
];

// Underlined at rest so links are identifiable without relying on colour (WCAG 1.4.1).
const linkClass =
  "text-fg-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-fg hover:decoration-current";

function Column({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-fg">{heading}</h2>
      <ul className="mt-4 space-y-3 text-sm">{children}</ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-page py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-fg-muted">
              The go-to-market systems and implementation practice of RayneOps, an AI technology business.
            </p>
            <p className="mt-4 text-sm">
              <a href={`mailto:${FALLBACK_EMAIL}`} className={linkClass}>
                {FALLBACK_EMAIL}
              </a>
            </p>
          </div>
          <Column heading="RayneOps GTM">
            {[...PRIMARY_NAV, { label: "Contact", href: CONTACT_HREF }].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </Column>
          <Column heading="RayneOps">
            {RAYNEOPS_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={`${linkClass} inline-flex items-center gap-1`}>
                  {link.label}
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  <span className="sr-only">(rayneops.dev)</span>
                </a>
              </li>
            ))}
          </Column>
          <Column heading="Legal">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </Column>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-8 text-sm text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 RayneOps. All rights reserved.</p>
          <p>{PARENT_TAGLINE}</p>
        </div>
      </div>
    </footer>
  );
}
