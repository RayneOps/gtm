import { describe, expect, it, vi } from "vitest";

import { BREVO_SMTP_ENDPOINT, readEmailConfig, sendTransactionalEmail } from "./transactional";

const config = { apiKey: "test-key", senderEmail: "sender@rayneops.test", senderName: "RayneOps GTM" };
const message = { to: { email: "inbox@rayneops.test" }, subject: "S", html: "<p>H</p>", text: "T", tags: ["RAYNEOPS_GTM"] };

describe("readEmailConfig", () => {
  it("returns null unless both the key and sender are set", () => {
    expect(readEmailConfig({})).toBeNull();
    expect(readEmailConfig({ BREVO_API_KEY: "k" })).toBeNull();
    expect(readEmailConfig({ BREVO_SENDER_EMAIL: "s@x.test" })).toBeNull();
  });
  it("defaults the sender name", () => {
    expect(readEmailConfig({ BREVO_API_KEY: "k", BREVO_SENDER_EMAIL: "s@x.test" })?.senderName).toBe("RayneOps GTM");
    expect(readEmailConfig({ BREVO_API_KEY: "k", BREVO_SENDER_EMAIL: "s@x.test", BREVO_SENDER_NAME: "RayneOps" })?.senderName).toBe("RayneOps");
  });
});

describe("sendTransactionalEmail (mocked Brevo)", () => {
  it("calls only the transactional endpoint, with the key in the header", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 201 }));
    const result = await sendTransactionalEmail(message, { config, fetchImpl });
    expect(result).toEqual({ sent: true });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe(BREVO_SMTP_ENDPOINT);
    expect(url).not.toContain("/contacts");
    expect(init.headers["api-key"]).toBe("test-key");
    const body = JSON.parse(init.body);
    expect(body.sender).toEqual({ email: "sender@rayneops.test", name: "RayneOps GTM" });
    expect(body.to).toEqual([{ email: "inbox@rayneops.test" }]);
    expect(body.tags).toEqual(["RAYNEOPS_GTM"]);
    expect(JSON.stringify(body)).not.toContain("test-key");
    expect(body).not.toHaveProperty("listIds");
  });

  it("reports provider rejection and network failure without throwing", async () => {
    const rejected = vi.fn().mockResolvedValue(new Response("{}", { status: 401 }));
    expect(await sendTransactionalEmail(message, { config, fetchImpl: rejected })).toEqual({ sent: false, reason: "provider-error" });
    const offline = vi.fn().mockRejectedValue(new Error("offline"));
    expect(await sendTransactionalEmail(message, { config, fetchImpl: offline })).toEqual({ sent: false, reason: "network-error" });
  });

  it("does nothing when not configured", async () => {
    const fetchImpl = vi.fn();
    expect(await sendTransactionalEmail(message, { config: null, fetchImpl })).toEqual({ sent: false, reason: "not-configured" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
