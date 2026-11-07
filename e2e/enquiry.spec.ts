import { expect, test, type Page } from "@playwright/test";

// The E2E server runs with no Brevo credentials, so no real email can ever be sent. Success is
// tested by intercepting the browser's request. The server's limit is 5 enquiries per 10 minutes
// per IP, so this file makes at most 3 real POSTs that reach the rate limiter.

test.describe.configure({ mode: "serial" });

async function fillValid(page: Page) {
  await page.getByLabel("Your name").fill("Ada Lovelace");
  await page.getByLabel("Business or organization").fill("Analytical Advisory");
  await page.getByLabel("Email", { exact: true }).fill("ada@example.com");
  await page.getByLabel("Main GTM challenge").selectOption({ index: 2 });
  await page.getByLabel("Brief project description").fill("We want a repeatable way to find and follow up with new clients.");
  await page.getByLabel("Approximate budget").selectOption("Not sure yet");
  await page.getByRole("checkbox").check();
}

test("required fields are validated in the browser and focus moves to the first error", async ({ page }) => {
  let posted = false;
  await page.route("**/api/enquiry", (route) => {
    posted = true;
    return route.abort();
  });
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("Please correct the highlighted fields");
  await expect(page.getByLabel("Your name")).toBeFocused();
  await expect(page.getByLabel("Email", { exact: true })).toHaveAttribute("aria-invalid", "true");
  expect(posted).toBe(false);
});

test("invalid optional values are reported against their field", async ({ page }) => {
  await page.route("**/api/enquiry", (route) => route.abort());
  await page.goto("/contact");
  await fillValid(page);
  await page.getByLabel(/Phone/).fill("not a phone");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByText("Enter a valid phone number, or leave it blank.")).toBeVisible();
});

test("success is shown after the server confirms the send (request intercepted)", async ({ page }) => {
  let body: Record<string, unknown> = {};
  await page.route("**/api/enquiry", async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({ ok: true, sent: true, acknowledged: true, message: "Thank you. Your enquiry has been sent, and a confirmation is on its way to your inbox." }),
    });
  });
  await page.goto("/contact");
  await fillValid(page);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByRole("status")).toContainText("Enquiry sent");
  expect(body).toMatchObject({ name: "Ada Lovelace", email: "ada@example.com", budget: "Not sure yet", consent: true, company_fax: "" });
  expect(typeof body.elapsedMs).toBe("number");
});

test("with Brevo unconfigured, the real server reports unavailable and the fallback address", async ({ page }) => {
  await page.goto("/contact");
  await fillValid(page);
  await page.waitForTimeout(2600); // stay above the minimum fill time
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("rayneops.hq@gmail.com");
  await expect(page.getByText("Enquiry sent")).toHaveCount(0);
});

test("the honeypot is not visible or focusable", async ({ page }) => {
  await page.goto("/contact");
  await expect(page.locator("#company_fax")).not.toBeInViewport();
  await expect(page.locator("#company_fax")).toHaveAttribute("tabindex", "-1");
});

test.describe("API", () => {
  test("rejects invalid input with field errors", async ({ request, baseURL }) => {
    const response = await request.post("/api/enquiry", { data: { email: "x" }, headers: { origin: baseURL! } });
    expect(response.status()).toBe(400);
    const json = await response.json();
    expect(json.fieldErrors.email).toBeDefined();
    expect(JSON.stringify(json)).not.toMatch(/stack|brevo|api-key/i);
  });

  test("rejects cross-origin posts", async ({ request }) => {
    const response = await request.post("/api/enquiry", { data: {}, headers: { origin: "https://evil.example" } });
    expect(response.status()).toBe(403);
  });

  test("rejects GET", async ({ request }) => {
    expect((await request.get("/api/enquiry")).status()).toBe(405);
  });
});
