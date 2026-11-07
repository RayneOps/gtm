import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { PAGES, VIEWPORTS } from "./routes";

// Reduced motion keeps scroll-reveal content at full opacity, so axe measures final colours.
test.use({ reducedMotion: "reduce" });
// A full axe scan plus a full-page screenshot of a long legal page can exceed the 30 s default
// on a loaded machine. More time, same assertions.
test.describe.configure({ timeout: 90_000 });

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.name} ${viewport.width}px`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const route of PAGES) {
      test(`${route.path}: no WCAG A/AA violations, no horizontal overflow`, async ({ page }, testInfo) => {
        await page.goto(route.path);

        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, "horizontal overflow in px").toBeLessThanOrEqual(0);

        const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
        expect(summary).toEqual([]);

        const name = route.path === "/" ? "home" : route.path.slice(1);
        await page.screenshot({ path: testInfo.outputPath(`${name}-${viewport.name}.png`), fullPage: true });
      });
    }

    test("contact form at this width: no violations with errors showing", async ({ page }) => {
      await page.route("**/api/enquiry", (route) => route.abort());
      await page.goto("/contact");
      await page.getByRole("button", { name: "Send enquiry" }).click();
      await expect(page.locator("form").getByRole("alert")).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    });
  });
}

test.describe("touch targets on mobile", () => {
  test.use({ viewport: { width: 375, height: 812 } });
  test("header controls are at least 40px", async ({ page }) => {
    await page.goto("/");
    const box = await page.getByRole("button", { name: "Open menu" }).boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(40);
    expect(box?.height).toBeGreaterThanOrEqual(40);
  });
});
