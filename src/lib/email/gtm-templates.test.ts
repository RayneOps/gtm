import { describe, expect, it } from "vitest";

import { enquirySchema } from "@/lib/validations/enquiry";
import { validEnquiry } from "@/test/fixtures";

import { acknowledgementEmail, escapeHtml, notificationEmail, safeFirstName, safeSubjectPart } from "./gtm-templates";

const enquiry = enquirySchema.parse({
  ...validEnquiry,
  phone: "+1 555 0100",
  website: "example.com",
  budget: "Not sure yet",
});
const submittedAt = new Date("2026-11-05T10:30:00Z");

describe("notificationEmail", () => {
  it("uses the approved subject format with the business name", () => {
    expect(notificationEmail(enquiry, { submittedAt }).subject).toBe("[RayneOps GTM] New project enquiry — Analytical Advisory Ltd");
  });

  it("includes every required field, the submitted time and the website source", () => {
    const { html, text } = notificationEmail(enquiry, { submittedAt });
    for (const value of [
      "Ada Lovelace",
      "Analytical Advisory Ltd",
      "ada@example.com",
      "+1 555 0100",
      "https://example.com",
      enquiry.challenge,
      "Not sure yet",
      "2026-11-05T10:30:00.000Z",
      "gtm.rayneops.dev",
    ]) {
      expect(text).toContain(value);
      expect(html).toContain(escapeHtml(value));
    }
    expect(text).toContain(enquiry.description);
  });

  it("escapes HTML in every visitor-supplied value", () => {
    const hostile = { ...enquiry, organization: "<img src=x onerror=alert(1)>", description: "<script>alert('x')</script> and more text" };
    const { html } = notificationEmail(hostile, { submittedAt });
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;script&gt;");
  });

  it("does not turn the visitor's website into a clickable link", () => {
    const { html } = notificationEmail(enquiry, { submittedAt });
    expect(html).not.toContain('href="https://example.com"');
  });

  it("states that the sender was not added to any list", () => {
    expect(notificationEmail(enquiry, { submittedAt }).text).toContain("not added to any Brevo list");
  });
});

describe("safeSubjectPart", () => {
  it("strips CR/LF and control characters and truncates", () => {
    expect(safeSubjectPart("Acme\r\nBcc: x@y.z")).toBe("Acme Bcc: x@y.z");
    expect(safeSubjectPart("a".repeat(200)).length).toBe(80);
  });
});

describe("acknowledgementEmail", () => {
  it("uses the approved subject", () => {
    expect(acknowledgementEmail(enquiry).subject).toBe("We received your RayneOps GTM enquiry");
  });

  it("never echoes the visitor's free text, so it cannot be used to relay content", () => {
    const { html, text } = acknowledgementEmail({ name: "Ada Lovelace" });
    expect(text).not.toContain(enquiry.description);
    expect(html).not.toContain(enquiry.organization);
    expect(text).toContain("Hello Ada,");
  });

  it("falls back to a generic greeting when the name is not plainly a name", () => {
    expect(acknowledgementEmail({ name: "Buy-cheap-pills.example now" }).text).toContain("Hello,");
    expect(acknowledgementEmail({ name: "<b>Bold</b>" }).html).toContain("Hello,");
  });

  it("states that no mailing list subscription happened", () => {
    expect(acknowledgementEmail(enquiry).text).toContain("not been subscribed to any mailing list");
  });
});

describe("safeFirstName", () => {
  it("accepts ordinary names, including accents and apostrophes", () => {
    expect(safeFirstName("José García")).toBe("José");
    expect(safeFirstName("O'Neil Smith")).toBe("O'Neil");
    expect(safeFirstName("Anne-Marie")).toBe("Anne-Marie");
  });
  it("rejects anything else", () => {
    expect(safeFirstName("spam.example")).toBeNull();
    expect(safeFirstName("12345")).toBeNull();
  });
});
