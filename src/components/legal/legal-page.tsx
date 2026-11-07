import Link from "next/link";
import type { ReactNode } from "react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { LEGAL_DOCUMENTS } from "@/lib/config/legal";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

type DocKey = keyof typeof LEGAL_DOCUMENTS;

/**
 * Shared layout for the three legal documents: one h1, an "at a glance" summary, a table of
 * contents and anchored h2 sections. Readable measure (~70ch) and generous line height.
 */
export function LegalPage({
  doc,
  intro,
  summary,
  sections,
}: {
  doc: DocKey;
  intro: ReactNode;
  summary: string[];
  sections: LegalSection[];
}) {
  const meta = LEGAL_DOCUMENTS[doc];
  const others = (Object.keys(LEGAL_DOCUMENTS) as DocKey[]).filter((key) => key !== doc);

  return (
    <article className="border-b border-border">
      <header className="border-b border-border bg-surface">
        <div className="container-page py-12 sm:py-16">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: meta.title, href: meta.path },
            ]}
          />
          <p className="eyebrow mt-10">Legal</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-fg sm:text-5xl">{meta.title}</h1>
          <p className="mt-4 text-sm text-fg-muted">
            Last updated: <time dateTime={meta.version}>{meta.updated}</time>
          </p>
          <div className="mt-6 max-w-3xl text-base leading-relaxed text-fg-muted">{intro}</div>
        </div>
      </header>

      <div className="container-page grid gap-12 py-12 sm:py-16 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav aria-labelledby="toc-heading">
            <h2 id="toc-heading" className="text-sm font-semibold text-fg">
              On this page
            </h2>
            <ol className="mt-3 space-y-2 text-sm">
              {sections.map((section, index) => (
                <li key={section.id} className="flex gap-2">
                  <span className="w-5 shrink-0 text-fg-subtle">{index + 1}.</span>
                  <a href={`#${section.id}`} className="text-fg-muted underline decoration-border-strong underline-offset-4 hover:text-fg">
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="mt-8 border-t border-border pt-6">
            <h2 className="text-sm font-semibold text-fg">Related</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {others.map((key) => (
                <li key={key}>
                  <Link href={LEGAL_DOCUMENTS[key].path} className="text-fg-muted underline decoration-border-strong underline-offset-4 hover:text-fg">
                    {LEGAL_DOCUMENTS[key].title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="min-w-0 max-w-3xl">
          <section aria-labelledby="summary-heading" className="rounded-2xl border border-border bg-surface p-6 sm:p-7">
            <h2 id="summary-heading" className="font-display text-lg font-semibold text-fg">
              At a glance
            </h2>
            <ul className="mt-4 space-y-2.5">
              {summary.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-fg-muted">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-fg-subtle">This summary is for convenience. The full text below is what applies.</p>
          </section>

          <div className="legal-prose mt-12">
            {sections.map((section, index) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className="scroll-mt-24">
                <h2 id={`${section.id}-heading`}>
                  <span className="text-fg-subtle">{index + 1}.</span> {section.title}
                </h2>
                {section.body}
              </section>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Accessible, horizontally scrollable table for legal content on small screens. */
export function LegalTable({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="legal-table" role="region" aria-label={caption} tabIndex={0}>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th key={cellIndex} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={cellIndex}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
