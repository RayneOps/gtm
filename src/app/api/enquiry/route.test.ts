// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetRateLimitsForTests } from "@/lib/rate-limit";
import { validEnquiry } from "@/test/fixtures";

import { POST } from "./route";

const BREVO = "https://api.brevo.com/v3/smtp/email";
let ipCounter = 0;

function request(body: unknown, headers: Record<string, string> = {}) {
  ipCounter += 1;
  return new Request("http://localhost:3000/api/enquiry", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      host: "localhost:3000",
      origin: "http://localhost:3000",
      "x-forwarded-for": `10.0.0.${ipCounter}`,
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

// Every Brevo call is intercepted. Nothing leaves the test process.
const fetchMock = vi.fn();

beforeEach(() => {
  resetRateLimitsForTests();
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response("{}", { status: 201 }));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("BREVO_API_KEY", "test-key");
  vi.stubEnv("BREVO_SENDER_EMAIL", "sender@rayneops.test");
  vi.stubEnv("BREVO_SENDER_NAME", "");
  vi.stubEnv("ENQUIRY_RECIPIENT", "inbox@rayneops.test");
  vi.stubEnv("GTM_ACKNOWLEDGEMENT_ENABLED", "");
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const unique = (suffix: string) => ({ ...validEnquiry, description: `${validEnquiry.description} ${suffix}` });
const sentBodies = () => fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body));

describe("POST /api/enquiry", () => {
  it("sends the GTM notification to the RayneOps inbox, then the acknowledgement", async () => {
    const response = await POST(request(unique("a")));
    expect(response.status).toBe(201);
    const json = await response.json();
    expect(json).toMatchObject({ ok: true, sent: true, acknowledged: true });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [url] of fetchMock.mock.calls) expect(url).toBe(BREVO);

    const [notification, ack] = sentBodies();
    expect(notification.to).toEqual([{ email: "inbox@rayneops.test" }]);
    expect(notification.replyTo).toEqual({ email: "ada@example.com", name: "Ada Lovelace" });
    expect(notification.subject).toBe("[RayneOps GTM] New project enquiry — Analytical Advisory Ltd");
    expect(notification.tags).toContain("RAYNEOPS_GTM");
    expect(notification.textContent).toContain("gtm.rayneops.dev");

    expect(ack.to).toEqual([{ email: "ada@example.com" }]);
    expect(ack.subject).toBe("We received your RayneOps GTM enquiry");
    expect(ack.replyTo.email).toBe("inbox@rayneops.test");
  });

  it("never calls the Brevo Contacts API", async () => {
    await POST(request(unique("b")));
    for (const [url] of fetchMock.mock.calls) expect(String(url)).not.toMatch(/contacts|doubleOptinConfirmation|lists/);
  });

  it("skips the acknowledgement when disabled", async () => {
    vi.stubEnv("GTM_ACKNOWLEDGEMENT_ENABLED", "false");
    const response = await POST(request(unique("c")));
    expect(response.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect((await response.json()).acknowledged).toBe(false);
  });

  it("still reports success if only the acknowledgement fails", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 201 })).mockResolvedValueOnce(new Response("{}", { status: 500 }));
    const response = await POST(request(unique("d")));
    expect(response.status).toBe(201);
    expect((await response.json()).acknowledged).toBe(false);
  });

  it("returns 502 and sends no acknowledgement when the notification fails", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 500 }));
    const response = await POST(request(unique("e")));
    expect(response.status).toBe(502);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const json = await response.json();
    expect(json.message).toContain("rayneops.hq@gmail.com");
    expect(JSON.stringify(json)).not.toMatch(/500|brevo|api-key/i);
  });

  it("lets the visitor retry immediately after a failed send", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 500 }));
    const body = unique("retry");
    expect((await POST(request(body))).status).toBe(502);
    expect((await POST(request(body))).status).toBe(201);
  });

  it("returns 503 with the fallback address when Brevo is not configured", async () => {
    vi.stubEnv("BREVO_API_KEY", "");
    const response = await POST(request(unique("f")));
    expect(response.status).toBe(503);
    expect((await response.json()).message).toContain("rayneops.hq@gmail.com");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 with field errors for invalid input and sends nothing", async () => {
    const response = await POST(request({ ...validEnquiry, email: "nope", description: "short" }));
    expect(response.status).toBe(400);
    const json = await response.json();
    expect(json.fieldErrors.email).toBeDefined();
    expect(json.fieldErrors.description).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects malformed JSON", async () => {
    expect((await POST(request("{not json"))).status).toBe(400);
  });

  it("rejects oversized bodies", async () => {
    const response = await POST(request({ ...validEnquiry, description: "x".repeat(20_000) }));
    expect(response.status).toBe(413);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects cross-origin browser requests", async () => {
    const response = await POST(request(unique("g"), { origin: "https://evil.example" }));
    expect(response.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("silently discards honeypot submissions without sending", async () => {
    const response = await POST(request({ ...unique("h"), company_fax: "555" }));
    expect(response.status).toBe(202);
    expect((await response.json()).sent).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("silently discards submissions completed implausibly fast", async () => {
    const response = await POST(request({ ...unique("i"), elapsedMs: 300 }));
    expect(response.status).toBe(202);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not send a duplicate of the same enquiry twice", async () => {
    const body = unique("dup");
    await POST(request(body));
    fetchMock.mockClear();
    const second = await POST(request(body));
    expect(second.status).toBe(200);
    expect((await second.json()).duplicate).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rate limits repeated submissions from one address", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) {
      statuses.push((await POST(request(unique(`rl-${i}`), { "x-forwarded-for": "203.0.113.9" }))).status);
    }
    expect(statuses.slice(0, 5).every((status) => status === 201)).toBe(true);
    expect(statuses[5]).toBe(429);
  });

  it("never logs personal data or credentials", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    fetchMock.mockResolvedValue(new Response('{"message":"bad"}', { status: 400 }));
    await POST(request(unique("log")));
    const logged = JSON.stringify([...errorSpy.mock.calls, ...logSpy.mock.calls]);
    for (const secret of ["ada@example.com", "Ada Lovelace", "Analytical", "test-key", "referrals"]) {
      expect(logged).not.toContain(secret);
    }
  });
});
