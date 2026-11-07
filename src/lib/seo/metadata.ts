import type { Metadata } from "next";

import { SITE_NAME, absoluteUrl } from "@/lib/config/site";

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}

/** Every page gets an absolute canonical under NEXT_PUBLIC_SITE_URL and full Open Graph/Twitter tags. */
export function buildPageMetadata({ title, description, path, noindex = false }: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const image = { url: absoluteUrl("/opengraph-image"), width: 1200, height: 630, alt: `${SITE_NAME}: ${title}` };
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: { type: "website", url, siteName: SITE_NAME, title, description, locale: "en_US", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
