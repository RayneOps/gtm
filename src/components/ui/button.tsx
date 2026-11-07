import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50";

const variants = {
  primary: "bg-accent text-accent-fg hover:bg-accent-hover",
  secondary: "border border-border-strong text-fg hover:border-accent hover:text-accent",
  ghost: "text-fg-muted hover:text-fg",
} as const;

const sizes = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
} as const;

export function buttonClasses(variant: keyof typeof variants = "primary", size: keyof typeof sizes = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type CommonProps = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
  children: ReactNode;
};

type LinkButtonProps = CommonProps & { href: string; external?: boolean; onClick?: () => void };
type NativeButtonProps = CommonProps & { href?: undefined; type?: "button" | "submit"; disabled?: boolean; onClick?: () => void };

export function Button(props: LinkButtonProps | NativeButtonProps) {
  const classes = buttonClasses(props.variant, props.size, props.className);
  if (props.href !== undefined) {
    if (props.external) {
      return (
        <a href={props.href} className={classes} target="_blank" rel="noopener noreferrer" onClick={props.onClick}>
          {props.children}
        </a>
      );
    }
    return (
      <Link href={props.href} className={classes} onClick={props.onClick}>
        {props.children}
      </Link>
    );
  }
  return (
    <button type={props.type ?? "button"} disabled={props.disabled} className={classes} onClick={props.onClick}>
      {props.children}
    </button>
  );
}
