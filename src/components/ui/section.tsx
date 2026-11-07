import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Section({
  id,
  children,
  className,
  tone = "default",
  labelledBy,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  tone?: "default" | "surface" | "dark";
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        "border-b border-border",
        tone === "surface" && "bg-surface",
        tone === "dark" && "theme-obsidian bg-bg text-fg",
        className,
      )}
    >
      <div className="container-page py-16 sm:py-24">{children}</div>
    </section>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  level = 2,
  className,
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  level?: 1 | 2;
  className?: string;
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <Heading
        id={id}
        className={cn(
          "balance-text font-display font-semibold tracking-tight text-fg",
          eyebrow && "mt-3",
          level === 1 ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl",
        )}
      >
        {title}
      </Heading>
      {description ? <div className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">{description}</div> : null}
    </div>
  );
}
