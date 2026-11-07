import { expect, test } from "@playwright/test";

import { PAGES } from "./routes";

const LEGAL = [
  { path: "/privacy", title: "Privacy Policy" },
  { path: "/terms", title: "Terms of Use" },
  { path: "/cookies", title: "Cookie Policy" },
] as const;

for (const doc of LEGAL) {
  test(`${doc.path}: structure, date, contents links and anchors`, async ({ page }) => {
    const response = await page.goto(doc.path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(`${doc.title} | RayneOps GTM`);
    await expect(page.locator("h1")).toHaveText(doc.title);
    await expect(page.getByText("Last updated:")).toContainText("November 2026");
    await expect(page.locator('meta[name="robots"]').last()).toHaveAttribute("content", /index, follow/);

    // Every table-of-contents entry points at a real h2 section.
    const toc = page.getByRole("navigation", { name: "On this page" });
    const anchors = await toc.locator("a").evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
    expect(anchors.length).toBeGreaterThan(5);
    for (const anchor of anchors) {
      await expect(page.locator(`${anchor} > h2`)).toHaveCount(1);
    }

    // Headings descend without skipping levels.
    const levels = await page.locator("main h1, main h2, main h3").evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
    for (let i = 1; i < levels.length; i += 1) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);

    await expect(page.getByRole("link", { name: "rayneops.hq@gmail.com" }).first()).toBeVisible();
  });
}

test("the Privacy Policy names every enquiry field and every provider", async ({ page }) => {
  await page.goto("/privacy");
  const table = page.getByRole("table", { name: "Enquiry form fields" });
  for (const field of [
    "Your name",
    "Business or organization",
    "Email address",
    "Phone number",
    "Website",
    "Main GTM challenge",
    "Project description",
    "Approximate budget",
    "Privacy acknowledgement",
  ]) {
    await expect(table.getByRole("rowheader", { name: field, exact: true })).toHaveCount(1);
  }
  const providers = page.getByRole("table", { name: "Service providers" });
  for (const provider of ["Brevo", "Google (Gmail)", "Vercel", "Upstash"]) {
    await expect(providers.getByRole("rowheader", { name: provider, exact: true })).toHaveCount(1);
  }
});

test("the enquiry form links to /privacy in a new tab", async ({ page }) => {
  await page.goto("/contact");
  const link = page.locator("form").getByRole("link", { name: /Privacy Policy/ });
  await expect(link).toHaveAttribute("href", "/privacy");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAccessibleName("Privacy Policy (opens in a new tab)");
  const [popup] = await Promise.all([page.waitForEvent("popup"), link.click()]);
  await popup.waitForLoadState();
  await expect(popup.locator("h1")).toHaveText("Privacy Policy");
});

test("footer links are underlined, not distinguished by colour alone", async ({ page }) => {
  await page.goto("/terms");
  const decorations = await page
    .locator("footer a")
    .evaluateAll((links) => links.map((a) => getComputedStyle(a).textDecorationLine));
  expect(decorations.length).toBeGreaterThan(10);
  for (const decoration of decorations) expect(decoration).toContain("underline");
});

test("Cookie Policy claims hold: no cookies, no web storage, no third-party requests", async ({ page, context, request, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const foreign: string[] = [];
  page.on("request", (req) => {
    if (!req.url().startsWith(origin) && !req.url().startsWith("data:")) foreign.push(req.url());
  });

  for (const route of PAGES) {
    const response = await page.goto(route.path, { waitUntil: "networkidle" });
    expect(response?.headers()["set-cookie"], `${route.path} Set-Cookie`).toBeUndefined();
  }
  // The enquiry API must not set anything either.
  const api = await request.post("/api/enquiry", { data: { email: "x" }, headers: { origin } });
  expect(api.headers()["set-cookie"]).toBeUndefined();

  expect(await context.cookies()).toEqual([]);
  const storage = await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length, cookie: document.cookie }));
  expect(storage).toEqual({ local: 0, session: 0, cookie: "" });
  expect(foreign).toEqual([]);
});

test("legal pages are in the sitemap", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const doc of LEGAL) expect(xml).toContain(`${doc.path}</loc>`);
});
