import { ArrowRight, Check, Minus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { SystemMap } from "@/components/marketing/system-map";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/ui/cta-band";
import { Faq } from "@/components/ui/faq";
import { Section, SectionHeading } from "@/components/ui/section";
import { PROCESS } from "@/lib/data/process";
import { SERVICE_GROUPS, servicesByGroup } from "@/lib/data/services";
import { AUDIENCES, CONTACT_HREF, HOME_FAQ, INTEGRATION_CATEGORIES, PRIMARY_CTA, PROBLEMS } from "@/lib/data/site-content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { faqSchema } from "@/lib/seo/schema";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Go-to-market systems and implementation for B2B firms",
    description:
      "RayneOps GTM helps B2B service businesses and professional services firms define who to target, build research, qualification, outreach and CRM workflows, and measure pipeline against agreed metrics.",
    path: "/",
  }),
  title: { absolute: "RayneOps GTM — Go-to-market systems and implementation for B2B firms" },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={faqSchema(HOME_FAQ)} />

      {/* Hero */}
      <section className="theme-obsidian relative overflow-hidden border-b border-border bg-bg text-fg">
        <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
        <div className="container-page relative grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow">RayneOps GTM · Systems and implementation</p>
            <h1 className="balance-text mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
              Build the system behind your pipeline.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-fg-muted">
              We help B2B service businesses and professional services firms decide who to pursue, set up the research, qualification,
              outreach and CRM workflows to reach them, and measure what happens next.
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-fg-muted">
              Implementation first. Managed operations if you want us to keep it running.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button href={CONTACT_HREF} size="lg">
                {PRIMARY_CTA}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Button>
              <Button href="/services" variant="secondary" size="lg">
                Explore Services
              </Button>
            </div>
          </div>
          <SystemMap />
        </div>
      </section>

      {/* Problems */}
      <Section labelledBy="problems-heading">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            id="problems-heading"
            eyebrow="Problems we address"
            title="Most pipelines fail in the gaps between steps"
            description="The issue is rarely effort. It is that targeting, outreach, follow-up and reporting are not connected, so work leaks out between them."
          />
          <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
            {PROBLEMS.map((problem, index) => (
              <li key={problem.title} className={`reveal bg-surface p-6 ${index === PROBLEMS.length - 1 ? "sm:col-span-2" : ""}`}>
                <h3 className="font-display text-base font-semibold text-fg">{problem.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{problem.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Services overview */}
      <Section tone="surface" labelledBy="services-heading">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="services-heading"
            eyebrow="What we do"
            title="From a defined market to a measured pipeline"
            description="Eight services in three groups. Most engagements combine a few, scoped to what you actually need."
          />
          <Link href="/services" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent hover:underline">
            All services <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {SERVICE_GROUPS.map((group) => (
            <article key={group.id} className="reveal flex flex-col rounded-2xl border border-border bg-bg p-6 sm:p-7">
              <p className="font-display text-xs font-semibold tracking-wide text-accent">{group.label}</p>
              <h3 className="mt-3 font-display text-xl font-semibold text-fg">{group.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{group.description}</p>
              <ul className="mt-6 space-y-2 border-t border-border pt-5">
                {servicesByGroup(group.id).map((service) => (
                  <li key={service.id}>
                    <Link href={`/services#${service.id}`} className="group flex items-center justify-between gap-3 text-sm font-medium text-fg hover:text-accent">
                      {service.name}
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Section>

      {/* How engagement works */}
      <Section labelledBy="process-heading">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="process-heading"
            eyebrow="How engagement works"
            title="Six stages, each ending in a decision you make"
            description="Nothing is built before a scope is agreed, and nothing is handed over until it has been tested with your team."
          />
          <Link href="/how-we-work" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent hover:underline">
            How we work <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {PROCESS.map((stage, index) => (
            <li key={stage.id} className="reveal bg-surface p-6">
              <span className="font-display text-sm font-semibold text-accent">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 font-display text-lg font-semibold text-fg">{stage.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{stage.summary}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Systems and integrations */}
      <Section tone="dark" labelledBy="systems-heading">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <SectionHeading
              id="systems-heading"
              eyebrow="Systems and integrations"
              title="Built on the tools you already own"
              description="We work across the categories below and prefer to build on what you already pay for. Specific tool fit is confirmed during the assessment, before anything is scoped."
            />
            <p className="mt-6 text-sm leading-relaxed text-fg-muted">Configuration happens in accounts your business owns, so the system stays yours.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {INTEGRATION_CATEGORIES.map((category) => (
              <li key={category.name} className="reveal rounded-xl border border-border bg-surface p-5">
                <h3 className="font-display text-sm font-semibold text-fg">{category.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{category.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Who it is for */}
      <Section labelledBy="audience-heading">
        <SectionHeading
          id="audience-heading"
          eyebrow="Who it is for"
          title="Built for firms that sell expertise to other businesses"
          description="Our main focus is B2B service businesses and professional services firms. We also work with technology companies and startups that already have an offer people pay for."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            {AUDIENCES.primary.map((audience) => (
              <article key={audience.name} className="reveal rounded-2xl border border-accent-soft-border bg-accent-soft p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent-strong">Main focus</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-fg">{audience.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{audience.body}</p>
              </article>
            ))}
            {AUDIENCES.secondary.map((audience) => (
              <article key={audience.name} className="reveal rounded-2xl border border-border bg-surface p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">Also a fit</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-fg">{audience.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{audience.body}</p>
              </article>
            ))}
          </div>
          <aside aria-labelledby="not-fit-heading" className="rounded-2xl border border-dashed border-border-strong p-6">
            <h3 id="not-fit-heading" className="font-display text-lg font-semibold text-fg">
              Probably not a fit if
            </h3>
            <ul className="mt-4 space-y-3">
              {AUDIENCES.notFit.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-fg-muted">
                  <Minus aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-border pt-5">
              <p className="text-sm font-medium text-fg">What you can expect from us</p>
              <ul className="mt-3 space-y-2">
                {["A scope agreed before work starts", "Measures agreed in advance", "Systems in accounts you own"].map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-fg-muted">
                    <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
        <p className="mt-10 text-sm text-fg-muted">
          Want to see what an engagement might look like?{" "}
          <Link href="/use-cases" className="font-medium text-accent hover:underline">
            Read illustrative use cases
          </Link>
          .
        </p>
      </Section>

      {/* FAQ */}
      <Section tone="surface" labelledBy="faq-heading">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading id="faq-heading" eyebrow="Questions" title="Frequently asked" description="Plain answers about scope, ownership and what we do not promise." />
          <Faq items={HOME_FAQ} />
        </div>
      </Section>

      <CtaBand secondary={{ label: "Explore Services", href: "/services" }} />
    </>
  );
}
