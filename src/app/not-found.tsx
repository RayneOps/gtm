import type { Metadata } from "next";

import { Button } from "@/components/ui/button";
import { CONTACT_HREF } from "@/lib/data/site-content";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="container-page py-24 sm:py-32">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-fg sm:text-5xl">This page does not exist</h1>
      <p className="mt-4 max-w-xl text-lg text-fg-muted">The link may be out of date. These pages are a good place to continue.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button href="/">Go to the homepage</Button>
        <Button href="/services" variant="secondary">
          Explore Services
        </Button>
        <Button href={CONTACT_HREF} variant="ghost">
          Contact us
        </Button>
      </div>
    </section>
  );
}
