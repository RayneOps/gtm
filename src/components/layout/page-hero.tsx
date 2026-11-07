import type { ReactNode } from "react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";

/** Dark hero band for inner pages, with breadcrumbs and the page's single <h1>. */
export function PageHero({
  eyebrow,
  title,
  description,
  crumb,
  path,
  children,
}: {
  eyebrow: string;
  title: string;
  description: ReactNode;
  crumb: string;
  path: string;
  children?: ReactNode;
}) {
  return (
    <section className="theme-obsidian relative overflow-hidden border-b border-border bg-bg text-fg">
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div className="container-page relative py-14 sm:py-20">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: crumb, href: path },
          ]}
        />
        <p className="eyebrow mt-10">{eyebrow}</p>
        <h1 className="balance-text mt-4 max-w-3xl font-display text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <div className="mt-6 max-w-2xl text-lg leading-relaxed text-fg-muted">{description}</div>
        {children}
      </div>
    </section>
  );
}
