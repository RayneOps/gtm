import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/config/site";
import { PUBLIC_ROUTES } from "@/lib/data/routes";

const LAST_MODIFIED = new Date("2026-11-05");

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: LAST_MODIFIED,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
