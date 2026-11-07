import { expect, test } from "@playwright/test";

import { PAGES } from "./routes";

test.describe("pages", () => {
  for (const page of PAGES) {
    test(`${page.path} renders with one h1 and a next step`, async ({ page: browser }) => {
      const response = await browser.goto(page.path);
      expect(response?.status()).toBe(200);
      await expect(browser.locator("h1")).toHaveCount(1);
      await expect(browser.locator("h1")).toHaveText(page.h1);
      await expect(browser).toHaveTitle(/RayneOps GTM/);
      // Every page offers a route to the enquiry form.
      expect(await browser.locator('a[href="/contact"]').count()).toBeGreaterThan(0);
    });
  }

  test("unknown routes return a real 404 with recovery links", async ({ page }) => {
    const response = await page.goto("/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveText("This page does not exist");
    await expect(page.locator('meta[name="robots"]').last()).toHaveAttribute("content", /noindex/);
  });
});

test.describe("desktop navigation", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("primary links reach each page and mark the current one", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Primary" });
    for (const [label, path] of [
      ["Services", "/services"],
      ["How we work", "/how-we-work"],
      ["Use cases", "/use-cases"],
      ["About", "/about"],
    ] as const) {
      await nav.getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(path);
      await expect(nav.getByRole("link", { name: label })).toHaveAttribute("aria-current", "page");
    }
  });

  test("hero CTAs go to contact and services", async ({ page }) => {
    for (const [name, path] of [
      ["Discuss Your GTM Needs", "/contact"],
      ["Explore Services", "/services"],
    ] as const) {
      // Wait for hydration so the click is handled by the client router, not dropped mid-load.
      await page.goto("/", { waitUntil: "networkidle" });
      const link = page.locator("section").first().getByRole("link", { name });
      await expect(link).toHaveAttribute("href", path);
      await link.click();
      await expect(page).toHaveURL(path, { timeout: 15_000 });
    }
  });

  test("service deep links land on the right service", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "CRM setup and integration" }).first().click();
    await expect(page).toHaveURL("/services#crm-integration");
    await expect(page.locator("#crm-integration")).toBeInViewport();
  });

  test("skip link moves focus to main content", async ({ page }) => {
    await page.goto("/services");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main-content$/);
  });

  test("footer legal links are internal; company links still reach the corporate site", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy");
    await expect(footer.getByRole("link", { name: "Terms of Use" })).toHaveAttribute("href", "/terms");
    await expect(footer.getByRole("link", { name: "Cookie Policy" })).toHaveAttribute("href", "/cookies");
    await expect(footer.getByRole("link", { name: /RayneOps Insights/ })).toHaveAttribute("href", "https://rayneops.dev/insights");
    await expect(footer.getByRole("link", { name: /About RayneOps/ })).toHaveAttribute("href", "https://rayneops.dev/company");
    // No legal document may depend on the corporate domain.
    for (const href of await footer.locator("a").evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""))) {
      expect(href).not.toMatch(/rayneops\.dev\/(privacy|terms|cookies)/);
    }
  });
});

test.describe("mobile navigation", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("menu opens as a dialog, traps focus, closes on Escape and navigates", async ({ page }) => {
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Open menu" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole("button", { name: "Close menu" })).toBeFocused();

    for (let i = 0; i < 12; i += 1) await page.keyboard.press("Tab");
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    await trigger.click();
    await dialog.getByRole("link", { name: "Use cases" }).click();
    await expect(page).toHaveURL("/use-cases");
    await expect(dialog).toBeHidden();
  });
});
