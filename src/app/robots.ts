import type { MetadataRoute } from "next";

import { absoluteUrl, getSiteUrl } from "@/lib/config/site";

/**
 * Crawling is allowed only on the production origin. Preview deployments and local builds
 * disallow everything, so *.vercel.app copies never compete with gtm.rayneops.dev.
 */
export default function robots(): MetadataRoute.Robots {
  const isProduction = getSiteUrl().hostname === "gtm.rayneops.dev" && process.env.VERCEL_ENV !== "preview";
  if (!isProduction) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: getSiteUrl().origin,
  };
}
