import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";

import { PageHero } from "@/components/layout/page-hero";
import { CtaBand } from "@/components/ui/cta-band";
import { Section, SectionHeading } from "@/components/ui/section";
import { PARENT_TAGLINE, corporateLinks } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "About RayneOps GTM",
  description:
    "RayneOps GTM is the go-to-market systems and implementation practice of RayneOps, an AI technology business working across GTM systems, intelligent automation, software products and autonomous aerial engineering.",
  path: "/about",
});

const PRINCIPLES = [
  {
    title: "Structure before tools",
    body: "We agree who you are targeting and how you will measure progress before configuring anything. Tools come after decisions.",
  },
  {
    title: "Your systems, your data",
    body: "We build in accounts your business owns and document what we build, so the system stays usable after we leave.",
  },
  {
    title: "Approval points, not autopilot",
    body: "Automation and AI-assisted steps run inside rules you set. Anything sent in your name goes through approval you control.",
  },
  {
    title: "Honest measurement",
    body: "We report what was measured against what was agreed. We do not round up, estimate results or promise outcomes.",
  },
];

const AREAS = [
  { name: "GTM systems and services", note: "This website", current: true },
  { name: "Intelligent automation", note: "AI automation services", href: corporateLinks.solutions },
  { name: "Software products", note: "Products in development", href: `${corporateLinks.home}/products` },
  { name: "Autonomous aerial engineering", note: "Aeryn Systems, by RayneOps", href: `${corporateLinks.home}/aeryn` },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        crumb="About"
        path="/about"
        eyebrow="About"
        title="The go-to-market practice of RayneOps."
        description={
          <p>
            RayneOps GTM designs and implements the systems B2B firms use to find, reach and follow up with the right customers, and to measure the
            result.
          </p>
        }
      />

      <Section labelledBy="parent-heading">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading id="parent-heading" eyebrow="Part of RayneOps" title="One brand, four areas of work" />
            <div className="prose-gtm mt-6 text-base leading-relaxed text-fg-muted">
              <p>
                RayneOps is an AI technology business operating across go-to-market systems, intelligent automation, software products and
                autonomous aerial engineering.
              </p>
              <p>
                RayneOps GTM is its commercial go-to-market practice. It has its own website because its buyers, services and conversations are
                different from the rest of RayneOps: this is where B2B firms come to discuss how they win work.
              </p>
              <p>
                The practice draws on the wider RayneOps team&apos;s engineering and automation experience where it is useful, and keeps the focus on
                practical systems your team can run.
              </p>
            </div>
            <p className="mt-8 font-display text-lg font-medium text-fg">{PARENT_TAGLINE}</p>
          </div>
          <ul className="grid content-start gap-3">
            {AREAS.map((area) => (
              <li key={area.name}>
                {area.current ? (
                  <div className="flex items-center justify-between rounded-xl border border-accent bg-accent-soft p-5">
                    <div>
                      <p className="font-display font-semibold text-fg">{area.name}</p>
                      <p className="mt-0.5 text-sm text-fg-muted">{area.note}</p>
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-accent-strong">You are here</span>
                  </div>
                ) : (
                  <a href={area.href} className="group flex items-center justify-between rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent">
                    <div>
                      <p className="font-display font-semibold text-fg">{area.name}</p>
                      <p className="mt-0.5 text-sm text-fg-muted">{area.note}, on rayneops.dev</p>
                    </div>
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4 text-fg-subtle group-hover:text-accent" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="surface" labelledBy="principles-heading">
        <SectionHeading id="principles-heading" eyebrow="How we operate" title="Four working principles" />
        <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
          {PRINCIPLES.map((principle) => (
            <li key={principle.title} className="reveal bg-bg p-6 sm:p-8">
              <h3 className="font-display text-lg font-semibold text-fg">{principle.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{principle.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="transparency-heading">
        <div className="grid gap-10 lg:grid-cols-2">
          <SectionHeading
            id="transparency-heading"
            eyebrow="What you will not find here"
            title="No testimonials, logos or invented results"
            description="This site does not show client logos, testimonials or case studies. When we publish delivered work, it will be with the client's permission and clearly labelled as such."
          />
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <h3 className="font-display text-lg font-semibold text-fg">On software</h3>
            <p className="mt-3 text-sm leading-relaxed text-fg-muted">
              RayneOps GTM is a service. A self-service RayneOps GTM platform is a possible future direction, and it is not available for signup or
              purchase. If that changes, it will be announced on{" "}
              <a href={corporateLinks.insights} className="text-accent underline underline-offset-2">
                RayneOps Insights
              </a>
              .
            </p>
          </div>
        </div>
      </Section>

      <CtaBand secondary={{ label: "Explore Services", href: "/services" }} />
    </>
  );
}
