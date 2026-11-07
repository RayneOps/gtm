import { afterEach, describe, expect, it, vi } from "vitest";

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { PUBLIC_ROUTES } from "@/lib/data/routes";

import { buildPageMetadata } from "./metadata";
import { faqSchema, organizationSchema, serializeJsonLd } from "./schema";

afterEach(() => vi.unstubAllEnvs());

describe("metadata", () => {
  it("builds absolute canonicals under gtm.rayneops.dev in production", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://gtm.rayneops.dev");
    const metadata = buildPageMetadata({ title: "Services", description: "d", path: "/services" });
    expect(metadata.alternates?.canonical).toBe("https://gtm.rayneops.dev/services");
    expect(metadata.openGraph?.url).toBe("https://gtm.rayneops.dev/services");
    expect(JSON.stringify(metadata.openGraph)).toContain("https://gtm.rayneops.dev/opengraph-image");
  });

  it("writes the root canonical without a trailing slash", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://gtm.rayneops.dev");
    expect(buildPageMetadata({ title: "t", description: "d", path: "/" }).alternates?.canonical).toBe("https://gtm.rayneops.dev");
  });
});

describe("sitemap and robots", () => {
  it("lists every public route under the configured origin", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://gtm.rayneops.dev");
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toHaveLength(PUBLIC_ROUTES.length);
    expect(urls).toContain("https://gtm.rayneops.dev/services");
    expect(urls.every((url) => url.startsWith("https://gtm.rayneops.dev"))).toBe(true);
  });

  it("allows crawling only on the production origin", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://gtm.rayneops.dev");
    const production = robots();
    expect(production.sitemap).toBe("https://gtm.rayneops.dev/sitemap.xml");
    expect(JSON.stringify(production.rules)).toContain('"allow":"/"');

    vi.stubEnv("VERCEL_ENV", "preview");
    expect(JSON.stringify(robots().rules)).toContain('"disallow":"/"');

    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://rayneops-gtm-abc.vercel.app");
    expect(JSON.stringify(robots().rules)).toContain('"disallow":"/"');
  });
});

describe("structured data", () => {
  it("links the GTM organization to its parent", () => {
    expect(organizationSchema().parentOrganization).toMatchObject({ name: "RayneOps", url: "https://rayneops.dev" });
  });

  it("serializes JSON-LD so it cannot close the script element", () => {
    const json = serializeJsonLd(faqSchema([{ question: "</script><script>alert(1)</script>", answer: "a & b" }]));
    expect(json).not.toContain("</script>");
    expect(json).not.toContain("<");
    expect(JSON.parse(json).mainEntity[0].name).toBe("</script><script>alert(1)</script>");
  });

  it("declares no ratings, reviews or offers", () => {
    const all = JSON.stringify([organizationSchema(), faqSchema([])]);
    expect(all).not.toMatch(/aggregateRating|review|offers|price/i);
  });
});
