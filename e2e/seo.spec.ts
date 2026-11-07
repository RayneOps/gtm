import { expect, test } from "@playwright/test";

import { PAGES } from "./routes";

// E2E runs on a local production build, so the origin is localhost. Production origin handling
// (gtm.rayneops.dev canonicals, robots allow) is covered by unit tests in src/lib/seo/seo.test.ts.
// The build's metadata origin is NEXT_PUBLIC_SITE_URL at build time, or http://localhost:3000.
const SITE_ORIGIN = process.env.E2E_SITE_ORIGIN ?? "http://localhost:3000";

for (const page of PAGES) {
  test(`${page.path} has canonical, description, Open Graph and valid JSON-LD`, async ({ page: browser }) => {
    await browser.goto(page.path);
    const canonical = await browser.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toBe(page.path === "/" ? SITE_ORIGIN : `${SITE_ORIGIN}${page.path}`);

    const description = await browser.locator('meta[name="description"]').getAttribute("content");
    expect(description?.length ?? 0).toBeGreaterThan(70);
    expect(description?.length ?? 0).toBeLessThan(260);

    for (const property of ["og:title", "og:description", "og:url", "og:image", "og:site_name"]) {
      await expect(browser.locator(`meta[property="${property}"]`)).toHaveCount(1);
    }
    await expect(browser.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");

    const blocks = await browser.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks.length).toBeGreaterThanOrEqual(2);
    for (const block of blocks) expect(() => JSON.parse(block)).not.toThrow();
    const types = blocks.map((block) => JSON.parse(block)["@type"]);
    expect(types).toContain("Organization");
    if (page.path !== "/") expect(types).toContain("BreadcrumbList");
  });
}

test("titles and descriptions are unique per page", async ({ page }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const route of PAGES) {
    await page.goto(route.path);
    titles.add(await page.title());
    descriptions.add((await page.locator('meta[name="description"]').getAttribute("content")) ?? "");
  }
  expect(titles.size).toBe(PAGES.length);
  expect(descriptions.size).toBe(PAGES.length);
});

test("sitemap lists every public page", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  const xml = await response.text();
  for (const route of PAGES) expect(xml).toContain(`<loc>${SITE_ORIGIN}${route.path === "/" ? "" : route.path}</loc>`);
});

test("robots.txt blocks crawling outside production", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  expect(await response.text()).toMatch(/Disallow: \//);
});

test("Open Graph image renders", async ({ request }) => {
  const response = await request.get("/opengraph-image");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/png");
});

test("security headers are set", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("no third-party requests are made (no analytics or trackers)", async ({ page, baseURL }) => {
  const external: string[] = [];
  page.on("request", (req) => {
    const url = new URL(req.url());
    if (url.origin !== new URL(baseURL!).origin && !url.protocol.startsWith("data")) external.push(req.url());
  });
  for (const route of PAGES) await page.goto(route.path, { waitUntil: "networkidle" });
  expect(external).toEqual([]);
});
