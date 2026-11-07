"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { PRIMARY_NAV } from "@/lib/data/site-content";
import { cn } from "@/lib/utils";

export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-8">
      {PRIMARY_NAV.map((link) => {
        const active = pathname === link.href;
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative text-sm font-medium transition-colors hover:text-fg",
                active
                  ? "text-fg after:absolute after:-bottom-[22px] after:left-0 after:h-0.5 after:w-full after:bg-accent"
                  : "text-fg-muted",
              )}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
