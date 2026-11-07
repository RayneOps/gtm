# RayneOps GTM website

The commercial website for **RayneOps GTM**, the go-to-market systems and implementation practice of RayneOps, at **https://gtm.rayneops.dev**.

This is a marketing and enquiry website only. It is not the GTM platform. There is no database, authentication, admin area, CRM, payment or background worker. The only server code is one enquiry endpoint that sends email through Brevo.

**Status:** built and verified locally. Not deployed. The legal documents are approved and published (`LEGAL_POLICY_CHECKLIST.md`). Production requires Upstash Redis: without it the enquiry form returns 503 rather than run without shared rate limits (`ENVIRONMENT.md`).

## Pages

| Route | Purpose |
|---|---|
| `/` | Hero and system map, problems, services overview, engagement process, integration categories, audiences, FAQ, CTA |
| `/services` | Eight services in three groups (Plan, Build, Measure & operate), three engagement models, platform roadmap note |
| `/how-we-work` | Six-stage delivery process with outputs and client decisions, responsibilities, what we will not do |
| `/use-cases` | Five **illustrative** scenarios, each labelled as not a client case study |
| `/about` | Relationship to RayneOps, working principles, transparency note |
| `/contact` | Project enquiry form, with direct-email fallback |
| `/privacy`, `/terms`, `/cookies` | This site's own Privacy Policy, Terms of Use and Cookie Policy (owner-approved, November 2026) |
| `POST /api/enquiry` | Validates, filters abuse, sends the GTM notification and acknowledgement via Brevo |
| `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/icon.svg` | SEO and sharing |

Company pages and RayneOps Insights link to the corporate site (`https://rayneops.dev`). Legal documents do not.

## Stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript strict, Tailwind CSS v4, Zod 4, Brevo HTTP API (no SDK), Upstash Redis for rate limits and duplicate detection (keys `rayneops:gtm:*`; required in production). Vitest and Testing Library for unit tests; Playwright and axe-core for E2E, accessibility and responsive checks. Versions match the corporate `RayneOps-Web` repository.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server on :3000 |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (Next core-web-vitals and TypeScript rules) |
| `npm test` | Unit tests. Brevo is always mocked |
| `npm run build` | Production build |
| `npm run test:e2e` | Playwright against the production build on :3310, with Brevo deliberately unconfigured |
| `npm run verify` | All of the above, in order |

No command sends real email, creates Brevo contacts or contacts Upstash. E2E starts the server with Brevo and Upstash blank and `RATE_LIMIT_ALLOW_MEMORY_FALLBACK=true`. Unit tests replace Upstash with an in-process fake (`src/test/fake-upstash.ts`).

## Layout

```
src/
  app/                    Routes, API handler, sitemap, robots, OG image, icon
  components/
    layout/               Header, nav, mobile menu, footer, page hero, breadcrumbs, logo
    legal/                Shared legal page layout and table
    marketing/            System map diagram
    forms/                Enquiry form
    ui/                   Button, section, FAQ, CTA band, illustrative badge
    seo/                  JSON-LD renderer
  lib/
    config/               site.ts (URLs, corporate links), server-env.ts (recipient, ack toggle),
                          legal.ts (document dates/versions), limits.ts (abuse limits quoted by the Privacy Policy)
    data/                 All page copy: services, process, use cases, site content, routes
    email/                Brevo transport, GTM email templates
    validations/          Enquiry schema (shared by client and server)
    http/                 API helpers, client POST helper
    seo/                  Metadata builder, JSON-LD builders
    rate-limit.ts         Upstash or in-memory limiter and duplicate check
e2e/                      Navigation, SEO, enquiry, a11y and responsive, links, legal
brand-assets/             RayneOps logo files (copied from corporate, unchanged)
```

## Editing copy

All copy lives in `src/lib/data/*.ts` and the page files. `src/lib/data/content.test.ts` fails the build's test step if copy:

- contains promise or hype phrases,
- names an unverified vendor,
- puts numbers into the illustrative use cases.

## Documentation

- `ENVIRONMENT.md`: every variable and the Vercel checklist
- `DEPLOYMENT.md`: readiness checklist, Git, Vercel, domain, controlled smoke test and rollback
- `LEGAL_POLICY_CHECKLIST.md`: claims verified against code, and owner/legal decisions before launch
- `SECURITY_REVIEW.md`: verified protections and known limitations
- `BREVO.md`: what is sent, to whom, and what is never done
