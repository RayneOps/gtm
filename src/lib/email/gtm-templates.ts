import { PRIVACY_POLICY_VERSION } from "@/lib/config/legal";
import { FALLBACK_EMAIL, PRODUCTION_SITE_URL } from "@/lib/config/site";
import type { Enquiry } from "@/lib/validations/enquiry";

/**
 * GTM-specific transactional email designs, defined in code (no Brevo template ID needed).
 * Every interpolated value is HTML-escaped. Subjects are stripped of control characters.
 */

export const GTM_SOURCE = "gtm.rayneops.dev";
export const GTM_TAG = "RAYNEOPS_GTM";
/** Always the production policy URL: emails outlive preview deployments. */
export const PRIVACY_URL = `${PRODUCTION_SITE_URL}/privacy`;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Removes CR/LF and other control characters, collapses whitespace, and truncates. */
export function safeSubjectPart(value: string, max = 80): string {
  const cleaned = value.replace(/[\u0000-\u001F\u007F]+/g, " ").replace(/\s+/g, " ").trim();
  return cleaned.length > max ? `${cleaned.slice(0, max - 1)}…` : cleaned;
}

const COLORS = {
  obsidian: "#0B1020",
  glacier: "#F6F8FC",
  cobalt: "#2563EB",
  teal: "#23C8B5",
  muted: "#4A5670",
  subtle: "#5E6B85",
  border: "#E3E7EF",
};

