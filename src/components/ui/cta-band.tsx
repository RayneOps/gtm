import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CONTACT_HREF, PRIMARY_CTA } from "@/lib/data/site-content";

export function CtaBand({
  title = "Tell us where your go-to-market process breaks down",
  description = "Share a few details about your business and the challenge. We will reply by email, and if it looks like a fit, suggest a short discovery conversation.",
  secondary,
}: {
  title?: string;
  description?: string;
  secondary?: { label: string; href: string };
}) {
  return (
    <section aria-labelledby="cta-heading" className="theme-obsidian bg-bg text-fg">
      <div className="container-page grid gap-10 py-20 sm:py-24 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <p className="eyebrow">Next step</p>
          <h2 id="cta-heading" className="balance-text mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-fg-muted sm:text-lg">{description}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
          <Button href={CONTACT_HREF} size="lg">
            {PRIMARY_CTA}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Button>
          {secondary ? (
            <Button href={secondary.href} variant="secondary" size="lg">
              {secondary.label}
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
