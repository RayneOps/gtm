import { Check, X } from "lucide-react";
import type { Metadata } from "next";

import { PageHero } from "@/components/layout/page-hero";
import { CtaBand } from "@/components/ui/cta-band";
import { Section, SectionHeading } from "@/components/ui/section";
import { CLIENT_RESPONSIBILITIES, PROCESS, WE_WILL_NOT } from "@/lib/data/process";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "How we work",
  description:
    "The RayneOps GTM delivery process: discovery, workflow and GTM assessment, a proposed implementation scope, system setup and integration, testing and handover, and optional ongoing support.",
  path: "/how-we-work",
});

export default function HowWeWorkPage() {
  return (
    <>
      <PageHero
        crumb="How we work"
        path="/how-we-work"
        eyebrow="Delivery process"
        title="A process with a decision at every stage."
        description={
          <p>
            Six stages from first conversation to a system your team runs. Each ends with something you can review, and a decision that is yours to
            make, including the decision to stop.
          </p>
        }
      />

      <Section labelledBy="stages-heading">
        <h2 id="stages-heading" className="sr-only">
          The six stages
        </h2>
        <ol className="relative">
          {PROCESS.map((stage, index) => (
            <li key={stage.id} id={stage.id} className="reveal relative grid scroll-mt-24 gap-6 pb-14 pl-14 last:pb-0 sm:pl-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
              {/* Rail and node */}
              {index < PROCESS.length - 1 ? (
                <span aria-hidden="true" className="signal-line absolute bottom-0 left-[1.15rem] top-11 w-px sm:left-[1.4rem]" />
              ) : null}
              <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-xl border border-border-strong bg-surface font-display text-sm font-semibold text-accent sm:h-12 sm:w-12">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div>
                <h3 className="font-display text-2xl font-semibold tracking-tight text-fg">{stage.name}</h3>
                <p className="mt-3 text-base leading-relaxed text-fg-muted">{stage.summary}</p>
              </div>
              <div className="rounded-2xl border border-border bg-surface p-6">
                <h4 className="text-sm font-semibold text-fg">What happens</h4>
                <ul className="mt-3 space-y-2">
                  {stage.activities.map((activity) => (
                    <li key={activity} className="flex gap-2.5 text-sm text-fg-muted">
                      <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                      {activity}
                    </li>
                  ))}
                </ul>
                <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-fg-subtle">You receive</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-fg">{stage.outcome}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-accent">Your decision</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-fg">{stage.decision}</dd>
                  </div>
                </dl>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="surface" labelledBy="responsibilities-heading">
        <SectionHeading
          id="responsibilities-heading"
          eyebrow="Working together"
          title="What each side brings"
          description="GTM systems only work when someone on your side owns them. These expectations are set out in every scope."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8">
            <h3 className="font-display text-lg font-semibold text-fg">What we need from you</h3>
            <ul className="mt-5 space-y-3">
              {CLIENT_RESPONSIBILITIES.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-fg-muted">
                  <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-bg p-6 sm:p-8">
            <h3 className="font-display text-lg font-semibold text-fg">What we will not do</h3>
            <ul className="mt-5 space-y-3">
              {WE_WILL_NOT.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-fg-muted">
                  <X aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-error" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <CtaBand title="Start with a discovery conversation" description="Tell us what you sell and where the process breaks down. If we are not the right fit, we will say so." secondary={{ label: "Explore Services", href: "/services" }} />
    </>
  );
}
