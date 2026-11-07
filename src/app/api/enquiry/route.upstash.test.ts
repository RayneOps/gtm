// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DUPLICATE_WINDOW_MINUTES, RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW_MINUTES } from "@/lib/config/limits";
import {
  UPSTASH_TIMEOUT_MS,
  abuseProtectionBackend,
  memoryFallbackAllowed,
  resetRateLimitsForTests,
} from "@/lib/rate-limit";
import { upstash } from "@/test/fake-upstash";
import { validEnquiry } from "@/test/fixtures";

import { POST } from "./route";

// Upstash is replaced by an in-process fake (src/test/fake-upstash.ts). No network, no credentials.
vi.mock("@upstash/redis", async () => ({ Redis: (await import("@/test/fake-upstash")).FakeRedis }));
vi.mock("@upstash/ratelimit", async () => ({ Ratelimit: (await import("@/test/fake-upstash")).FakeRatelimit }));

const TOKEN = "upstash-secret-token-value";
const IP = "203.0.113.77";
const fetchMock = vi.fn();
let ipCounter = 0;

function request(body: unknown, ip?: string) {
  ipCounter += 1;
  return new Request("http://localhost:3000/api/enquiry", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      host: "localhost:3000",
      origin: "http://localhost:3000",
      "x-forwarded-for": ip ?? `198.51.100.${ipCounter}`,
    },
    body: JSON.stringify(body),
  });
}

const unique = (suffix: string) => ({ ...validEnquiry, description: `${validEnquiry.description} ${suffix}` });

function useUpstash() {
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://fake-upstash.test");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", TOKEN);
}

function production(vercel = true) {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL_ENV", vercel ? "production" : "");
}

