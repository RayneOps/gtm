export const SITE_NAME = "RayneOps GTM";
export const PARENT_NAME = "RayneOps";
export const PARENT_TAGLINE = "Engineering intelligent systems. Building what comes next.";
export const SITE_DESCRIPTION =
  "RayneOps GTM designs and implements go-to-market systems for B2B service and professional services firms: targeting, research, prospecting, qualification, outreach workflows, CRM integration, pipeline operations and reporting.";

/** Shown wherever an enquiry cannot be sent. Approved by the owner (A9). */
export const FALLBACK_EMAIL = "rayneops.hq@gmail.com";

/**
 * The corporate site is the main RayneOps site. Only company and editorial links point there:
 * this site's legal documents are its own (/privacy, /terms, /cookies).
 */
export const CORPORATE_URL = "https://rayneops.dev";
export const corporateLinks = {
  home: CORPORATE_URL,
  company: `${CORPORATE_URL}/company`,
  insights: `${CORPORATE_URL}/insights`,
  solutions: `${CORPORATE_URL}/solutions`,
} as const;

const DEFAULT_SITE_URL = "http://localhost:3000";
export const PRODUCTION_SITE_URL = "https://gtm.rayneops.dev";

let warned = false;
function warnOnce(message: string) {
  if (warned) return;
  warned = true;
  console.warn(`[site-url] ${message}`);
}

/**
 * Origin used for canonicals, sitemap, robots and Open Graph. A production build on localhost
 * warns rather than fails so CI and local verification still run; read the build log before release.
 */
export function getSiteUrl(): URL {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "";
  let url: URL;
  try {
    url = new URL(configured || DEFAULT_SITE_URL);
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("protocol");
  } catch {
    warnOnce(`NEXT_PUBLIC_SITE_URL is not a valid http(s) URL; falling back to ${DEFAULT_SITE_URL}.`);
    url = new URL(DEFAULT_SITE_URL);
  }
  const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (process.env.NODE_ENV === "production" && isLocal && process.env.VERCEL_ENV === "production") {
    warnOnce(`Production deployment is using ${url.origin}. Set NEXT_PUBLIC_SITE_URL=${PRODUCTION_SITE_URL}.`);
  }
  url.pathname = "/";
  url.search = "";
  url.hash = "";
  return url;
}

/** Absolute URL for a site path. The root is written without a trailing slash. */
export function absoluteUrl(path: string): string {
  const url = new URL(path, getSiteUrl());
  return path === "/" ? url.origin : url.toString();
}
