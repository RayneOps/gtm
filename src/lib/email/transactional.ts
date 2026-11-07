import "server-only";

/**
 * Brevo transactional email over the HTTP API (no SDK). Same account, sender identity and
 * environment variable names as the corporate site. This module never creates Brevo contacts and
 * never touches lists: it only calls POST /v3/smtp/email.
 */
export const BREVO_SMTP_ENDPOINT = "https://api.brevo.com/v3/smtp/email";
const TIMEOUT_MS = 10_000;

export interface TransactionalEmail {
  to: { email: string; name?: string };
  subject: string;
  html: string;
  text: string;
  replyTo?: { email: string; name?: string };
  /** Brevo tags appear in transactional logs and let GTM mail be filtered from corporate mail. */
  tags?: string[];
}

export type EmailResult = { sent: true } | { sent: false; reason: "not-configured" | "provider-error" | "network-error" };

export interface EmailConfig {
  apiKey: string;
  senderEmail: string;
  senderName: string;
}

export function readEmailConfig(env: Record<string, string | undefined> = process.env): EmailConfig | null {
  const apiKey = env.BREVO_API_KEY?.trim();
  const senderEmail = env.BREVO_SENDER_EMAIL?.trim();
  if (!apiKey || !senderEmail) return null;
  return { apiKey, senderEmail, senderName: env.BREVO_SENDER_NAME?.trim() || "RayneOps GTM" };
}

export async function sendTransactionalEmail(
  message: TransactionalEmail,
  options: { config?: EmailConfig | null; fetchImpl?: typeof fetch } = {},
): Promise<EmailResult> {
  const config = options.config === undefined ? readEmailConfig() : options.config;
  if (!config) return { sent: false, reason: "not-configured" };

  const fetchImpl = options.fetchImpl ?? fetch;
  try {
    const response = await fetchImpl(BREVO_SMTP_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", "api-key": config.apiKey },
      body: JSON.stringify({
        sender: { email: config.senderEmail, name: config.senderName },
        to: [message.to],
        ...(message.replyTo ? { replyTo: message.replyTo } : {}),
        subject: message.subject,
        htmlContent: message.html,
        textContent: message.text,
        ...(message.tags?.length ? { tags: message.tags } : {}),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    // Only the status is inspected. Response bodies and message contents are never logged.
    if (!response.ok) {
      console.error(`[brevo] transactional send rejected with status ${response.status}`);
      return { sent: false, reason: "provider-error" };
    }
    return { sent: true };
  } catch {
    console.error("[brevo] transactional send failed: network or timeout");
    return { sent: false, reason: "network-error" };
  }
}