function shell(preheader: string, eyebrow: string, title: string, body: string, footer: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${COLORS.glacier};font-family:Inter,Segoe UI,Arial,sans-serif;color:${COLORS.obsidian}">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.glacier};padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid ${COLORS.border};border-radius:14px;overflow:hidden">
<tr><td style="background:${COLORS.obsidian};padding:22px 28px">
<p style="margin:0;font-size:12px;letter-spacing:1.6px;text-transform:uppercase;color:${COLORS.teal};font-weight:600">${escapeHtml(eyebrow)}</p>
<p style="margin:8px 0 0;font-size:20px;line-height:1.3;color:${COLORS.glacier};font-weight:600">${escapeHtml(title)}</p>
</td></tr>
<tr><td style="height:3px;background:${COLORS.cobalt};line-height:3px;font-size:0">&nbsp;</td></tr>
<tr><td style="padding:24px 28px;font-size:15px;line-height:1.6">${body}</td></tr>
<tr><td style="padding:16px 28px 22px;border-top:1px solid ${COLORS.border};font-size:12px;line-height:1.5;color:${COLORS.subtle}">${footer}</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function row(label: string, valueHtml: string): string {
  return `<tr><td style="padding:9px 0;border-bottom:1px solid ${COLORS.border};width:150px;vertical-align:top;font-size:13px;color:${COLORS.subtle}">${escapeHtml(label)}</td><td style="padding:9px 0;border-bottom:1px solid ${COLORS.border};vertical-align:top;font-size:14px">${valueHtml}</td></tr>`;
}

export interface NotificationContext {
  submittedAt: Date;
}

export function notificationEmail(enquiry: Enquiry, context: NotificationContext) {
  const submittedIso = context.submittedAt.toISOString();
  const submittedHuman = context.submittedAt.toUTCString();
  const dash = "—";

  const fields: [string, string][] = [
    ["Name", enquiry.name],
    ["Organization", enquiry.organization],
    ["Email", enquiry.email],
    ["Phone", enquiry.phone || dash],
    ["Website", enquiry.website || dash],
    ["GTM challenge", enquiry.challenge],
    ["Budget range", enquiry.budget || "Not given"],
    ["Privacy notice", `Acknowledged (Privacy Policy version ${PRIVACY_POLICY_VERSION})`],
    ["Submitted", `${submittedHuman} (${submittedIso})`],
    ["Website source", GTM_SOURCE],
  ];

  const linkOrText = (label: string, value: string) => {
    if (label === "Email") return `<a href="mailto:${escapeHtml(value)}" style="color:${COLORS.cobalt}">${escapeHtml(value)}</a>`;
    // Visitor-supplied website is shown as text, not a link, so a malicious URL is never one click away.
    return escapeHtml(value);
  };

  const table = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${fields
    .map(([label, value]) => row(label, linkOrText(label, value)))
    .join("")}</table>`;

  const description = escapeHtml(enquiry.description).replace(/\r?\n/g, "<br>");

  const body = `<p style="margin:0 0 16px;color:${COLORS.muted}">A new project enquiry was submitted on ${GTM_SOURCE}. Reply to this email to respond directly to the sender.</p>
${table}
<p style="margin:22px 0 8px;font-size:13px;color:${COLORS.subtle}">Project description</p>
<div style="padding:14px 16px;background:${COLORS.glacier};border:1px solid ${COLORS.border};border-radius:10px;font-size:14px;white-space:normal">${description}</div>`;

  const footer = `Source: ${GTM_SOURCE} · Tag: ${GTM_TAG}. The sender was not added to any Brevo list. Treat the contents as unverified input.`;

  const subject = `[RayneOps GTM] New project enquiry — ${safeSubjectPart(enquiry.organization)}`;

  const text = [
    "RAYNEOPS GTM: NEW PROJECT ENQUIRY",
    "",
    ...fields.map(([label, value]) => `${label}: ${value}`),
    "",
    "Project description:",
    enquiry.description,
    "",
    `Source: ${GTM_SOURCE}. The sender was not added to any Brevo list.`,
  ].join("\n");

  return { subject, html: shell(`${enquiry.organization}: ${enquiry.challenge}`, "RayneOps GTM", "New project enquiry", body, footer), text };
}

/**
 * Returns a first name only when it is plainly a name. The acknowledgement goes to whatever
 * address was typed, so it must not carry attacker-chosen text to a third party.
 */
export function safeFirstName(name: string): string | null {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return /^[\p{L}][\p{L}'’-]{0,29}$/u.test(first) ? first : null;
}

export function acknowledgementEmail(enquiry: Pick<Enquiry, "name">) {
  const first = safeFirstName(enquiry.name);
  const greeting = first ? `Hello ${escapeHtml(first)},` : "Hello,";
  const subject = "We received your RayneOps GTM enquiry";

  const body = `<p style="margin:0 0 14px">${greeting}</p>
<p style="margin:0 0 14px">Thank you for contacting RayneOps GTM. Your project enquiry has reached our team.</p>
<p style="margin:0 0 14px">A member of the team will read it and reply from our main inbox. If your enquiry is a good fit, the next step is a short discovery conversation about your market, your current process and the tools you use. There is no obligation.</p>
<p style="margin:0 0 14px">If you need to add anything, reply to this email or write to <a href="mailto:${FALLBACK_EMAIL}" style="color:${COLORS.cobalt}">${FALLBACK_EMAIL}</a>.</p>
<p style="margin:0">RayneOps GTM</p>`;

  const footer = `You are receiving this one-time message because this email address was entered in the enquiry form on ${GTM_SOURCE}. You have not been subscribed to any mailing list. If you did not submit an enquiry, you can ignore this email. Privacy Policy: <a href="${PRIVACY_URL}" style="color:${COLORS.subtle}">${PRIVACY_URL}</a>`;

  const text = [
    first ? `Hello ${first},` : "Hello,",
    "",
    "Thank you for contacting RayneOps GTM. Your project enquiry has reached our team.",
    "",
    "A member of the team will read it and reply from our main inbox. If your enquiry is a good fit, the next step is a short discovery conversation about your market, your current process and the tools you use. There is no obligation.",
    "",
    `If you need to add anything, reply to this email or write to ${FALLBACK_EMAIL}.`,
    "",
    "RayneOps GTM",
    "",
    "---",
    `You are receiving this one-time message because this email address was entered in the enquiry form on ${GTM_SOURCE}. You have not been subscribed to any mailing list. If you did not submit an enquiry, you can ignore this email.`,
    `Privacy Policy: ${PRIVACY_URL}`,
  ].join("\n");

  return { subject, html: shell("Your enquiry has reached the RayneOps GTM team.", "RayneOps GTM", "Enquiry received", body, footer), text };
}
