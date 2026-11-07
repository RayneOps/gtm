import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { SERVICES } from "./services";
import { USE_CASES } from "./use-cases";

/** Collects all page and content source so copy can be checked for claims we must not make. */
function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(tsx?|ts)$/.test(entry) && !/\.test\.tsx?$/.test(entry) ? [full] : [];
  });
}

const root = path.resolve(__dirname, "../..");
const copy = [...sourceFiles(path.join(root, "app")), ...sourceFiles(path.join(root, "lib/data")), ...sourceFiles(path.join(root, "components"))]
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");

describe("content integrity", () => {
  it("use cases reference real services", () => {
    const ids = new Set(SERVICES.map((service) => service.id));
    for (const useCase of USE_CASES) for (const id of useCase.services) expect(ids.has(id), `${useCase.id} → ${id}`).toBe(true);
  });

  it("service ids are unique", () => {
    expect(new Set(SERVICES.map((s) => s.id)).size).toBe(SERVICES.length);
  });

  it("use cases contain no numbers that could read as results", () => {
    for (const useCase of USE_CASES) {
      const text = [useCase.title, useCase.situation, ...useCase.approach, ...useCase.measures].join(" ");
      expect(text, useCase.id).not.toMatch(/\d/);
    }
  });

  it("makes no promises or fabricated social proof", () => {
    const banned = [
      /guaranteed (leads|results|meetings|revenue|roi)/i,
      /we guarantee/i,
      /\b\d+x\b/i,
      /\btrusted by\b/i,
      /\bclients love\b/i,
      /\btestimonial from\b/i,
      /\bsign up (now|today)\b/i,
      /\bstart (your )?free trial\b/i,
      /\blimited (spots|time|availability)\b/i,
      /\bunlock\b/i,
      /\bsupercharge\b/i,
      /\brevolutioni[sz]e\b/i,
      /\bseamless(ly)?\b/i,
      /\bcutting-edge\b/i,
      /\bgame[- ]chang/i,
    ];
    for (const pattern of banned) expect(copy, String(pattern)).not.toMatch(pattern);
  });

  it("does not name unverified vendor integrations", () => {
    const vendors = /\b(HubSpot|Salesforce|Pipedrive|Zapier|Apollo|Outreach\.io|Lemlist|Instantly|ZoomInfo|Clay|Make\.com|Zoho)\b/;
    expect(copy).not.toMatch(vendors);
  });

  it("labels every use case as illustrative on the page", () => {
    const page = readFileSync(path.join(root, "app/use-cases/page.tsx"), "utf8");
    expect(page).toContain("not client case studies");
    expect(page).toContain("<IllustrativeBadge");
  });
});
