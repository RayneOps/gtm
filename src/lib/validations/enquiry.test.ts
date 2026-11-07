import { describe, expect, it } from "vitest";

import { validEnquiry } from "@/test/fixtures";

import { BUDGET_RANGES, enquirySchema } from "./enquiry";

const issuesFor = (input: unknown) => {
  const result = enquirySchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => String(issue.path[0]));
};

describe("enquirySchema", () => {
  it("accepts a complete, valid enquiry and normalizes email", () => {
    const result = enquirySchema.parse(validEnquiry);
    expect(result.email).toBe("ada@example.com");
    expect(result.budget).toBe("");
  });

  it("requires name, organization, email, challenge, description and consent", () => {
    const fields = issuesFor({});
    for (const field of ["name", "organization", "email", "challenge", "description", "consent"]) {
      expect(fields).toContain(field);
    }
    expect(fields).not.toContain("phone");
    expect(fields).not.toContain("website");
    expect(fields).not.toContain("budget");
  });

  it("rejects an invalid email", () => {
    expect(issuesFor({ ...validEnquiry, email: "not-an-email" })).toContain("email");
  });

  it("rejects line breaks in single-line fields (header injection)", () => {
    expect(issuesFor({ ...validEnquiry, organization: "Acme\r\nBcc: victim@example.com" })).toContain("organization");
    expect(issuesFor({ ...validEnquiry, name: "Ada\nLovelace" })).toContain("name");
  });

  it("rejects links in the name and organization fields", () => {
    expect(issuesFor({ ...validEnquiry, name: "Visit https://spam.example" })).toContain("name");
    expect(issuesFor({ ...validEnquiry, organization: "www.spam.example" })).toContain("organization");
  });

  it("enforces description length", () => {
    expect(issuesFor({ ...validEnquiry, description: "too short" })).toContain("description");
    expect(issuesFor({ ...validEnquiry, description: "x".repeat(3001) })).toContain("description");
  });

  it("validates optional phone", () => {
    expect(issuesFor({ ...validEnquiry, phone: "+44 (0)20 7946 0958" })).toEqual([]);
    expect(issuesFor({ ...validEnquiry, phone: "call me maybe" })).toContain("phone");
  });

  it("normalizes optional website and rejects junk", () => {
    expect(enquirySchema.parse({ ...validEnquiry, website: "example.com" }).website).toBe("https://example.com");
    expect(issuesFor({ ...validEnquiry, website: "javascript:alert(1)" })).toContain("website");
    expect(issuesFor({ ...validEnquiry, website: "not a site" })).toContain("website");
  });

  it("only accepts known challenge and budget values", () => {
    expect(issuesFor({ ...validEnquiry, challenge: "Something else" })).toContain("challenge");
    expect(issuesFor({ ...validEnquiry, budget: "$1,000,000" })).toContain("budget");
    for (const budget of BUDGET_RANGES) expect(issuesFor({ ...validEnquiry, budget })).toEqual([]);
  });

  it("includes the approved budget choices", () => {
    expect(BUDGET_RANGES).toContain("Not sure yet");
    expect(BUDGET_RANGES).toContain("Prefer not to say");
  });

  it("requires explicit consent", () => {
    expect(issuesFor({ ...validEnquiry, consent: false })).toContain("consent");
  });
});
