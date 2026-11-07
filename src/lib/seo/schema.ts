import { CORPORATE_URL, PARENT_NAME, SITE_DESCRIPTION, SITE_NAME, absoluteUrl, getSiteUrl } from "@/lib/config/site";

// Only schema types that describe the content truthfully: no ratings, reviews, offers or prices.

/** Serializes JSON-LD so no value can close the <script> element or inject markup. */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .split(LINE_SEPARATOR)
    .join("\\u2028")
    .split(PARAGRAPH_SEPARATOR)
    .join("\\u2029");
}

const LINE_SEPARATOR = String.fromCharCode(0x2028);
const PARAGRAPH_SEPARATOR = String.fromCharCode(0x2029);

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${getSiteUrl().origin}/#organization`,
    name: SITE_NAME,
    url: getSiteUrl().origin,
    description: SITE_DESCRIPTION,
    logo: absoluteUrl("/icon.svg"),
    parentOrganization: { "@type": "Organization", name: PARENT_NAME, url: CORPORATE_URL },
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: getSiteUrl().origin,
    publisher: { "@id": `${getSiteUrl().origin}/#organization` },
  };
}

export function breadcrumbSchema(items: { label: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: absoluteUrl(item.href),
    })),
  };
}

export function servicesSchema(services: { name: string; summary: string; id: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${SITE_NAME} services`,
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        name: service.name,
        description: service.summary,
        url: absoluteUrl(`/services#${service.id}`),
        provider: { "@id": `${getSiteUrl().origin}/#organization` },
        serviceType: "Go-to-market systems and implementation",
      },
    })),
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
