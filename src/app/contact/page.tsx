import { Mail } from "lucide-react";
import type { Metadata } from "next";

import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { FALLBACK_EMAIL, corporateLinks } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Discuss your GTM needs",
  description:
    "Send RayneOps GTM a project enquiry. Tell us about your business and your main go-to-market challenge, and we will reply by email.",
  path: "/contact",
});

const NEXT_STEPS = [
  { title: "We read it", body: "A person on the RayneOps team reviews every enquiry. Nothing is auto-qualified." },
  { title: "We reply by email", body: "You will hear back at the address you give, with questions or a suggested next step." },
  { title: "Discovery, if it fits", body: "A short conversation about your offer, market and tools. No obligation, and no fixed packages." },
];

export default function ContactPage() {
  return (
    <>
      <section className="border-b border-border">
        <div className="container-page grid gap-12 py-12 sm:py-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Contact", href: "/contact" },
              ]}
            />
            <p className="eyebrow mt-10">Project enquiry</p>
            <h1 className="balance-text mt-4 font-display text-4xl font-semibold tracking-tight text-fg sm:text-5xl">Discuss your GTM needs</h1>
            <p className="mt-5 text-lg leading-relaxed text-fg-muted">
              A few details about your business and the problem are enough to start. It takes about three minutes.
            </p>

            <ol className="mt-10 space-y-5">
              {NEXT_STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-surface font-display text-xs font-semibold text-accent">
                    {index + 1}
                  </span>
                  <div>
                    <h2 className="font-display text-base font-semibold text-fg">{step.title}</h2>
                    <p className="mt-1 text-sm leading-relaxed text-fg-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-10 rounded-xl border border-border bg-surface p-5">
              <p className="flex items-center gap-2 text-sm font-medium text-fg">
                <Mail aria-hidden="true" className="h-4 w-4 text-accent" /> Prefer email?
              </p>
              <p className="mt-1.5 text-sm text-fg-muted">
                Write to{" "}
                <a href={`mailto:${FALLBACK_EMAIL}`} className="text-accent underline underline-offset-2">
                  {FALLBACK_EMAIL}
                </a>
                .
              </p>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-fg-subtle">
              Submitting this form does not subscribe you to anything. For RayneOps news and articles, visit{" "}
              <a href={corporateLinks.insights} className="underline underline-offset-2 hover:text-fg">
                RayneOps Insights
              </a>
              .
            </p>
          </div>

          <div className="app-window rounded-2xl p-6 sm:p-8">
            <h2 id="enquiry-form-title" className="font-display text-xl font-semibold text-fg">
              Project enquiry
            </h2>
            <div className="mt-6">
              <EnquiryForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