beforeEach(() => {
  resetRateLimitsForTests();
  upstash.reset();
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response("{}", { status: 201 }));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("BREVO_API_KEY", "test-key");
  vi.stubEnv("BREVO_SENDER_EMAIL", "sender@rayneops.test");
  vi.stubEnv("ENQUIRY_RECIPIENT", "inbox@rayneops.test");
  vi.stubEnv("GTM_ACKNOWLEDGEMENT_ENABLED", "");
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
  vi.stubEnv("RATE_LIMIT_ALLOW_MEMORY_FALLBACK", "");
  vi.stubEnv("VERCEL_ENV", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("backend selection", () => {
  it("uses Upstash whenever both credentials are set", () => {
    expect(abuseProtectionBackend({ NODE_ENV: "production", VERCEL_ENV: "production", UPSTASH_REDIS_REST_URL: "u", UPSTASH_REDIS_REST_TOKEN: "t" })).toBe("upstash");
  });

  it("is unavailable in production without Upstash, even with only one credential", () => {
    expect(abuseProtectionBackend({ NODE_ENV: "production" })).toBe("unavailable");
    expect(abuseProtectionBackend({ NODE_ENV: "production", UPSTASH_REDIS_REST_URL: "u" })).toBe("unavailable");
  });

  it("allows memory only in development/tests or when explicitly enabled off Vercel production", () => {
    expect(memoryFallbackAllowed({ NODE_ENV: "development" })).toBe(true);
    expect(memoryFallbackAllowed({ NODE_ENV: "test" })).toBe(true);
    expect(memoryFallbackAllowed({ NODE_ENV: "production" })).toBe(false);
    expect(memoryFallbackAllowed({ NODE_ENV: "production", RATE_LIMIT_ALLOW_MEMORY_FALLBACK: "true" })).toBe(true);
    // The override can never switch off distributed protection on the live site.
    expect(memoryFallbackAllowed({ NODE_ENV: "production", VERCEL_ENV: "production", RATE_LIMIT_ALLOW_MEMORY_FALLBACK: "true" })).toBe(false);
  });
});

describe("production without distributed protection", () => {
  it("returns 503 with the direct email and sends nothing when Upstash is not configured", async () => {
    production();
    const response = await POST(request(unique("no-upstash")));
    expect(response.status).toBe(503);
    expect((await response.json()).message).toContain("rayneops.hq@gmail.com");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("still returns 503 on Vercel production even if the memory override is set", async () => {
    production();
    vi.stubEnv("RATE_LIMIT_ALLOW_MEMORY_FALLBACK", "true");
    expect((await POST(request(unique("override")))).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("uses memory limits in a production build only when explicitly allowed (local E2E)", async () => {
    production(false);
    vi.stubEnv("RATE_LIMIT_ALLOW_MEMORY_FALLBACK", "true");
    expect((await POST(request(unique("local-e2e")))).status).toBe(201);
  });
});

describe("Upstash unavailable", () => {
  it.each(["error", "timeout"] as const)("fails closed in production when the rate limiter reports %s", async (mode) => {
    production();
    useUpstash();
    upstash.mode = mode;
    const response = await POST(request(unique(`rl-${mode}`)));
    expect(response.status).toBe(503);
    expect((await response.json()).message).toContain("rayneops.hq@gmail.com");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fails closed in production when the duplicate check hangs past the timeout", async () => {
    production();
    useUpstash();
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    // The rate limiter answers; the duplicate check (SET NX) never does.
    upstash.hangOps.add("set");
    const pending = POST(request(unique("hang")));
    await vi.advanceTimersByTimeAsync(UPSTASH_TIMEOUT_MS + 10);
    const response = await pending;
    expect(response.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("falls back to memory limits in development and tests, so local work is not blocked", async () => {
    useUpstash();
    upstash.mode = "error";
    expect((await POST(request(unique("dev-fallback")))).status).toBe(201);
  });
});

describe("distributed rate limiting and duplicate suppression (Upstash)", () => {
  beforeEach(() => {
    production();
    useUpstash();
  });

  it("configures the approved limits with analytics off and a bounded timeout", async () => {
    await POST(request(unique("config")));
    expect(upstash.limiters).toEqual([
      { prefix: "rayneops:gtm:rl:gtm-enquiry", tokens: RATE_LIMIT_MAX_REQUESTS, window: `${RATE_LIMIT_WINDOW_MINUTES} m`, analytics: false, timeout: UPSTASH_TIMEOUT_MS },
    ]);
    expect(RATE_LIMIT_MAX_REQUESTS).toBe(5);
    expect(RATE_LIMIT_WINDOW_MINUTES).toBe(10);
  });

  it("allows 5 enquiries per 10 minutes from one IP, then 429 with no email sent", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i += 1) statuses.push((await POST(request(unique(`ip-${i}`), IP))).status);
    expect(statuses).toEqual(Array(RATE_LIMIT_MAX_REQUESTS).fill(201));
    const sentBefore = fetchMock.mock.calls.length;

    const rejected = await POST(request(unique("ip-over"), IP));
    expect(rejected.status).toBe(429);
    expect(fetchMock.mock.calls.length).toBe(sentBefore);
    // The rejected request never reached the duplicate store either.
    expect(upstash.calls.filter((c) => c.op === "set")).toHaveLength(RATE_LIMIT_MAX_REQUESTS);
  });

  it("shares the limit across instances: state lives in the store, not the process", async () => {
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i += 1) await POST(request(unique(`inst-${i}`), IP));
    resetRateLimitsForTests(); // A new serverless instance: fresh module state, same Upstash.
    expect((await POST(request(unique("inst-new"), IP))).status).toBe(429);
  });

  it("lets the IP send again once the window has passed", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i += 1) await POST(request(unique(`win-${i}`), IP));
    expect((await POST(request(unique("win-over"), IP))).status).toBe(429);
    vi.setSystemTime(Date.now() + RATE_LIMIT_WINDOW_MINUTES * 60 * 1000 + 1);
    expect((await POST(request(unique("win-after"), IP))).status).toBe(201);
  });

  it("suppresses an identical enquiry for 2 minutes with SET NX PX, then accepts it again", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const body = unique("dup");
    expect((await POST(request(body))).status).toBe(201);
    fetchMock.mockClear();

    const duplicate = await POST(request(body));
    expect(duplicate.status).toBe(200);
    expect((await duplicate.json()).duplicate).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();

    const sets = upstash.calls.filter((c) => c.op === "set");
    for (const set of sets) expect(set.args[2]).toEqual({ nx: true, px: DUPLICATE_WINDOW_MINUTES * 60 * 1000 });

    vi.setSystemTime(Date.now() + DUPLICATE_WINDOW_MINUTES * 60 * 1000 + 1);
    expect((await POST(request(body))).status).toBe(201);
  });

  it("releases the fingerprint when the notification fails, so a retry is not treated as a duplicate", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 500 }));
    const body = unique("release");
    expect((await POST(request(body))).status).toBe(502);
    expect(upstash.calls.some((c) => c.op === "del" && String(c.args[0]).startsWith("rayneops:gtm:dedupe:"))).toBe(true);
    expect((await POST(request(body))).status).toBe(201);
  });

  it("namespaces every key under rayneops:gtm: and ignores Solutions keys in a shared database", async () => {
    // Pre-fill the shared database with a Solutions limiter at its limit for every identifier we might use.
    await POST(request(unique("probe"), IP));
    const gtmKey = [...upstash.store.keys()].find((k) => k.startsWith("rayneops:gtm:rl:"))!;
    const identifier = gtmKey.split(":").pop()!;
    upstash.store.set(`rayneops:solutions:rl:enquiry:${identifier}`, { value: Array(100).fill(Date.now()), expiresAt: Date.now() + 60_000 });
    upstash.store.set(`rayneops:solutions:dedupe:anything`, { value: 1, expiresAt: Date.now() + 60_000 });

    expect((await POST(request(unique("probe-2"), IP))).status).toBe(201);
    for (const call of upstash.calls) expect(String(call.args[0])).toMatch(/^rayneops:gtm:(rl:gtm-enquiry|dedupe):[0-9a-f]{64}$/);
    expect(upstash.store.get(`rayneops:solutions:rl:enquiry:${identifier}`)?.value).toHaveLength(100);
  });

  it("writes only hashes and counters: no raw IP, email, name or enquiry text reaches Redis", async () => {
    await POST(request(unique("privacy-check"), IP));
    const written = JSON.stringify({ calls: upstash.calls, keys: [...upstash.store.keys()], values: [...upstash.store.values()] }).toLowerCase();
    for (const raw of [IP, "ada@example.com", "ada lovelace", "analytical advisory", "referrals", "privacy-check", validEnquiry.challenge.toLowerCase()]) {
      expect(written).not.toContain(raw.toLowerCase());
    }
  });

  it("never exposes the Upstash token in responses, logs or keys", async () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    upstash.mode = "error";
    const response = await POST(request(unique("token")));
    const exposed = JSON.stringify([await response.text(), logSpy.mock.calls, errorSpy.mock.calls, upstash.calls]);
    expect(exposed).not.toContain(TOKEN);
    expect(exposed).not.toContain("fake-upstash.test");
    expect(exposed).not.toContain("ECONNREFUSED");
  });
});
