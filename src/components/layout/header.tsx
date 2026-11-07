import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLinks } from "@/components/layout/nav-links";
import { Button } from "@/components/ui/button";
import { CONTACT_HREF, PRIMARY_CTA } from "@/lib/data/site-content";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <Link href="/" className="shrink-0">
          <Logo />
          <span className="sr-only"> home</span>
        </Link>
        <nav aria-label="Primary" className="hidden lg:block">
          <NavLinks />
        </nav>
        <div className="flex items-center gap-3">
          <Button href={CONTACT_HREF} size="sm" className="hidden sm:inline-flex">
            {PRIMARY_CTA}
          </Button>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
