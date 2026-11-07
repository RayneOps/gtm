import { ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHero } from "@/components/layout/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/ui/cta-band";
import { Section, SectionHeading } from "@/components/ui/section";
import { ENGAGEMENT_MODELS, SERVICES, SERVICE_GROUPS, servicesByGroup } from "@/lib/data/services";
import { CONTACT_HREF } from "@/lib/data/site-content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { servicesSchema } from "@/lib/seo/schema";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildPageMetadata({
  title: "GTM services",
  description:
    "GTM strategy, market research and segmentation, prospecting workflows, lead qualification, outreach design, CRM setup and integration, pipeline reporting and managed GTM operations.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={servicesSchema(SERVICES)} />
      <PageHero
        crumb="Services"
        path="/services"
        eyebrow="GTM services"
        title="Plan it, build it, then measure it."
        description={
          <p>
            Eight services that cover the path from deciding who to target to seeing what your pipeline is doing. Every engagement is scoped
            individually; not every service applies to every business.
          </p>
        }
      >
        <nav aria-label="Service groups" className="mt-10 flex flex-wrap gap-2">
          {SERVICE_GROUPS.map((group) => (
            <a
              key={group.id}
              href={`#${group.id}`}
              className="rounded-full border border-border-strong px-4 py-2 text-sm text-fg-muted transition-colors hover:border-accent hover:text-fg"
            >
              {group.label}
            </a>
          ))}
          <a href="#engagement-models" className="rounded-full border border-border-strong px-4 py-2 text-sm text-fg-muted transition-colors hover:border-accent hover:text-fg">
            Engagement models
          </a>
        </nav>
      </PageHero>

      {SERVICE_GROUPS.map((group, groupIndex) => (
        <Section key={group.id} id={group.id} tone={groupIndex % 2 === 1 ? "surface" : "default"} labelledBy={`${group.id}-heading`}>
          <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHeading id={`${group.id}-heading`} eyebrow={group.label} title={group.title} description={group.description} />
            </div>
            <div className="space-y-6">
              {servicesByGroup(group.id).map((service) => (
                <article
                  key={service.id}
                  id={service.id}
                  className={cn(
                    "reveal scroll-mt-24 rounded-2xl border border-border p-6 sm:p-8",
                    groupIndex % 2 === 1 ? "bg-bg" : "bg-surface",
                    service.id === "managed-operations" && "border-accent-soft-border",
                  )}
                >
                  {service.id === "managed-operations" ? (
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-accent">Additional engagement model</p>
                  ) : null}
                  <h3 className="font-display text-xl font-semibold text-fg sm:text-2xl">{service.name}</h3>
                  <p className="mt-3 text-base leading-relaxed text-fg-muted">{service.summary}</p>
                  <div className="mt-6 grid gap-6 border-t border-border pt-6 sm:grid-cols-[1.4fr_1fr]">
                    <div>
                      <h4 className="text-sm font-semibold text-fg">What it can include</h4>
                      <ul className="mt-3 space-y-2.5">
                        {service.includes.map((item) => (
                          <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-fg-muted">
                            <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-fg">Typical outputs</h4>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {service.outputs.map((output) => (
                          <li key={output} className="rounded-md border border-border-strong px-2.5 py-1 text-xs text-fg-muted">
                            {output}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Section>
      ))}

      <Section id="engagement-models" labelledBy="models-heading">
        <SectionHeading
          id="models-heading"
          eyebrow="Engagement models"
          title="Three ways to work together"
          description="Implementation is where most engagements start. Advisory and managed operations sit either side of it."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {ENGAGEMENT_MODELS.map((model) => {
            const primary = "primary" in model && model.primary;
            return (
              <article
                key={model.name}
                className={cn("reveal flex flex-col rounded-2xl border p-6 sm:p-7", primary ? "border-accent bg-accent-soft" : "border-border bg-surface")}
              >
                {primary ? <p className="text-xs font-semibold uppercase tracking-wider text-accent-strong">Where most engagements start</p> : null}
                <h3 className={cn("font-display text-xl font-semibold text-fg", primary && "mt-2")}>{model.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-fg-muted">{model.description}</p>
                <p className="mt-auto border-t border-border pt-4 text-sm text-fg">
                  <span className="text-fg-subtle">Good fit when: </span>
                  {model.fit}
                </p>
              </article>
            );
          })}
        </div>
        <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-relaxed text-fg-muted">
            Not sure which services you need? That is what discovery is for. Pricing is set per engagement after scoping; there are no fixed packages.
          </p>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <Button href={CONTACT_HREF}>Request a consultation</Button>
            <Link href="/how-we-work" className="inline-flex items-center justify-center gap-1.5 px-2 text-sm font-medium text-accent hover:underline">
              See the process <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </Section>

      <Section tone="dark" labelledBy="platform-heading">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">On the roadmap</p>
            <h2 id="platform-heading" className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              A RayneOps GTM platform is a future possibility, not a product today
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-fg-muted sm:text-base">
            RayneOps may develop its own GTM software in future. It is not available, and there is no signup, subscription or demo. Everything on
            this site is delivered as a service, using established tools and selective custom engineering where it is justified.
          </p>
        </div>
      </Section>

      <CtaBand title="Find out which services fit your business" secondary={{ label: "Read use cases", href: "/use-cases" }} />
    </>
  );
}
