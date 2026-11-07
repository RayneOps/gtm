import { defineConfig, devices } from "@playwright/test";

// E2E runs against a production build (`npm run build` first) with no Brevo credentials, so no
// real email can be sent. Success paths are exercised by intercepting the browser's request.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // Bounded workers keep Chromium stable on modest machines.
  workers: process.env.CI ? 2 : 3,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3310",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run start -- -p 3310",
    url: "http://localhost:3310",
    reuseExistingServer: false,
    timeout: 120 * 1000,
    env: {
      BREVO_API_KEY: "",
      BREVO_SENDER_EMAIL: "",
      UPSTASH_REDIS_REST_URL: "",
      UPSTASH_REDIS_REST_TOKEN: "",
      // A production build refuses enquiries without Upstash. Local E2E opts in to in-memory limits;
      // this switch is ignored on Vercel production.
      RATE_LIMIT_ALLOW_MEMORY_FALLBACK: "true",
    },
  },
});
