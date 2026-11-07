import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { PRIVACY_POLICY_VERSION } from "@/lib/config/legal";
import { DUPLICATE_WINDOW_MINUTES, RATE_LIMIT_RECORD_MAX_MINUTES } from "@/lib/config/limits";
import { PUBLIC_ROUTES } from "@/lib/data/routes";
import { notificationEmail, acknowledgementEmail, PRIVACY_URL } from "@/lib/email/gtm-templates";
import { ENQUIRY_FIELDS, enquirySchema } from "@/lib/validations/enquiry";
import { validEnquiry } from "@/test/fixtures";

const src = path.resolve(__dirname, "../..");
const read = (relative: string) => readFileSync(path.join(src, relative), "utf8");

function allSource(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return allSource(full);
    return /\.tsx?$/.test(entry) && !/\.test\.tsx?$/.test(entry) ? [full] : [];
  });
}

describe("legal documents match the implementation", () => {
  const privacy = read("app/privacy/page.tsx");

  it("the Privacy Policy covers every field the enquiry schema accepts", () => {
    // Map each schema field to the wording used in the policy's field table.
    const policyLabel: Record<(typeof ENQUIRY_FIELDS)[number], string> = {
      name: "Your name",
      organization: "Business or organization",
      email: "Email address",
      phone: "Phone number",
      website: "Website",
      challenge: "Main GTM challenge",
      description: "Project description",
      budget: "Approximate budget",
      consent: "Privacy acknowledgement",
    };
    for (const field of ENQUIRY_FIELDS) expect(privacy, field).toContain(`"${policyLabel[field]}"`);
    // The two non-visible fields are disclosed too.
    expect(privacy).toContain("Time spent on the form");
    expect(privacy).toContain("Spam-trap field");
    // And nothing else is accepted by the schema without being in this list.
    const schemaKeys = Object.keys(enquirySchema.shape).sort();
    expect(schemaKeys).toEqual([...ENQUIRY_FIELDS, "company_fax", "elapsedMs"].sort());
  });

  it("names each service provider the code uses", () => {
    for (const provider of ["Brevo", "Google (Gmail)", "Vercel", '"Upstash"']) expect(privacy).toContain(provider);
  });

  it("describes Upstash as required, matching the fail-closed production behaviour", () => {
    // Production refuses enquiries without Upstash, so the policy must not call it optional or
    // describe an in-memory fallback.
    expect(privacy).not.toMatch(/if enabled|server memory|not in use/i);
    expect(privacy).toContain("the form temporarily stops accepting enquiries");
    expect(read("lib/rate-limit.ts")).toContain('if (env.VERCEL_ENV === "production") return false;');
  });

  it("publishes the approved documents without a visible draft notice", () => {
    const rendered = ["components/legal/legal-page.tsx", "app/privacy/page.tsx", "app/terms/page.tsx", "app/cookies/page.tsx"]
      .map(read)
      // Drop block comments; only rendered text matters here.
      .map((code) => code.replace(/\/\*[\s\S]*?\*\//g, ""))
      .join("\n");
    expect(rendered).not.toMatch(/\bdraft\b|pending (owner|legal)? ?review|not yet (approved|reviewed)/i);
  });

  it("never presents RayneOps as a registered or incorporated company", () => {
    const code = allSource(src).map((file) => readFileSync(file, "utf8")).join("\n");
    expect(code).not.toMatch(/RayneOps[^.\n]{0,40}\b(company|incorporated|registered|Ltd|Limited|LLC)\b/i);
    expect(code).not.toMatch(/\b(CAC|RC)\s*(no\.?|number)?\s*:?\s*\d{4,}/);
  });

  it("states retention windows from the constants the code enforces", () => {
    expect(privacy).toContain("RATE_LIMIT_RECORD_MAX_MINUTES");
    expect(privacy).toContain("DUPLICATE_WINDOW_MINUTES");
    expect(RATE_LIMIT_RECORD_MAX_MINUTES).toBe(21);
    expect(DUPLICATE_WINDOW_MINUTES).toBe(2);
    // The rate limiter and API really use those constants.
    expect(read("lib/rate-limit.ts")).toContain("RATE_LIMIT_WINDOW_MINUTES");
    expect(read("lib/rate-limit.ts")).toContain("DUPLICATE_WINDOW_MINUTES");
    expect(read("lib/http/api.ts")).toContain("MAX_BODY_KILOBYTES");
  });

  it("the rate-limit key is a hash, as the policy says, never the raw IP", () => {
    const route = read("app/api/enquiry/route.ts");
    expect(route).toMatch(/createHash\("sha256"\)\.update\(`rayneops-gtm:\$\{clientIp\(request\)\}`\)/);
    expect(route).toContain("checkRateLimit(clientKey");
    expect(route).not.toContain("checkRateLimit(clientIp(");
  });

  it("does not invent a registered company, address or retention period", () => {
    const docs = ["app/privacy/page.tsx", "app/terms/page.tsx", "app/cookies/page.tsx"].map(read).join("\n");
    expect(docs).not.toMatch(/\b(Ltd|Limited|LLC|Inc\.|GmbH|PLC|registered (office|number|in))\b/);
    expect(docs).not.toMatch(/\b\d+\s*(months?|years?)\b/i);
    expect(docs).not.toMatch(/governing law|exclusive jurisdiction/i);
  });

  it("every link on the site to a legal document is internal", () => {
    const code = allSource(src).map((file) => readFileSync(file, "utf8")).join("\n");
    expect(code).not.toMatch(/rayneops\.dev\/(privacy|terms|cookies)/);
  });

  it("legal pages are in the sitemap", () => {
    const paths = PUBLIC_ROUTES.map((route) => route.path);
    expect(paths).toEqual(expect.arrayContaining(["/privacy", "/terms", "/cookies"]));
  });
});

describe("emails reference the GTM policy", () => {
  const enquiry = enquirySchema.parse(validEnquiry);

  it("the acknowledgement links to the production GTM Privacy Policy", () => {
    expect(PRIVACY_URL).toBe("https://gtm.rayneops.dev/privacy");
    const { html, text } = acknowledgementEmail(enquiry);
    expect(html).toContain('href="https://gtm.rayneops.dev/privacy"');
    expect(text).toContain("https://gtm.rayneops.dev/privacy");
  });

  it("the notification records the acknowledged policy version", () => {
    const { text } = notificationEmail(enquiry, { submittedAt: new Date("2026-11-06T09:00:00Z") });
    expect(text).toContain(`Privacy notice: Acknowledged (Privacy Policy version ${PRIVACY_POLICY_VERSION})`);
  });
});
