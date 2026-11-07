import { Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHero } from "@/components/layout/page-hero";
import { CtaBand } from "@/components/ui/cta-band";
import { IllustrativeBadge } from "@/components/ui/illustrative-badge";
import { Section } from "@/components/ui/section";
import { SERVICES } from "@/lib/data/services";
import { USE_CASES } from "@/lib/data/use-cases";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Illustrative GTM use cases",
  description:
    "Example GTM workflows for B2B service businesses, professional services firms and technology companies. Illustrative scenarios, not client case studies.",
  path: "/use-cases",
});

const serviceName = (id: string) => SERVICES.find((service) => service.id === id)?.name ?? id;

export default function UseCasesPage() {
  return (
    <>
      <PageHero
        crumb="Use cases"
        path="/use-cases"
        eyebrow="Use cases"
        title="What an engagement could look like."
        description={<p>Five common situations, and how a GTM engagement might approach each one.</p>}
      >
        <div role="note" className="mt-8 flex max-w-2xl gap-3 rounded-xl border border-warning/40 bg-warning-soft p-4 text-sm leading-relaxed text-fg">
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <p>
            <strong className="font-semibold">These are illustrative scenarios, not client case studies.</strong> They describe example workflows.
            They do not describe delivered projects, real clients or achieved results.
          </p>
        </div>
      </PageHero>

      <Section labelledBy="use-cases-heading">
        <h2 id="use-cases-heading" className="sr-only">
          Illustrative scenarios
        </h2>
        <div className="space-y-8">
          {USE_CASES.map((useCase) => (
            <article key={useCase.id} id={useCase.id} aria-labelledby={`${useCase.id}-title`} className="reveal scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-surface">
              <header className="flex flex-col gap-3 border-b border-border px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                <p className="text-sm font-medium text-fg-muted">{useCase.audience}</p>
                <IllustrativeBadge />
              </header>
              <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_1fr]">
                <div>
                  <h3 id={`${useCase.id}-title`} className="font-display text-2xl font-semibold tracking-tight text-fg">
                    {useCase.title}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-fg-muted">{useCase.situation}</p>
                  <div className="mt-6">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">Relevant services</h4>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {useCase.services.map((id) => (
                        <li key={id}>
                          <Link href={`/services#${id}`} className="inline-block rounded-md border border-border-strong px-2.5 py-1 text-xs text-fg-muted hover:border-accent hover:text-accent">
                            {serviceName(id)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold text-fg">An example approach</h4>
                    <ol className="mt-3 space-y-2.5">
                      {useCase.approach.map((step, index) => (
                        <li key={step} className="flex gap-3 text-sm leading-relaxed text-fg-muted">
                          <span className="font-display text-xs font-semibold text-accent">{index + 1}.</span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="rounded-xl border border-border bg-bg p-5">
                    <h4 className="text-sm font-semibold text-fg">What would be measured</h4>
                    <p className="mt-1 text-xs text-fg-subtle">Measures would be agreed before work starts. No results are implied.</p>
                    <ul className="mt-3 space-y-1.5">
                      {useCase.measures.map((measure) => (
                        <li key={measure} className="text-sm text-fg-muted">
                          {measure}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <CtaBand title="Recognize your situation?" description="Describe it in a few sentences. We will reply with an honest view of whether, and how, we could help." secondary={{ label: "How we work", href: "/how-we-work" }} />
    </>
  );
}
