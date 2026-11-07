import { createHash } from "node:crypto";

import { NextResponse } from "next/server";

import { acknowledgementEnabled, enquiryRecipient } from "@/lib/config/server-env";
import { FALLBACK_EMAIL } from "@/lib/config/site";
import { GTM_TAG, acknowledgementEmail, notificationEmail } from "@/lib/email/gtm-templates";
import { readEmailConfig, sendTransactionalEmail } from "@/lib/email/transactional";
import { clientIp, isCrossOrigin, jsonError, parseJson, readBoundedText } from "@/lib/http/api";
import { checkRateLimit, claimSubmission, releaseSubmission } from "@/lib/rate-limit";
import { MIN_FILL_MS, enquirySchema } from "@/lib/validations/enquiry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UNAVAILABLE = `Enquiries are temporarily unavailable. Please email ${FALLBACK_EMAIL} directly.`;
const FAILED = `We could not send your enquiry. Please try again shortly or email ${FALLBACK_EMAIL}.`;

/** Bots get a response shaped like success, so they learn nothing, but nothing is sent. */
function silentlyDiscard() {
  return NextResponse.json({ ok: true, sent: false, message: "Thank you." }, { status: 202 });
}

/**
 * GTM project enquiry.
 *
 * Order: origin check → rate limit → bounded body → JSON → schema → honeypot and fill-time →
 * Brevo configured → duplicate check → notification to the RayneOps inbox → acknowledgement.
 * If distributed abuse protection is unavailable in production (no Upstash, or Upstash failing),
 * the endpoint returns 503 with the direct email address and sends nothing.
 * Success is reported only after Brevo accepts the notification. No contact is created in Brevo.
 * Personal data and request bodies are never logged.
 */
export async function POST(request: Request) {
  if (isCrossOrigin(request)) return jsonError(403, "forbidden", "This request is not allowed.");

  // The rate-limit key is a one-way hash of the IP, so the raw address is never stored in Upstash.
  const clientKey = createHash("sha256").update(`rayneops-gtm:${clientIp(request)}`).digest("hex");
  const rateLimit = await checkRateLimit(clientKey, "gtm-enquiry");
  // Without working distributed abuse protection in production, nothing is sent (fail closed).
  if (rateLimit === "unavailable") return jsonError(503, "service_unavailable", UNAVAILABLE);
  if (rateLimit === "limited") {
    return jsonError(429, "rate_limited", "Too many enquiries from this connection. Please try again later.");
  }

  const body = await readBoundedText(request);
  if (!body.ok) return jsonError(413, "too_large", "This enquiry is too long. Please shorten it and try again.");
  const parsed = parseJson(body.text);
  if (!parsed.ok) return jsonError(400, "invalid_request", "Invalid request.");

  const input = enquirySchema.safeParse(parsed.value);
  if (!input.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of input.error.issues) {
      const key = String(issue.path[0] ?? "form");
      (fieldErrors[key] ??= []).push(issue.message);
    }
    return jsonError(400, "invalid_request", "Please correct the highlighted fields and try again.", fieldErrors);
  }
  const enquiry = input.data;

  if (enquiry.company_fax) return silentlyDiscard();
  if (enquiry.elapsedMs !== undefined && enquiry.elapsedMs < MIN_FILL_MS) return silentlyDiscard();

  const config = readEmailConfig();
  if (!config) return jsonError(503, "service_unavailable", UNAVAILABLE);

  const fingerprint = createHash("sha256")
    .update(`${enquiry.email}\u0000${enquiry.description}`)
    .digest("hex");
  const claim = await claimSubmission(fingerprint);
  if (claim === "unavailable") return jsonError(503, "service_unavailable", UNAVAILABLE);
  if (claim === "duplicate") {
    return NextResponse.json(
      { ok: true, sent: true, duplicate: true, message: "We already received this enquiry. We will reply by email." },
      { status: 200 },
    );
  }

  const recipient = enquiryRecipient();
  const notification = notificationEmail(enquiry, { submittedAt: new Date() });
  const sent = await sendTransactionalEmail(
    {
      to: { email: recipient },
      replyTo: { email: enquiry.email, name: enquiry.name },
      subject: notification.subject,
      html: notification.html,
      text: notification.text,
      tags: [GTM_TAG, "gtm-enquiry-notification"],
    },
    { config },
  );
  if (!sent.sent) {
    // Let the visitor retry immediately; a failed send must not be remembered as received.
    await releaseSubmission(fingerprint);
    return jsonError(502, "delivery_failed", FAILED);
  }

  // The acknowledgement is best-effort: the enquiry has already reached the team.
  let acknowledged = false;
  if (acknowledgementEnabled()) {
    const ack = acknowledgementEmail(enquiry);
    const ackResult = await sendTransactionalEmail(
      {
        to: { email: enquiry.email },
        replyTo: { email: recipient, name: "RayneOps GTM" },
        subject: ack.subject,
        html: ack.html,
        text: ack.text,
        tags: [GTM_TAG, "gtm-enquiry-acknowledgement"],
      },
      { config },
    );
    acknowledged = ackResult.sent;
  }

  return NextResponse.json(
    {
      ok: true,
      sent: true,
      acknowledged,
      message: acknowledged
        ? "Thank you. Your enquiry has been sent, and a confirmation is on its way to your inbox."
        : "Thank you. Your enquiry has been sent. We will reply to the email address you gave.",
    },
    { status: 201 },
  );
}

export function GET() {
  return jsonError(405, "method_not_allowed", "Method not allowed.");
}
